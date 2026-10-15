import { z } from 'zod';
export const symbolOptions=['music','users','book','mic','camera','hands','theater','neutral','🎵','🕊️','🌿','📖','🎭','🎤','📷'] as const;
export const symbolSchema=z.object({symbol:z.enum(symbolOptions),color:z.enum(['gold','blue','green','neutral'])});
export type DepartmentVisual=z.infer<typeof symbolSchema>;
export const defaultSymbols:Record<string,DepartmentVisual['symbol']>={Louvor:'music',Dança:'users',Obreiros:'users',Jovens:'users',Coral:'mic',Teatro:'theater',Infantil:'book',Juniores:'book',Sonoplastia:'mic',Multimídia:'camera',Intercessores:'hands',Evangelismo:'users'};
export function readVisuals(value:unknown):Record<string,DepartmentVisual>{
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 const result:Record<string,DepartmentVisual>={};for(const [key,v] of Object.entries(value)){const parsed=symbolSchema.safeParse(v);if(parsed.success)result[key]=parsed.data;}return result;
}