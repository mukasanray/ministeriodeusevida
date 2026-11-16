import { afterEach, describe, expect, it, vi } from 'vitest';
import { deliverFile } from '@/lib/file-download';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });
describe('Entrega de arquivos', () => {
  it('preserva o nome CSV e mantém a URL disponível por 30 segundos', async () => {
    vi.useFakeTimers();
    const create = vi.fn(() => 'blob:report'); const revoke = vi.fn();
    vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke });
    let filename = ''; let connected = false;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { filename = this.download; connected = this.isConnected; });
    expect(await deliverFile(new Blob(['nome\nMaria'], { type: 'text/csv;charset=utf-8' }), 'relatorio-pastoral.csv')).toBe('requested');
    expect(filename).toBe('relatorio-pastoral.csv'); expect(connected).toBe(true);
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(29_999); expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(revoke).toHaveBeenCalledWith('blob:report');
  });
  it('não entrega arquivos vazios', async () => {
    await expect(deliverFile(new Blob(), 'relatorio-pastoral.csv')).rejects.toThrow('Este arquivo não está disponível no momento.');
  });
  it('aciona o compartilhamento móvel diretamente e respeita o cancelamento', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const share = vi.fn().mockRejectedValue(new DOMException('Cancelado', 'AbortError'));
    vi.stubGlobal('navigator', { canShare: () => true, share });
    const operation = deliverFile(new Blob(['teste'], { type: 'text/csv' }), 'relatorio-pastoral.csv');
    expect(share).toHaveBeenCalledTimes(1);
    expect(await operation).toBe('cancelled');
    expect(share.mock.calls[0]?.[0].files[0].name).toBe('relatorio-pastoral.csv');
  });
});