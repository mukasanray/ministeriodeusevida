import {Music,Users,BookOpen,Mic,Camera,Theater,Flower2,Minus,Dices,Headphones,HandHeart} from 'lucide-react';
import {PrayerHands} from './prayer-hands';
import {defaultSymbols,type DepartmentVisual} from '@/lib/department-visuals';
export function DepartmentSymbol({area,visual}:{area:string;visual?:DepartmentVisual|undefined}){
 const symbol=visual?.symbol??defaultSymbols[area]??'neutral';
 const icons={music:Music,users:Users,book:BookOpen,mic:Mic,camera:Camera,hands:PrayerHands,theater:Theater,flower:Flower2,neutral:Minus,toy:Dices,audio:Headphones,service:HandHeart};
 const Icon=icons[symbol as keyof typeof icons];
 return <span className={`department-symbol symbol-${visual?.color??(area==='Mulheres'?'pink':'gold')}`} aria-hidden="true">{Icon?<Icon/>:['ballet','skate','junior','fish'].includes(symbol)?<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><DepartmentDrawing symbol={symbol}/></svg>:symbol}</span>;
}
function DepartmentDrawing({symbol}:{symbol:string}){if(symbol==='fish')return <><path d="M3 16C12 3 22 6 29 24M3 16C12 29 22 26 29 8"/><circle cx="8" cy="14" r=".6"/></>;if(symbol==='skate')return <><path d="M3 17c1 3 3 4 6 4h14c3 0 5-1 6-4M7 21v3m18-3v3"/><circle cx="8" cy="26" r="2"/><circle cx="24" cy="26" r="2"/></>;if(symbol==='junior')return <><circle cx="16" cy="16" r="12"/><path d="M5 12h8v6H7zm14 0h8l-2 6h-6zm-6 2h6M12 23q4 3 8 0"/></>;return <><path d="M9 3l4 10-2 10c-1 4-5 7-8 5-2-1-1-4 1-7l3-5L5 5m17-2-4 10 2 10c1 4 5 7 8 5 2-1 1-4-1-7l-3-5 2-11M7 13l6 4m-7 4 5 2m13-10-6 4m7 4-5 2"/></>;}