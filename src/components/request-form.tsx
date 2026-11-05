import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button } from './ui/button';
import { requestSchema, type MinistryRequest } from '@/lib/validation';
import { submitMinistryRequest } from '@/lib/ministry.functions';
import { SAVE_SUCCESS } from '@/lib/forms';

export function RequestForm({ kind = 'oracao', title }: { kind?: MinistryRequest['kind']; title?: string }) {
  const send = useServerFn(submitMinistryRequest);
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return; setError('');
    const f = new FormData(e.currentTarget);
    const parsed = requestSchema.safeParse({ kind, name: String(f.get('name') ?? ''), contact: String(f.get('contact') ?? ''), category: String(f.get('category') ?? ''), message: String(f.get('message') ?? ''), anonymous, consent: f.get('consent') === 'on', website: String(f.get('website') ?? '') });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Confira os campos.'); return; }
    setBusy(true);
    try { await send({ data: parsed.data }); setSuccess(true); } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível enviar.'); } finally { setBusy(false); }
  }
  if (success) return <div className="form-panel"><CheckCircle2 className="text-success mb-4" size={34} /><h2>{SAVE_SUCCESS}</h2><p className="section-copy">Recebemos sua mensagem.</p><p className="section-copy">Sua solicitação foi registrada com cuidado e confidencialidade.{kind === 'batismo' && ' A equipe entrará em contato; o envio não confirma a participação no batismo.'} {kind === 'oracao' && ' A equipe ministerial poderá acompanhar seu pedido; este não é um serviço de emergência.'}</p><Button variant="outline" onClick={() => { setAnonymous(false); setSuccess(false); }}>Enviar outra mensagem</Button></div>;
  return <form className="form-panel" onSubmit={submit}><h2>{title ?? (kind === 'oracao' ? 'Como podemos orar por você?' : 'Fale com nossa equipe')}</h2><p className="section-copy text-xs">Seu pedido será tratado com respeito e cuidado.</p>{kind === 'oracao' && <label className="form-check"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} />Prefiro enviar anonimamente</label>}{!anonymous && <><div className="form-field"><label htmlFor={`${kind}-name`}>Seu nome</label><input className="field-input" id={`${kind}-name`} name="name" required maxLength={120} autoComplete="name" /></div><div className="form-field"><label htmlFor={`${kind}-contact`}>Telefone ou e-mail {kind === 'oracao' && '(opcional)'}</label><input className="field-input" id={`${kind}-contact`} name="contact" required={kind !== 'oracao'} maxLength={160} /></div></>}{kind === 'oracao' && <div className="form-field"><label htmlFor="prayer-category">Motivo da oração</label><select className="field-input" id="prayer-category" name="category"><option>Família</option><option>Saúde</option><option>Vida espiritual</option><option>Trabalho</option><option>Agradecimento</option><option>Outro</option></select></div>}<div className="form-field"><label htmlFor={`${kind}-message`}>{kind === 'oracao' ? 'Seu pedido de oração' : 'Sua mensagem'}</label><textarea className="field-input" id={`${kind}-message`} name="message" rows={5} minLength={10} maxLength={4000} required /></div><div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div><label className="form-check"><input name="consent" type="checkbox" required /><span>Autorizo o Ministério Deus é Vida a tratar os dados desta solicitação para atendimento ministerial, conforme a <Link to="/privacidade" className="underline">política de privacidade</Link>.</span></label>{error && <div className="form-status error" role="alert">{error}</div>}<Button size="lg" className="w-full mt-6" disabled={busy} type="submit">{busy ? 'Enviando...' : kind === 'oracao' ? 'Enviar pedido de oração' : 'Enviar solicitação'}<ArrowRight /></Button><p className="mt-4 mb-0 flex items-center justify-center gap-2 text-[10px] text-muted-foreground"><ShieldCheck size={13} />Envio privado e confidencial</p></form>;
}