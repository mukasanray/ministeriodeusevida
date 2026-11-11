import { useState, type ReactNode } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { readInstitution } from '@/lib/institutional';
import { InstallApp } from './install-app';
import {ConnectionStatus} from './connection-status';
import {TikTokIcon} from './tiktok-icon';
import {SpotifyIcon} from './spotify-icon';
import { Link, useHydrated, useRouterState } from '@tanstack/react-router';
import { ArrowUpRight, Instagram, MapPin, Menu, MessageCircle, UserRound, X, Youtube, Facebook, Mail } from 'lucide-react';
import { Button } from './ui/button';
import { DesktopNavigation, MobileNavigation } from './site-navigation';
import { ChurchMapProvider, MapButton } from './church-map';
import logo from '@/assets/official-channel-wordmark.png';
import { official } from '@/lib/ministry';

export function Brand() {
  return <Link to="/" className="brand" aria-label="Ministério Deus é Vida — início"><img src={logo} alt="Logotipo oficial Ministério Deus é Vida" width={515} height={111} /></Link>;
}
export function HeaderContacts(){const {data}=useSuspenseQuery(publicMinistryOptions);const s=readInstitution(data.settings.find(x=>x.key==='institution')?.value);return <div className="header-contacts">{[{icon:MessageCircle,url:s.whatsapp,name:'WhatsApp oficial'},{icon:Instagram,url:s.instagram,name:'Instagram oficial'},{icon:Youtube,url:s.youtube,name:'YouTube oficial'},{icon:TikTokIcon,url:s.tiktok,name:'TikTok — Ministério Deus é Vida'},{icon:Facebook,url:s.facebook,name:'Facebook oficial'},{icon:Mail,url:s.email?`mailto:${s.email}`:'',name:'E-mail institucional'}].filter(x=>x.url).map(x=><a href={x.url} key={x.name} aria-label={x.name} title={x.name} target="_blank" rel="noreferrer"><x.icon size={15}/></a>)}{s.spotify ? <a className="header-spotify" href={s.spotify} aria-label="Ouça a playlist Gospel no Spotify" title="Ouça a playlist Gospel no Spotify" target="_blank" rel="noopener noreferrer"><SpotifyIcon/></a> : <span className="header-spotify" role="img" tabIndex={0} aria-label="Spotify — playlist Gospel aguardando link oficial" title="Spotify — playlist Gospel aguardando link oficial"><SpotifyIcon/></span>}<MapButton variant="ghost" size="icon" className="header-map-button"><MapPin size={15}/><span className="sr-only">Localização da igreja</span></MapButton></div>;}
export function SiteShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const hasMemberSession = useRouterState({ select: state => state.matches.some(match => match.routeId === '/_authenticated' && 'user' in match.context) });
  const memberActive = hydrated && hasMemberSession;
  const [open, setOpen] = useState(false);
  const {data}=useSuspenseQuery(publicMinistryOptions);
  const institution=readInstitution(data.settings.find(x=>x.key==='institution')?.value);
  return <ChurchMapProvider>
    <a href="#conteudo" className="sr-only focus:not-sr-only">Ir para o conteúdo</a>
    <div className="site-topline"><div className="container-site topline-inner"><HeaderContacts/><span>Uma família de fé, esperança e amor, onde você pode pertencer.</span><span className="topline-location"><MapButton variant="ghost" className="topline-location"><MapPin size={11} /> Guarulhos, SP</MapButton><Link to="/programacao" hash="reunioes" className="topline-extra"> · Quinta {institution.thursday} · Domingo {institution.sunday}</Link></span></div></div>
    <header className="site-header"><div className="container-site header-inner"><Brand /><DesktopNavigation/><div className="header-actions flex items-center gap-2"><InstallApp/><Button variant="ink" size="sm" asChild><Link to="/membro" aria-label={memberActive ? 'Minha conta' : 'Área de Membros - Cadastre-se'} title={memberActive ? 'Minha conta' : 'Área de Membros - Cadastre-se'}><UserRound /><span className="member-label">{memberActive ? 'Minha conta' : 'Área de Membros - Cadastre-se'}</span></Link></Button><Button variant="ghost" size="icon" className="mobile-menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="mobile-site-navigation">{open ? <X /> : <Menu />}</Button></div></div>{open && <MobileNavigation close={() => setOpen(false)}/>}</header>
    <ConnectionStatus/><main id="conteudo">{children}</main>
    <footer className="site-footer"><div className="container-site"><div className="footer-grid"><div className="footer-brand"><Brand /><p className="footer-copy">Compartilhando o amor de Deus e a vida que encontramos em Jesus. Você tem um lugar nesta família.</p><div className="social-icons"><a href={institution.instagram} aria-label="Instagram oficial" target="_blank" rel="noreferrer"><Instagram /></a><a href={institution.youtube} aria-label="YouTube oficial" target="_blank" rel="noreferrer"><Youtube /></a><a href={institution.whatsapp} aria-label="WhatsApp oficial" target="_blank" rel="noreferrer"><MessageCircle /></a><a href={institution.tiktok} aria-label="TikTok oficial" target="_blank" rel="noreferrer"><span className="text-xs">TikTok ↗</span></a></div></div><div className="footer-column"><h3>Igreja</h3><Link to="/nossa-historia">Nossa História</Link><Link to="/lideranca">Nossa Liderança</Link><Link to="/programacao">Cultos e eventos</Link><Link to="/ministerios">Nossos Departamentos</Link><Link to="/contato">Contato e localização</Link><Link to="/acoes-sociais">Ações Sociais</Link><Link to="/testemunhos">Testemunhos de Fé</Link><Link to="/apoie-nos">Apoie-nos — Nossa sede</Link></div><div className="footer-column"><h3>Sua caminhada</h3><Link to="/novo-convertido">Primeiros passos na fé</Link><Link to="/batismos">Batismos</Link><Link to="/devocionais">Devocionais</Link><Link to="/oracao">Pedidos de oração</Link></div><div className="footer-column"><h3>Vamos nos encontrar</h3><p className="footer-copy">{institution.address}</p><p className="footer-copy">Quinta-feira · {institution.thursday}<br />Domingo · {institution.sunday}</p><a href={institution.whatsapp} target="_blank" rel="noreferrer">{official.phone} <ArrowUpRight size={11} className="inline" /></a><Link to="/membro">Área de Membros - Cadastre-se</Link></div></div><div className="footer-bottom"><span>Copyright ©2026 MS Todos os direitos reservados | Desenvolvido por Muka Solutions</span><div className="footer-legal"><Link to="/privacidade">Privacidade</Link><Link to="/termos">Termos de uso</Link><Link to="/acessibilidade">Acessibilidade</Link><Link to="/administracao">Acesso pastoral</Link></div></div></div></footer>
  </ChurchMapProvider>;
}