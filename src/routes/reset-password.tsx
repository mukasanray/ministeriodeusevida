import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { recoveryKey } from '@/lib/auth-flow';
import { passwordSchema } from '@/lib/validation';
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
    const password = String(form.get('password') ?? '');
    if (!passwordSchema.safeParse(password).success) { setStatus('Use uma senha com pelo menos 12 caracteres.'); return; }
    if (password !== form.get('confirmation')) { setStatus('As senhas devem ser iguais.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setStatus('Não foi possível atualizar a senha. Solicite outro link e tente novamente.'); return; }
    sessionStorage.removeItem(recoveryKey);
    setReady(false); setStatus('Senha atualizada com sucesso.');
  }
  return <><PageBanner title="Nova senha" description="Recupere o acesso à sua caminhada." /><div className="auth-container"><form className="form-panel" onSubmit={submit}><h2>Redefinir senha</h2>{ready && <>{[['password', 'Nova senha'], ['confirmation', 'Confirmar nova senha']].map(([name, label]) => <div className="form-field" key={name}><label htmlFor={`reset-${name}`}>{label}</label><input className="field-input" id={`reset-${name}`} name={name} type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></div>)}<Button type="submit" className="w-full mt-6" disabled={busy}>{busy ? 'Aguarde...' : 'Atualizar senha'}</Button></>}{status && <p className="form-status" role="status">{status}</p>}{status === 'Senha atualizada com sucesso.' ? <Button type="button" onClick={() => navigate({ to: '/membro', replace: true })}>Área de Membros</Button> : <Button variant="link" asChild><Link to="/auth">Voltar para entrar</Link></Button>}</form></div></>;
}