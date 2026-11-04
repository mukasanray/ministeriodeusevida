import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { newPasswordSchema, recoveryKey } from '@/lib/auth-flow';
import { passwordHint } from '@/lib/validation';
import { updateAccountPassword } from '@/lib/auth-account.functions';
import { authFailureMessage } from '@/lib/auth-errors';
import { PasswordField } from '@/components/password-field';
import { pageHead } from '@/lib/ministry';
import { PageBanner } from '@/components/public-pages';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/reset-password')({ head: () => pageHead('Redefinir senha', 'Recupere com segurança o acesso à sua conta ministerial.', '/reset-password', true), component: ResetPassword });
function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('Verificando o link de recuperação...');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery' || sessionStorage.getItem(recoveryKey) === '1';
    if (!recovery) { setStatus('Solicite um novo link em “Esqueci minha senha”.'); return; }
    sessionStorage.setItem(recoveryKey, '1');
    void supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) setStatus('O link expirou ou não é válido. Solicite um novo link.');
      else { setReady(true); setStatus(''); }
    });
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!ready) return;
    const form = new FormData(event.currentTarget);
    const parsed = newPasswordSchema.safeParse({ password: String(form.get('password') ?? ''), confirmation: String(form.get('confirmation') ?? '') });
    if (!parsed.success) { setStatus(parsed.error.issues[0]?.message ?? passwordHint); return; }
    setBusy(true);
    let failure = '';
    try {
      const result = await updateAccountPassword({ data: parsed.data });
      if (!result.ok) failure = result.code === 'weak_password' || result.code === 'same_password' ? (result.code === 'same_password' ? 'A nova senha deve ser diferente da anterior.' : authFailureMessage(result, 'reset')) : 'Não foi possível atualizar a senha. Solicite outro link e tente novamente.';
    } catch { failure = 'Não foi possível atualizar a senha. Solicite outro link e tente novamente.'; }
    setBusy(false);
    if (failure) { setStatus(failure); return; }
    sessionStorage.removeItem(recoveryKey);
    setReady(false); setStatus('Senha atualizada com sucesso.');
  }
  return <><PageBanner title="Nova senha" description="Recupere o acesso à sua caminhada." /><div className="auth-container"><form className="form-panel" onSubmit={submit}><h2>Redefinir senha</h2>{ready && <><PasswordField id="reset-password" name="password" label="Nova senha" hint={passwordHint} autoComplete="new-password" minLength={8} maxLength={12} /><PasswordField id="reset-confirmation" name="confirmation" label="Confirmar nova senha" autoComplete="new-password" minLength={8} maxLength={12} /><Button type="submit" className="w-full mt-6" disabled={busy}>{busy ? 'Aguarde...' : 'Atualizar senha'}</Button></>}{status && <p className="form-status" role="status">{status}</p>}{status === 'Senha atualizada com sucesso.' ? <Button type="button" onClick={() => navigate({ to: '/membro', replace: true })}>Área de Membros</Button> : <Button variant="link" asChild><Link to="/auth">Voltar para entrar</Link></Button>}</form></div></>;
}