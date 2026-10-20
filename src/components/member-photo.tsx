import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { validateProfilePhoto } from '@/lib/member-profile';
import { Button } from './ui/button';
import { Camera, Upload } from 'lucide-react';

export function MemberPhoto({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const photo = useQuery({ queryKey: ['member-photo', userId], queryFn: async () => {
    const bucket = supabase.storage.from('member-avatars');
    const files = await bucket.list(userId, { limit: 1, sortBy: { column: 'updated_at', order: 'desc' } });
    if (files.error) throw files.error;
    const first = files.data?.[0];
    if (!first) return '';
    const signed = await bucket.createSignedUrl(`${userId}/${first.name}`, 600);
    if (signed.error) throw signed.error;
    return signed.data.signedUrl;
  }, refetchInterval: 540000 });
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  async function upload() {
    if (!file) return;
    setBusy(true); setStatus('');
    try {
      const image = await createImageBitmap(file); image.close();
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp';
      const result = await supabase.storage.from('member-avatars').upload(`${userId}/profile.${extension}`, file, { upsert: true, contentType: file.type });
      if (result.error || !result.data?.path) throw new Error();
      await qc.invalidateQueries({ queryKey: ['member-photo', userId] });
      setFile(null); setStatus('Foto de perfil salva.');
    } catch { setStatus('Não foi possível enviar a foto. Selecione uma imagem válida e tente novamente.'); }
    finally { setBusy(false); }
  }
  return <section className="member-photo-section"><div className="profile-photo">{preview || photo.data ? <img src={preview || photo.data} alt="Sua foto de perfil" /> : <Camera aria-hidden="true" />}</div><div><p>Foto de perfil</p><Button variant="outline" onClick={() => input.current?.click()}><Camera/>Selecionar foto</Button><input ref={input} className="sr-only" aria-label="Selecionar foto de perfil" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => {
    const selected = e.target.files?.[0]; setStatus('');
    if (!selected) return;
    if (!validateProfilePhoto(selected)) { setStatus('Use JPG, PNG ou WebP de até 5 MB.'); e.target.value = ''; setFile(null); return; }
    setFile(selected);
  }} /><Button variant="outline" className="mt-3 ml-2" disabled={!file || busy} onClick={upload}><Upload />{busy ? 'Enviando...' : 'Salvar foto'}</Button>{(status || photo.error) && <p role="status" className="form-status">{status || 'Não foi possível carregar sua foto.'}</p>}</div></section>;
}