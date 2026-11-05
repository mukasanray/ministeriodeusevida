/** Shown only after the backend confirms a save. */
export const SAVE_SUCCESS = 'Dados salvos com sucesso!';

export function clearSavedFields(form: HTMLFormElement, selectors: string[]): void {
  if (!selectors.length) return;
  form.querySelectorAll<HTMLInputElement>(selectors.join(',')).forEach(el => {
    el.value = '';
  });
}

export function clearCheckbox(form: HTMLFormElement, name: string): void {
  const el = form.elements.namedItem(name);
  if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = false;
}
