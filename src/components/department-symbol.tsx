import {Music,Users,BookOpen,Mic,Camera,Theater,Minus} from 'lucide-react';
import {PrayerHands} from './prayer-hands';
import {defaultSymbols,type DepartmentVisual} from '@/lib/department-visuals';
export function DepartmentSymbol({area,visual}:{area:string;visual?:DepartmentVisual|undefined}){
 const symbol=visual?.symbol??defaultSymbols[area]??'neutral';
 const icons={music:Music,users:Users,book:BookOpen,mic:Mic,camera:Camera,hands:PrayerHands,theater:Theater,neutral:Minus};
 const Icon=icons[symbol as keyof typeof icons];
 return <span className={`department-symbol symbol-${visual?.color??'gold'}`} aria-hidden="true">{Icon?<Icon/>:symbol}</span>;
}