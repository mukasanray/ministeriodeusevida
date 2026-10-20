import { useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { ChevronDown } from 'lucide-react';
import { navigation, type NavigationItem } from '@/lib/ministry';
import { Button } from './ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal } from './ui/dropdown-menu';

function containsPath(item: NavigationItem, path: string): boolean {
  return item.href === path || Boolean(item.items?.some(child => containsPath(child, path)));
}

function DesktopItems({ items, path }: { items: NavigationItem[]; path: string }) {
  return items.map(item => item.items ? <DropdownMenuSub key={item.label}>
    <DropdownMenuSubTrigger className={containsPath(item, path) ? 'text-gold-deep' : ''}>{item.label}</DropdownMenuSubTrigger>
    <DropdownMenuPortal><DropdownMenuSubContent><DesktopItems items={item.items} path={path}/></DropdownMenuSubContent></DropdownMenuPortal>
  </DropdownMenuSub> : item.href ? <DropdownMenuItem asChild key={item.label}><Link to={item.href} aria-current={path === item.href ? 'page' : undefined} className={path === item.href ? 'text-gold-deep' : ''}>{item.label}</Link></DropdownMenuItem> : null);
}

export function DesktopNavigation() {
  const path = useLocation().pathname;
  return <nav className="desktop-nav" aria-label="Menu principal">{navigation.map(item => item.items ?
    <DropdownMenu key={item.label} modal={false}><DropdownMenuTrigger asChild><Button variant="ghost" className={`nav-link ${containsPath(item,path) ? 'active' : ''}`}>{item.label}<ChevronDown size={11}/></Button></DropdownMenuTrigger><DropdownMenuContent align="start" className="w-64"><DesktopItems items={item.items} path={path}/></DropdownMenuContent></DropdownMenu>
    : item.href ? <Link key={item.label} to={item.href} className={`nav-link ${path === item.href ? 'active' : ''}`} aria-current={path === item.href ? 'page' : undefined}>{item.label}</Link> : null)}</nav>;
}

function MobileItem({ item, path, close, id }: { item: NavigationItem; path: string; close: () => void; id: string }) {
  const [open, setOpen] = useState(() => containsPath(item,path));
  if (!item.items) return item.href ? <Link to={item.href} onClick={close} aria-current={path === item.href ? 'page' : undefined}>{item.label}</Link> : null;
  return <div className="mobile-nav-group"><Button variant="ghost" className={`mobile-group-toggle ${containsPath(item,path) ? 'active' : ''}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>{item.label}<ChevronDown className={open ? 'rotate-180' : ''}/></Button><div id={id} hidden={!open} className="mobile-submenu">{item.items.map((child,i) => <MobileItem key={child.label} item={child} path={path} close={close} id={`${id}-${i}`}/>)}</div></div>;
}

export function MobileNavigation({ close }: { close: () => void }) {
  const path = useLocation().pathname;
  return <nav id="mobile-site-navigation" className="mobile-nav" aria-label="Menu para celular" onKeyDown={e => {if(e.key === 'Escape'){close();document.querySelector<HTMLButtonElement>('.mobile-menu-toggle')?.focus();}}}>{navigation.map((item,i) => <MobileItem key={`${path}-${item.label}`} item={item} path={path} close={close} id={`mobile-group-${i}`}/>)}</nav>;
}