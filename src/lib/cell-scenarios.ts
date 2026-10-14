import { z } from 'zod';
export const cellScenarioSchema=z.object({cells:z.number().int().min(0).max(10000),participants:z.number().int().min(0).max(1000),meetings:z.number().int().min(1).max(31),multiplication:z.number().min(0).max(100),months:z.number().int().min(1).max(36)});
export type CellScenarioInput=z.infer<typeof cellScenarioSchema>;
export function cellScenarios(input:CellScenarioInput){
 const a=cellScenarioSchema.parse(input);
 return [ {name:'Conservador',factor:0.5}, {name:'Intermediário',factor:1}, {name:'Otimista',factor:1.5} ].map(s=>({name:s.name,rate:a.multiplication*s.factor,rows:Array.from({length:a.months+1},(_,month)=>{const cells=Math.round(a.cells*(1+a.multiplication*s.factor/100)**month);return{month,cells,participants:cells*a.participants,meetings:cells*a.meetings};})}));
}
export const actionCategories = [
 {key:'evangelismo',name:'Evangelismo e acolhimento',description:'Preparar uma equipe de acolhimento e oferecer contato posterior somente com autorização do visitante.'},
 {key:'celulas',name:'Células e pequenos grupos',description:'Organizar um piloto de Culto no Lar com anfitriões voluntários; avaliar cuidado, participação e capacidade antes de multiplicar.'},
 {key:'novos_membros',name:'Acompanhamento de novos membros',description:'Oferecer conversas e encontros de integração conforme a disponibilidade e o interesse de cada pessoa.'},
 {key:'comunicacao',name:'Comunicação e divulgação',description:'Manter programação e canais oficiais atualizados e publicar materiais somente com autorização.'},
 {key:'ministerios',name:'Ministérios e voluntariado',description:'Conversar sobre dons e disponibilidade, oferecer formação e distribuir tarefas sem sobrecarga.'},
 {key:'cuidado',name:'Retenção, participação e cuidado pastoral',description:'Oferecer acompanhamento respeitoso e avaliar motivos de afastamento sem pressão ou exposição pessoal.'},
];
export const actionPlanSchema=z.object({id:z.string().uuid().optional(),title:z.string().trim().min(3).max(160),strategy:z.enum(['evangelismo','celulas','novos_membros','comunicacao','ministerios','cuidado']),description:z.string().trim().max(4000),responsible:z.string().trim().max(160),due_date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),audience:z.string().trim().max(300),notes:z.string().trim().max(4000),result:z.string().trim().max(4000),status:z.enum(['planejado','em_andamento','concluido','pausado'])});