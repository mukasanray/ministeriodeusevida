import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { RotationRevision } from './service-rotation';

export const serviceRotationOptions=queryOptions({queryKey:['service-rotation'],queryFn:async():Promise<RotationRevision[]>=>{
 const rows:RotationRevision[]=[];
 for(let offset=0;;offset+=500){const r=await supabase.from('service_rotation_revisions').select('id,effective_at,config').order('effective_at').order('id').range(offset,offset+499);if(r.error)throw new Error('Não foi possível carregar a escala.');rows.push(...r.data);if(r.data.length<500)break;}
 return rows;
},refetchInterval:60000});