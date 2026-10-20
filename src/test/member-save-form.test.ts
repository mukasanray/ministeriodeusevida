import { describe, expect, it } from 'vitest';
import { clearCheckbox, clearSavedFields } from '@/lib/forms';

function buildForm() {
  document.body.innerHTML = '<form id="f"><input name="name" value="João"/><input name="phone" value="11999999999"/><input name="city" value="Guarulhos"/><input name="birth_date" value="1990-01-01"/><input type="checkbox" name="communication_consent" checked/><input type="checkbox" name="authorization" checked/></form>';
  return document.getElementById('f') as HTMLFormElement;
}

describe('clearSavedFields', () => {
  it('limpa apenas os campos de dados informados', () => {
    const form = buildForm();
    clearSavedFields(form, ['input[name="name"]', 'input[name="phone"]', 'input[name="city"]', 'input[name="birth_date"]']);
    expect((form.elements.namedItem('name') as HTMLInputElement).value).toBe('');
    expect((form.elements.namedItem('phone') as HTMLInputElement).value).toBe('');
    expect((form.elements.namedItem('city') as HTMLInputElement).value).toBe('');
    expect((form.elements.namedItem('birth_date') as HTMLInputElement).value).toBe('');
  });

  it('não altera campos fora da lista (falha mantém valores preenchidos)', () => {
    const form = buildForm();
    clearSavedFields(form, ['input[name="name"]']);
    expect((form.elements.namedItem('phone') as HTMLInputElement).value).toBe('11999999999');
    expect((form.elements.namedItem('city') as HTMLInputElement).value).toBe('Guarulhos');
  });
});

describe('clearCheckbox', () => {
  it('desmarca o checkbox informado e preserva os demais', () => {
    const form = buildForm();
    clearCheckbox(form, 'communication_consent');
    expect((form.elements.namedItem('communication_consent') as HTMLInputElement).checked).toBe(false);
    expect((form.elements.namedItem('authorization') as HTMLInputElement).checked).toBe(true);
  });
});
