export function providerName(metadata: Record<string, unknown>): string {
  for (const key of ['full_name', 'name']) {
    const value = metadata[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}
export function validateProfilePhoto(file: { type: string; size: number }): boolean {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size > 0 && file.size <= 5 * 1024 * 1024;
}
export function confirmedMemberSave(result: { error: unknown; data: { id: string } | null }): boolean {
  return !result.error && Boolean(result.data?.id);
}