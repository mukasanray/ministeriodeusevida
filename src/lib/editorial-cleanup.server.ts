import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database} from '@/integrations/supabase/types';
import {editorialBucket,editorialPath} from './editorial-media';
export async function cleanupEditorialMedia(client:SupabaseClient<Database>, urls:string[]) {
  let complete=true;
  for(const url of new Set(urls)){
    const path=editorialPath(url);if(!path)continue;
    const refs=await client.from('content_items').select('id').or(`image_url.eq.${url},media_url.eq.${url}`).limit(1);
    if(refs.error){complete=false;continue;}if(refs.data.length)continue;
    const result=await client.storage.from(editorialBucket).remove([path]);if(result.error)complete=false;
  }
  return complete;
}