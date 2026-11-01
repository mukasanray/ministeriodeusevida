import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { Button } from '@/components/ui/button';
import { PageBanner } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { authReturnKey, emailSchema, privateDestination, recoveryKey, signupSchema } from '@/lib/auth-flow';
import { authFailureMessage } from '@/lib/auth-errors';

export const Route = createFileRoute('/auth')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => search['redirect'] ? { redirect: privateDestination(search['redirect']) } : {},
  head: () => pageHead('Entre nesta família', 'Acesso individual aos serviços ministeriais e aos seus dados.', '/auth', true),
  component: AuthPage,
});
function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function continueAfterLogin() {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw new Error('Não foi possível confirmar sua entrada. Tente novamente.');
    const target = privateDestination(sessionStorage.getItem(authReturnKey));
    sessionStorage.removeItem(authReturnKey);
    await navigate({ to: target, replace: true });
  }
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('redirect')) sessionStorage.setItem(authReturnKey, privateDestination(params.get('redirect')));
    if (window.location.hash.includes('type=recovery') || sessionStorage.getItem(recoveryKey)) {
      sessionStorage.setItem(recoveryKey, '1');
      void navigate({ to: '/reset-password', hash: window.location.hash.slice(1), replace: true });
      return;
    }
    if (params.has('error')) setStatus('O acesso foi cancelado ou não pôde ser concluído. Tente novamente.');
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: privateDestination(sessionStorage.getItem(authReturnKey)), replace: true });
    });
  }, [navigate]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return; setStatus(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const email = emailSchema.parse(String(form.get('email') ?? ''));
      const password = String(form.get('password') ?? '');
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error(authFailureMessage(error, 'login'));
        await continueAfterLogin();
      } else if (mode === 'signup') {
        const fields = signupSchema.parse({ name: String(form.get('name') ?? ''), email, password, confirmation: String(form.get('confirmation') ?? ''), consent: form.get('consent') === 'on' });
        const { data, error } = await supabase.auth.signUp({ email: fields.email, password: fields.password, options: { emailRedirectTo: window.location.origin + '/auth', data: { full_name: fields.name } } });
        if (error) throw new Error(authFailureMessage(error, 'signup'));
        if (data.user && data.user.identities?.length === 0) throw new Error(authFailureMessage({ code: 'user_already_exists' }, 'signup'));
        if (data.session) await continueAfterLogin();
        else setStatus('Cadastro enviado. Confira seu e-mail para confirmar a conta antes de entrar.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset-password' });
        if (error) throw new Error(authFailureMessage(error, 'reset'));
        setStatus('Se existir uma conta para este endereço, você receberá as instruções de recuperação.');
      }
    } catch (error) { setStatus(error instanceof z.ZodError ? error.issues[0]?.message ?? 'Confira os campos.' : error instanceof TypeError ? 'Falha de conexão. Seus campos foram mantidos; confira a internet e tente novamente.' : error instanceof Error ? error.message : 'Falha temporária de conexão. Tente novamente.'); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setStatus('');
    try {
      const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin + '/auth' });
      if (result.error) throw new Error('O acesso com Google foi cancelado ou está indisponível. Tente novamente.');
      if (!result.redirected) await continueAfterLogin();
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Não foi possível entrar com Google. Tente novamente.'); }
    finally { setBusy(false); }
  }
  return <><PageBanner title="Um lugar para pertencer." description="Entre na sua conta para acompanhar sua caminhada e manter seus dados atualizados." /><div className="auth-container"><form className="form-panel" onSubmit={submit} aria-busy={busy}>
    <div className="auth-tabs">{(['login', 'signup'] as const).map(value => <Button key={value} variant={mode === value ? 'ink' : 'outline'} type="button" disabled={busy} onClick={() => { setMode(value); setStatus(''); }}>{value === 'login' ? 'Entrar' : 'Criar conta'}</Button>)}</div>
    <h2>{mode === 'reset' ? 'Recuperar acesso' : mode === 'signup' ? 'Faça parte desta família' : 'Seja muito bem-vindo'}</h2>
    {mode === 'signup' && <div className="form-field"><label htmlFor="auth-name">Nome completo</label><input className="field-input" id="auth-name" name="name" required minLength={3} maxLength={120} autoComplete="name" /></div>}
    <div className="form-field"><label htmlFor="auth-email">E-mail</label><input className="field-input" type="email" id="auth-email" name="email" required maxLength={255} autoComplete="email" /></div>
    {mode !== 'reset' && <div className="form-field"><label htmlFor="auth-password">Senha {mode === 'signup' ? '(mínimo de 12 caracteres)' : ''}</label><input className="field-input" type="password" id="auth-password" name="password" required minLength={mode === 'signup' ? 12 : 1} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></div>}
    {mode === 'signup' && <><div className="form-field"><label htmlFor="auth-confirmation">Confirmar senha</label><input className="field-input" id="auth-confirmation" name="confirmation" type="password" required maxLength={128} autoComplete="new-password" /></div><label className="form-check"><input type="checkbox" name="consent" required /><span>Li e aceito os <Link to="/termos">termos de uso</Link> e a <Link to="/privacidade">política de privacidade</Link>.</span></label></>}
    {status && <div className="form-status" role="status">{status}</div>}
    <Button type="submit" className="w-full mt-6" disabled={busy}>{busy ? 'Aguarde...' : mode === 'reset' ? 'Enviar instruções' : mode === 'signup' ? 'Criar conta' : 'Entrar'}</Button>
    {mode === 'login' && <Button variant="link" type="button" className="w-full mt-2" onClick={() => { setMode('reset'); setStatus(''); }}>Esqueci minha senha</Button>}
    {mode !== 'reset' && <><div className="auth-divider">OU</div><Button variant="outline" type="button" className="w-full" onClick={google} disabled={busy}><span className="font-bold">G</span>Continuar com Google</Button></>}
  </form></div></>;
}
