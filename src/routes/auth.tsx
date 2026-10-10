import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { Button } from '@/components/ui/button';
import { PageBanner } from '@/components/public-pages';
import { pageHead } from '@/lib/ministry';
import { passwordSchema } from '@/lib/validation';
export const Route = createFileRoute('/auth')({ head: () => pageHead('Entre nesta família', 'Acesso individual aos serviços ministeriais e aos seus dados.', '/auth', true), component: AuthPage });
function AuthPage() {
  const navigate = useNavigate();
  const [mode,setMode] = useState<'login'|'signup'|'reset'|'recovery'>('login');
  const [status,setStatus] = useState(''); const [busy,setBusy] = useState(false);
  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) { setMode('recovery'); return; }
    void supabase.auth.getSession().then(({ data }) => { if (data.session) void navigate({ to: '/membro' }); });
  }, [navigate]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setStatus(''); setBusy(true);
    const f = new FormData(e.currentTarget); const email = String(f.get('email') ?? ''); const password = String(f.get('password') ?? '');
    try {
      if ((mode === 'signup' || mode === 'recovery') && !passwordSchema.safeParse(password).success) throw new Error('Use uma senha com pelo menos 12 caracteres.');
      if (mode === 'login') { const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw new Error('Confira seu e-mail e senha. Se acabou de se cadastrar, confirme o e-mail primeiro.'); await navigate({ to: '/membro' }); }
      if (mode === 'signup') { const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } }); if (error) throw new Error('Não foi possível continuar. Confira os dados e tente novamente.'); setStatus('Confira seu e-mail para confirmar o cadastro. Depois, entre na sua conta.'); }
      if (mode === 'reset') { const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth` }); if (error) throw new Error('Não foi possível continuar. Confira os dados e tente novamente.'); setStatus('Se existir uma conta para este endereço, você receberá as instruções de recuperação.'); }
      if (mode === 'recovery') { const { error } = await supabase.auth.updateUser({ password }); if (error) throw new Error('Não foi possível continuar. Confira os dados e tente novamente.'); setStatus('Senha atualizada.'); await navigate({ to: '/membro' }); }
    } catch (e) { setStatus(e instanceof Error ? e.message : 'Não foi possível continuar.'); } finally { setBusy(false); }
  }
  async function google() { setBusy(true); setStatus(''); try { const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: `${window.location.origin}/auth` }); if (result.error) throw result.error; if (!result.redirected) await navigate({ to: '/membro' }); } catch { setStatus('Não foi possível entrar com Google. Tente novamente.'); } finally { setBusy(false); } }
  return <><PageBanner title="Um lugar para pertencer." description="Entre na sua conta para acompanhar sua caminhada e manter seus dados atualizados." /><div className="auth-container"><form className="form-panel" onSubmit={submit}><div className="auth-tabs"><Button variant={mode==='login'?'ink':'outline'} type="button" onClick={() => {setMode('login');setStatus('');}}>Entrar</Button><Button variant={mode==='signup'?'ink':'outline'} type="button" onClick={() => {setMode('signup');setStatus('');}}>Criar conta</Button></div><h2>{mode==='reset'?'Recuperar acesso':mode==='recovery'?'Nova senha':mode==='signup'?'Faça parte desta família':'Seja muito bem-vindo'}</h2>{mode!=='recovery' && <div className="form-field"><label htmlFor="auth-email">E-mail</label><input className="field-input" type="email" id="auth-email" name="email" required autoComplete="email" /></div>}{mode!=='reset' && <div className="form-field"><label htmlFor="auth-password">Senha {mode==='signup' || mode==='recovery' ? '(mínimo de 12 caracteres)' : ''}</label><input className="field-input" type="password" id="auth-password" name="password" required minLength={mode==='signup'||mode==='recovery'?12:1} autoComplete={mode==='login'?'current-password':'new-password'} /></div>}{mode==='signup' && <label className="form-check"><input type="checkbox" required /><span>Li a política de privacidade e desejo criar minha conta para serviços ministeriais.</span></label>}{status && <div className="form-status" role="status">{status}</div>}<Button type="submit" className="w-full mt-6" disabled={busy}>{busy?'Aguarde...':mode==='reset'?'Enviar instruções':mode==='recovery'?'Atualizar senha':mode==='signup'?'Criar conta':'Entrar'}</Button>{mode==='login' && <Button variant="link" type="button" className="w-full mt-2" onClick={() => setMode('reset')}>Esqueci minha senha</Button>}{(mode==='login'||mode==='signup') && <><div className="auth-divider">OU</div><Button variant="outline" type="button" className="w-full" onClick={google} disabled={busy}><span className="font-bold">G</span>Continuar com Google</Button></>}</form></div></>;
}