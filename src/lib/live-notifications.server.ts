import * as WebPush from '@portable/web-push';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { allowedPushEndpoint,readLive } from './live-notifications';
function base64(bytes:Uint8Array){return btoa(String.fromCharCode(...bytes));}
async function encryptionKey(){const secret=process.env['PUSH_KEY_ENCRYPTION_SECRET'];if(!secret)throw new Error('Proteção de notificações indisponível.');const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret));return crypto.subtle.importKey('raw',digest,'AES-GCM',false,['encrypt','decrypt']);}
export async function getPushKeys(){
 let r=await supabaseAdmin.from('push_credentials').select('*').eq('id','vapid').maybeSingle();if(r.error)throw new Error('Não foi possível carregar as credenciais.');
 if(!r.data){const pair=await WebPush.generateVapidKeys(),iv=crypto.getRandomValues(new Uint8Array(12)),key=await encryptionKey(),encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(pair.privateKey));
  const insert=await supabaseAdmin.from('push_credentials').insert({id:'vapid',public_key:pair.publicKey,encrypted_private_key:`${base64(iv)}.${base64(new Uint8Array(encrypted))}`});if(insert.error&&insert.error.code!=='23505')throw new Error('Não foi possível preparar as notificações.');
  r=await supabaseAdmin.from('push_credentials').select('*').eq('id','vapid').single();
 }
 if(!r.data)throw new Error('Credenciais indisponíveis.');
 const [i,c]=r.data.encrypted_private_key.split('.');if(!i||!c)throw new Error('Credenciais inválidas.');
 const decode=(v:string)=>Uint8Array.from(atob(v),c=>c.charCodeAt(0));const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(i)},await encryptionKey(),decode(c));
 return {publicKey:r.data.public_key,privateKey:new TextDecoder().decode(plain)};
}
export async function findLiveVideo(channel:string){
 const key=process.env['YOUTUBE_API_KEY'];if(!key)return {video:null,error:'YOUTUBE_API_KEY ausente. Configure uma chave válida da YouTube Data API v3.'};
 async function api(path:string,params:Record<string,string>){const u=new URL(`https://www.googleapis.com/youtube/v3/${path}`);Object.entries({...params,key:key??''}).forEach(([k,v])=>u.searchParams.set(k,v));const r=await fetch(u,{signal:AbortSignal.timeout(10000)});const data=await r.json() as {items?:Array<{id:string|{videoId?:string}}>;error?:{errors?:Array<{reason?:string}>;status?:string}};if(!r.ok){const reason=data.error?.errors?.[0]?.reason??data.error?.status??'indisponível';throw new Error(`YouTube indisponível (${reason}). Confira a chave, ativação e cota da API.`);}return data.items??[];}
 try{let id=channel;if(channel.startsWith('https://')){const path=new URL(channel).pathname;if(path.startsWith('/channel/'))id=path.split('/')[2]??'';else{const rows=await api('channels',{part:'id',forHandle:path.replace(/^\//,'')});id=typeof rows[0]?.id==='string'?rows[0].id:'';}}
  if(!id)return {video:null,error:'Não foi possível identificar o canal oficial.'};
  const rows=await api('search',{part:'id',channelId:id,eventType:'live',type:'video',maxResults:'1'}),v=rows[0]?.id;
  return {video:typeof v==='object'?v.videoId??null:null,error:null};
 }catch(e){return {video:null,error:e instanceof Error?e.message:'Não foi possível consultar o YouTube.'};}
}
export async function sendLiveNotifications({testUser}:{testUser?:string}={}){
 const s=await supabaseAdmin.from('site_settings').select('value').eq('key','live_notifications').maybeSingle();if(s.error)throw new Error('Configuração indisponível.');const config=readLive(s.data?.value);
 if(!testUser&&!config.enabled)return {sent:0,failed:0,error:null,video:null,disabled:true};
 const live=testUser?{video:`test-${crypto.randomUUID()}`,error:null}:await findLiveVideo(config.channel);if(live.error||!live.video)return {sent:0,failed:0,...live};
 const keys=await getPushKeys();let sent=0,failed=0,offset=0;
 for(;;){let q=supabaseAdmin.from('push_subscriptions').select('*').order('id').range(offset,offset+99);if(testUser)q=q.eq('user_id',testUser);const r=await q;if(r.error)throw new Error('Não foi possível consultar inscrições.');
  for(const sub of r.data){if(!allowedPushEndpoint(sub.endpoint)){failed++;continue;}const claim=await supabaseAdmin.rpc('claim_push_delivery',{p_subscription:sub.id,p_video:live.video});if(claim.error||!claim.data)continue;
   try{const result=await WebPush.send({subscription:{endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth}},payload:JSON.stringify({title:'Ministério Deus é VIDA',body:testUser?'Teste de notificação da igreja.':config.message,url:testUser?'https://ministeriodeusevida.com':`https://www.youtube.com/watch?v=${live.video}`,tag:live.video}),vapid:{...keys,subject:'https://ministeriodeusevida.com'},ttl:120});
    if(result.kind==='gone'){await supabaseAdmin.from('push_subscriptions').delete().eq('id',sub.id);failed++;}else{const update=await supabaseAdmin.from('push_deliveries').update({state:'sent'}).eq('subscription_id',sub.id).eq('video_id',live.video);if(update.error)throw new Error('Registro de envio indisponível.');sent++;}
   }catch{failed++;await supabaseAdmin.from('push_deliveries').update({state:'failed'}).eq('subscription_id',sub.id).eq('video_id',live.video);}
  }if(r.data.length<100)break;offset+=100;
 }
 return {sent,failed,error:null,video:live.video};
}