import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type Props = { id: string; name: string; label: string; hint?: string; autoComplete: string; minLength?: number; maxLength: number };

/** Password input with a show/hide control; the hint is announced with the field. */
export function PasswordField({ id, name, label, hint, autoComplete, minLength, maxLength }: Props) {
  const [visible, setVisible] = useState(false);
  return <div className="form-field">
    <label htmlFor={id}>{label}</label>
    <div className="password-input">
      <input className="field-input" id={id} name={name} type={visible ? 'text' : 'password'} required minLength={minLength} maxLength={maxLength} autoComplete={autoComplete} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby={hint ? `${id}-hint` : undefined} />
      <button type="button" className="password-toggle" onClick={() => setVisible(value => !value)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={visible} aria-controls={id}>
        {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </button>
    </div>
    {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
  </div>;
}
