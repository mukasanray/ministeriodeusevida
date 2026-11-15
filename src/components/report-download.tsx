import { useRef, useState } from 'react';
import { Download, LoaderCircle } from 'lucide-react';
import { deliverFile } from '@/lib/file-download';
import { Button } from './ui/button';

export function ReportDownload({ csv }: { csv: string }) {
  const processing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function download() {
    if (processing.current) return;
    processing.current = true; setBusy(true); setMessage('');
    try {
      const result = await deliverFile(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'relatorio-pastoral.csv');
      setMessage(result === 'shared' ? 'Arquivo compartilhado com o dispositivo.' : result === 'cancelled' ? 'Download cancelado.' : 'Download solicitado ao navegador. Verifique a pasta de downloads do seu dispositivo.');
    } catch (error) {
      setMessage(error instanceof Error && error.message === 'Este arquivo não está disponível no momento.' ? error.message : 'Não foi possível baixar este arquivo. Tente novamente.');
    } finally { processing.current = false; setBusy(false); }
  }
  return <div><Button variant="outline" disabled={busy} aria-busy={busy} onClick={download}>{busy ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Download />}Baixar CSV</Button>{message && <p role="status" className="form-status">{message}</p>}</div>;
}