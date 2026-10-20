import { z } from 'zod';
export const symbolOptions=['music','users','book','mic','camera','hands','theater','flower','neutral','ballet','skate','toy','junior','audio','fish','service','🎵','🕊️','🌿','📖','🎭','🎤','📷'] as const;
export const symbolSchema=z.object({symbol:z.enum(symbolOptions),color:z.enum(['gold','blue','green','pink','neutral'])});
export type DepartmentVisual=z.infer<typeof symbolSchema>;
export const defaultSymbols:Record<string,DepartmentVisual['symbol']>={Louvor:'music',Dança:'ballet',Obreiros:'service',Jovens:'skate',Coral:'mic',Teatro:'theater',Infantil:'toy',Juniores:'junior',Sonoplastia:'audio',Multimídia:'camera',Intercessores:'hands',Evangelismo:'fish',Mulheres:'flower'};
export function readVisuals(value:unknown):Record<string,DepartmentVisual>{
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 const result:Record<string,DepartmentVisual>={};for(const [key,v] of Object.entries(value)){const parsed=symbolSchema.safeParse(v);if(parsed.success)result[key]=parsed.data;}return result;
}