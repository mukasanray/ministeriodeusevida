import { createContext, useContext, useState, type ReactNode } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { MapPin, ArrowUpRight, RefreshCw } from 'lucide-react';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { readInstitution, mapsFor } from '@/lib/institutional';
import { official } from '@/lib/ministry';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';

const MapContext = createContext<(() => void) | null>(null);
export function useChurchMap() { return useContext(MapContext); }
export function ChurchMapProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { data } = useSuspenseQuery(publicMinistryOptions);
  const institution = readInstitution(data.settings.find(x => x.key === 'institution')?.value);
  const location = mapsFor(institution.address);
  return <MapContext.Provider value={() => setOpen(true)}>{children}<Dialog open={open} onOpenChange={setOpen}><DialogContent className="church-map-dialog"><DialogTitle>Encontre-nos</DialogTitle><DialogDescription><strong>Ministério Deus é Vida</strong><br />{institution.address}</DialogDescription><EmbeddedChurchMap/><Button variant="outline" asChild><a href={location.maps} target="_blank" rel="noreferrer">Abrir no Google Maps<ArrowUpRight/></a></Button></DialogContent></Dialog></MapContext.Provider>;
}
export function MapButton({ children = <>Como chegar<MapPin/></>, className, variant = 'outline', size = 'default' }: { children?: ReactNode; className?: string; variant?: 'outline' | 'ink' | 'ghost' | 'link'; size?: 'default' | 'sm' | 'lg' | 'icon' }) {
  const open = useChurchMap();
  return <Button type="button" variant={variant} size={size} className={className} onClick={() => open?.()}>{children}</Button>;
}
export function EmbeddedChurchMap() {
  const { data } = useSuspenseQuery(publicMinistryOptions);
  const s = readInstitution(data.settings.find(x => x.key === 'institution')?.value);
  const location = mapsFor(s.address);
  const [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  return <div className="embedded-church-map">{failed ? <div role="alert" className="form-status"><p>Não foi possível carregar o mapa.</p><Button variant="outline" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}><RefreshCw/>Tentar novamente</Button></div> : <iframe key={attempt} className="map-frame" src={s.address === official.address ? official.mapEmbed : location.embed} title="Localização do Ministério Deus é Vida" loading="lazy" referrerPolicy="no-referrer-when-downgrade" onError={() => setFailed(true)}/>}<p className="text-xs text-muted-foreground mt-2">Se o mapa não carregar, use a opção de abrir no Google Maps.</p></div>;
}