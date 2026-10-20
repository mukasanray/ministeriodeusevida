import { describe, expect, it } from 'vitest';
import { providerName, validateProfilePhoto, confirmedMemberSave } from '@/lib/member-profile';
describe('member profile rules', () => {
  it('uses the real name returned by Google', () => {
    expect(providerName({ full_name: 'Samuel Menon Ramos' })).toBe('Samuel Menon Ramos');
    expect(providerName({})).toBe('');
  });
  it('accepts supported images up to 5 MB, not larger files or SVG', () => {
    expect(validateProfilePhoto({ type: 'image/jpeg', size: 5 * 1024 * 1024 })).toBe(true);
    expect(validateProfilePhoto({ type: 'image/png', size: 5 * 1024 * 1024 + 1 })).toBe(false);
    expect(validateProfilePhoto({ type: 'image/svg+xml', size: 1024 })).toBe(false);
  });
  it('requires a returned record before confirming a save', () => {
    expect(confirmedMemberSave({ error: null, data: null })).toBe(false);
    expect(confirmedMemberSave({ error: new Error(), data: { id: '1' } })).toBe(false);
    expect(confirmedMemberSave({ error: null, data: { id: '1' } })).toBe(true);
  });
});