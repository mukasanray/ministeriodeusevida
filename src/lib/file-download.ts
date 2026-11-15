/** Call directly from a click with an already-generated file. */
export async function deliverFile(blob: Blob, filename: string): Promise<'shared' | 'requested' | 'cancelled'> {
  if (blob.size === 0) throw new Error('Este arquivo não está disponível no momento.');
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return 'shared'; }
    catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
      throw error;
    }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  try {
    anchor.href = url; anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    // click() requests delivery; browsers do not report when the file is saved.
    return 'requested';
  } finally {
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}