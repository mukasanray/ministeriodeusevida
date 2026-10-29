import { supabase } from '@/integrations/supabase/client';
import { editorialBucket, validateEditorialFile } from './editorial-media';
export async function uploadEditorial(file:File, kind:'image'|'video', progress:(percent:number)=>void, signal:AbortSignal) {
  validateEditorialFile(file,kind);
  const blob=URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve,reject)=>{
      const media=kind==='image'?new Image():document.createElement('video');
      const fail=()=>reject(new Error('Não foi possível ler o arquivo. Confira se ele está íntegro e em um formato compatível.'));
      media.onerror=fail;
      if(media instanceof HTMLImageElement)media.onload=()=>media.naturalWidth&&media.naturalHeight?resolve():fail();
      else {media.preload='metadata';media.onloadedmetadata=()=>media.videoWidth&&media.videoHeight?resolve():fail();}
      media.src=blob;
    });
  }finally{URL.revokeObjectURL(blob);}
  if(signal.aborted)throw new Error('Envio cancelado.');
  const identity=await supabase.auth.getUser();if(identity.error||!identity.data.user)throw new Error('Entre novamente antes de enviar.');
  const allowed=await supabase.rpc('is_pastor');if(allowed.error||!allowed.data)throw new Error('Acesso pastoral com autenticador necessário.');
  const {data}=await supabase.auth.getSession();if(!data.session)throw new Error('Entre novamente.');
  const token=data.session.access_token;
  const extensions:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'};
  const path=`${identity.data.user.id}/${crypto.randomUUID()}.${extensions[file.type]}`;
  const url=`${import.meta.env['VITE_SUPABASE_URL']}/storage/v1/object/${editorialBucket}/${path}`;
  await new Promise<void>((resolve,reject)=>{
    const xhr=new XMLHttpRequest();xhr.open('POST',url);
    xhr.setRequestHeader('Authorization',`Bearer ${token}`);
    xhr.setRequestHeader('apikey',import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY']);
    xhr.setRequestHeader('Content-Type',file.type);
    xhr.upload.onprogress=e=>{if(e.lengthComputable)progress(Math.round(e.loaded/e.total*100));};
    xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(new Error('O envio não foi concluído. Confira a conexão e sua verificação em duas etapas.'));
    xhr.onerror=()=>reject(new Error('Falha de conexão. O conteúdo preenchido foi mantido.'));
    xhr.onabort=()=>reject(new Error('Envio cancelado.'));
    const abort=()=>xhr.abort();signal.addEventListener('abort',abort,{once:true});xhr.onloadend=()=>signal.removeEventListener('abort',abort);xhr.send(file);
  });
  return url;
}