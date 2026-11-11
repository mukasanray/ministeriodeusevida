import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button } from './ui/button';
import { requestSchema, type MinistryRequest } from '@/lib/validation';
import { submitMinistryRequest } from '@/lib/ministry.functions';
import { SAVE_SUCCESS } from '@/lib/forms';

const SITUATIONS = [
  'Família destruída', 'Separação conjugal', 'Desemprego', 'Miséria', 'Dívidas',
  'Doenças e problemas de saúde', 'Dor de cabeça constante', 'Falência nos negócios',
  'Vida sentimental triste', 'Falta de prosperidade', 'Inveja, olho gordo ou quebrante',
  'Vontade de morrer ou sumir', 'Pessoas desaparecidas', 'Insônia', 'Audição de vozes',
  'Ver vultos', 'Sensação de estar sendo vítima de práticas espirituais negativas',
  'Vícios', 'Pesadelos constantes', 'Nervosismo', 'Solidão', 'Depressão',
  'Tristeza por luto na família', 'Medos e fobias', 'Traumas e complexos',
  'Problemas com filhos', 'Outro',
];
const REQUEST_FOR = ['Mim mesmo(a)', 'Família', 'Amigo(a)', 'Comunidade'];
const REQUEST_TYPES = ['Cura', 'Libertação', 'Ação de graças', 'Proteção', 'Outro'];
const SHARE_OPTIONS = [
  { value: 'pastor', label: 'Somente o Pastor Presidente.' },
  { value: 'equipe', label: 'Pastor Presidente e equipe de intercessão.' },
];

function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter(x => x !== item) : [...list, item];
}

function CheckList({ options, selected, onChange, name }: { options: string[]; selected: string[]; onChange: (next: string[]) => void; name: string }) {
  return (
    <div className="check-grid" role="group">
      {options.map(option => (
        <label key={option} className={`check-option${selected.includes(option) ? ' is-checked' : ''}`}>
          <input type="checkbox" name={name} value={option} defaultChecked={selected.includes(option)} onChange={() => onChange(toggle(selected, option))} />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}

export function RequestForm({ kind = 'oracao', title }: { kind?: MinistryRequest['kind']; title?: string }) {
  const send = useServerFn(submitMinistryRequest);
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [situations, setSituations] = useState<string[]>([]);
  const [requestFor, setRequestFor] = useState<string[]>([]);
  const [requestTypes, setRequestTypes] = useState<string[]>([]);
  const [shareWith, setShareWith] = useState('pastor');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return; setError('');
    const f = new FormData(e.currentTarget);
    const parsed = requestSchema.safeParse({
      kind, name: String(f.get('name') ?? ''), contact: String(f.get('contact') ?? ''),
      category: String(f.get('category') ?? ''), message: String(f.get('message') ?? ''),
      anonymous, consent: f.get('consent') === 'on', website: String(f.get('website') ?? ''),
      situations: f.getAll('situations').map(String), other_situation: String(f.get('other_situation') ?? ''),
      address: String(f.get('address') ?? ''), prayer_names: String(f.get('prayer_names') ?? ''),
      request_for: f.getAll('request_for').map(String), request_types: f.getAll('request_types').map(String),
      share_with: String(f.get('share_with') ?? 'pastor'),
    });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Confira os campos.'); return; }
    setBusy(true);
    try { await send({ data: parsed.data }); setSuccess(true); } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível enviar.'); } finally { setBusy(false); }
  }

  if (success) {
    if (kind === 'oracao') {
      return (
        <div className="form-panel">
          <CheckCircle2 className="text-success mb-4" size={34} />
          <h2>{SAVE_SUCCESS}</h2>
          <p className="section-copy">Seu pedido de oração foi recebido! Que Deus fortaleça sua fé, renove suas forças e cuide de você e de sua família.</p>
          <blockquote className="prayer-verse">“Tudo o que pedirem em oração, creiam que receberão, e assim sucederá.”<span>Marcos 11:24</span></blockquote>
          <Button variant="outline" onClick={() => { setAnonymous(false); setSituations([]); setRequestFor([]); setRequestTypes([]); setShareWith('pastor'); setSuccess(false); }}>Enviar outro pedido</Button>
        </div>
      );
    }
    return <div className="form-panel"><CheckCircle2 className="text-success mb-4" size={34} /><h2>{SAVE_SUCCESS}</h2><p className="section-copy">Recebemos sua mensagem.</p><p className="section-copy">Sua solicitação foi registrada com cuidado e confidencialidade.{kind === 'batismo' && ' A equipe entrará em contato; o envio não confirma a participação no batismo.'}</p><Button variant="outline" onClick={() => { setAnonymous(false); setSuccess(false); }}>Enviar outra mensagem</Button></div>;
  }

  if (kind === 'oracao') {
    return (
      <form className="form-panel" onSubmit={submit}>
        <h2>{title ?? 'Pedido de Oração'}</h2>
        <p className="section-copy text-xs">Como está a sua vida? Marque abaixo as situações que você está enfrentando. Se desejar, conte também um pouco mais sobre o que está acontecendo. Estamos aqui para apresentar sua necessidade a Deus em oração.</p>

        <div className="form-field">
          <label>O que você está enfrentando neste momento?</label>
          <CheckList options={SITUATIONS} selected={situations} onChange={setSituations} name="situations" />
        </div>
        {situations.includes('Outro') && (
          <div className="form-field">
            <label htmlFor="prayer-other">Descreva a situação</label>
            <input className="field-input" id="prayer-other" name="other_situation" maxLength={300} required />
          </div>
        )}

        <div className="form-field">
          <label htmlFor="prayer-message">Deseja contar um pouco mais sobre o seu pedido de oração?</label>
          <p className="text-xs text-muted-foreground mb-2">Escreva aqui seu pedido, compartilhe detalhes importantes ou apresente os nomes das pessoas pelas quais deseja que oremos.</p>
          <textarea className="field-input" id="prayer-message" name="message" rows={5} maxLength={4000} />
        </div>

        <label className="form-check"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} />Prefiro enviar anonimamente</label>
        {!anonymous && (
          <>
            <div className="form-field"><label htmlFor="prayer-name">Seu nome completo</label><input className="field-input" id="prayer-name" name="name" required maxLength={120} autoComplete="name" /></div>
            <div className="form-field"><label htmlFor="prayer-contact">Número de telefone/WhatsApp (opcional)</label><input className="field-input" id="prayer-contact" name="contact" maxLength={160} autoComplete="tel" /></div>
            <div className="form-field"><label htmlFor="prayer-address">Endereço (opcional)</label><input className="field-input" id="prayer-address" name="address" maxLength={200} autoComplete="street-address" /></div>
          </>
        )}

        <div className="form-field">
          <label htmlFor="prayer-names">Nomes de pessoas que desejo apresentar a Deus em oração (opcional)</label>
          <input className="field-input" id="prayer-names" name="prayer_names" maxLength={500} placeholder="Familiares, amigos ou outras pessoas" />
        </div>

        <div className="form-field">
          <label>Este pedido é para:</label>
          <CheckList options={REQUEST_FOR} selected={requestFor} onChange={setRequestFor} name="request_for" />
        </div>
        <div className="form-field">
          <label>Tipo de pedido:</label>
          <CheckList options={REQUEST_TYPES} selected={requestTypes} onChange={setRequestTypes} name="request_types" />
        </div>

        <div className="prayer-privacy">
          <h3>Seu pedido é confidencial</h3>
          <p>Seu pedido de oração será tratado com respeito e discrição. As informações compartilhadas serão utilizadas exclusivamente para que nossa liderança e equipe autorizada possam interceder por você. Seu relato pessoal não será divulgado nem exposto à congregação. Nosso propósito é orar por você, não expor sua vida.</p>
          <div className="form-field">
            <label>Quem poderá receber seu pedido para interceder em oração?</label>
            <div className="check-grid" role="radiogroup" aria-label="Quem poderá receber seu pedido">
              {SHARE_OPTIONS.map(option => (
                <label key={option.value} className={`check-option${shareWith === option.value ? ' is-checked' : ''}`}>
                  <input type="radio" name="share_with" value={option.value} defaultChecked={shareWith === option.value} onChange={() => setShareWith(option.value)} />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>
          <p className="prayer-privacy-note"><ShieldCheck size={14} />Independentemente da opção escolhida, seu relato pessoal não será divulgado. O objetivo é exclusivamente apresentar sua necessidade a Deus em oração.</p>
        </div>

        <div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="form-check"><input name="consent" type="checkbox" required /><span>Autorizo o Ministério Deus é Vida a tratar os dados desta solicitação para atendimento ministerial, conforme a <Link to="/privacidade" className="underline">política de privacidade</Link>.</span></label>
        {error && <div className="form-status error" role="alert">{error}</div>}
        <Button size="lg" className="w-full mt-6" disabled={busy} type="submit">{busy ? 'Enviando...' : 'Enviar pedido de oração'}<ArrowRight /></Button>
        <p className="mt-4 mb-0 flex items-center justify-center gap-2 text-[10px] text-muted-foreground"><ShieldCheck size={13} />Envio privado e confidencial</p>
      </form>
    );
  }

  return <form className="form-panel" onSubmit={submit}><h2>{title ?? 'Fale com nossa equipe'}</h2><p className="section-copy text-xs">Seu pedido será tratado com respeito e cuidado.</p><div className="form-field"><label htmlFor={`${kind}-name`}>Seu nome</label><input className="field-input" id={`${kind}-name`} name="name" required maxLength={120} autoComplete="name" /></div><div className="form-field"><label htmlFor={`${kind}-contact`}>Telefone ou e-mail</label><input className="field-input" id={`${kind}-contact`} name="contact" required maxLength={160} /></div><div className="form-field"><label htmlFor={`${kind}-message`}>Sua mensagem</label><textarea className="field-input" id={`${kind}-message`} name="message" rows={5} minLength={10} maxLength={4000} required /></div><div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div><label className="form-check"><input name="consent" type="checkbox" required /><span>Autorizo o Ministério Deus é Vida a tratar os dados desta solicitação para atendimento ministerial, conforme a <Link to="/privacidade" className="underline">política de privacidade</Link>.</span></label>{error && <div className="form-status error" role="alert">{error}</div>}<Button size="lg" className="w-full mt-6" disabled={busy} type="submit">{busy ? 'Enviando...' : 'Enviar solicitação'}<ArrowRight /></Button><p className="mt-4 mb-0 flex items-center justify-center gap-2 text-[10px] text-muted-foreground"><ShieldCheck size={13} />Envio privado e confidencial</p></form>;
}
