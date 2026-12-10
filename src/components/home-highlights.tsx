import { useEffect, useRef, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight, Pause, Play, ArrowUpRight } from 'lucide-react';
import { Button } from './ui/button';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import photo from '@/assets/ministry-photo.asset.json';
import ceia from '@/assets/sermon-ceia.asset.json';
import {isPublicDestination} from '@/lib/public-paths';
import {useNavigate} from '@tanstack/react-router';
import santaCeiaArrecadacao from '@/assets/banner-santa-ceia-arrecadacao.jpg.asset.json';
import calendarioBiblico from '@/assets/banner-calendario-biblico-5787.jpg.asset.json';
import agenda from '@/assets/banner-agenda-novidades.png.asset.json';
import alimento from '@/assets/banner-alimento-compartilhe-amor.jpeg.asset.json';
import batismo from '@/assets/banner-batismo-2.jpeg.asset.json';
import santaCeiaAlimento from '@/assets/banner-santa-ceia-alimento.jpeg.asset.json';
import bencaos from '@/assets/banner-bencaos-abundancia.jpg.asset.json';
import doacaoPix from '@/assets/banner-doacao-pix-qr.jpg.asset.json';
import possoOrar from '@/assets/banner-posso-orar-voce.jpg.asset.json';
import roshHashana from '@/assets/rosh-hashana-5787.jpg.asset.json';
import isaqueDeserto from '@/assets/isaque-prosperou-deserto.jpeg.asset.json';
export function HomeHighlights(){
 const {data}=useSuspenseQuery(publicMinistryOptions);
 const principal=data.content.find(x=>x.kind==='campanha'&&x.image_url);
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 const [interacting,setInteracting]=useState(false);
 const [resetting,setResetting]=useState(false);
  const started=useRef(false);
 const slides=[
  {image:santaCeiaArrecadacao.url,title:'Domingo é Santa Ceia e Arrecadação de Alimentos — Deus ama quem dá com alegria, 2 Coríntios 9:7'},
  {image:calendarioBiblico.url,title:'Calendário Bíblico 2026–2027 · 5787 — Rosh Hashaná, O Ano da Espada e da Coroa'},
  {image:agenda.url,title:'Atenção! Temos novidades no ministério — confira nossa agenda e recados'},
  {image:alimento.url,title:'Campanha do Alimento — neste domingo, doe 1 quilo de alimento não perecível'},
  {image:batismo.url,title:'Batismo nas águas — uma nova vida em Cristo, 2 Coríntios 5:17'},
  {image:santaCeiaAlimento.url,title:'Culto especial de Santa Ceia do Senhor e Campanha do Alimento — abençoe o próximo'},
  {image:bencaos.url,title:'Que a abundância desça sobre mim — que as bênçãos se manifestem em todos os meus caminhos'},
  {image:doacaoPix.url,title:'Faça sua doação — QR Code e chave PIX oficiais da Igreja'},
  {image:possoOrar.url,title:'Posso orar por você? — Orai uns pelos outros, Tiago 5:16'},
  {image:roshHashana.url,title:'Rosh Hashaná 5787 — O Ano da Espada e da Coroa'},
  {image:isaqueDeserto.url,title:'Como Isaque prosperou no deserto — Eu vou prosperar. Isaque semeou na pior terra e no pior período e colheu cem vezes mais'},
 ];
 useEffect(()=>{
  if(paused||interacting||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const firstImage=document.querySelector<HTMLImageElement>('.campaign-art');
   const resource=firstImage?performance.getEntriesByName(firstImage.currentSrc||firstImage.src).at(-1):undefined;
   const elapsed=!started.current&&resource instanceof PerformanceResourceTiming?Math.max(0,performance.now()-resource.responseEnd):0;
   started.current=true;
   let interval:number|undefined;
   const advance=()=>setIndex(i=>Math.min(i+1,slides.length));
   const initial=window.setTimeout(()=>{advance();interval=window.setInterval(advance,3000);},Math.max(0,3000-elapsed));
   return()=>{window.clearTimeout(initial);window.clearInterval(interval);};
 },[paused,interacting,slides.length]);
 useEffect(()=>{
  if(!resetting)return;
  let next=0;
  const frame=requestAnimationFrame(()=>{next=requestAnimationFrame(()=>setResetting(false));});
  return()=>{cancelAnimationFrame(frame);cancelAnimationFrame(next);};
 },[resetting]);
 const visibleIndex=index%slides.length;
 const slide=slides[visibleIndex];
 if(!slide)return null;
  return <section className="campaign-front" aria-label="Banner principal" aria-roledescription="carrossel" onMouseEnter={()=>setInteracting(true)} onMouseLeave={()=>setInteracting(false)} onFocusCapture={()=>setInteracting(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setInteracting(false);}}><div className="container-site campaign-layout"><div className="campaign-intro"><div className="eyebrow">SEJA BEM-VINDO</div><h1>{principal?.title??'Minha família nas mãos de Deus'}</h1><p>{principal?.description??'Uma família de fé, esperança e amor, reunida na presença de Deus.'}</p><div className="flex flex-wrap gap-3"><Button asChild variant="ink" size="lg"><Link to="/programacao">Agenda e Eventos<ArrowUpRight/></Link></Button><Button asChild variant="outline" size="lg"><Link to="/igreja">Conheça a Igreja</Link></Button></div></div><div className="campaign-slide" role="group" aria-roledescription="slide" aria-label={`${visibleIndex+1} de ${slides.length}`}><div className="campaign-track" data-resetting={resetting} onTransitionEnd={e=>{if(e.target===e.currentTarget&&e.propertyName==='transform'&&index===slides.length){setResetting(true);setIndex(0);}}} style={{transform:`translateX(-${index*100}%)`}}>{slides.map((s,i)=><img key={i} className="campaign-art" src={s.image} alt={i===visibleIndex?s.title:''} aria-hidden={i!==visibleIndex} draggable={false} fetchPriority={i<2?'high':undefined} loading="eager" style={i===0&&index>=slides.length-1?{transform:`translateX(${slides.length*100}%)`}:undefined}/>)}</div></div><div className="campaign-controls"><Button size="icon" variant="outline" aria-label="Imagem anterior do banner" title="Imagem anterior" onClick={()=>{setPaused(true);setIndex(i=>(i%slides.length-1+slides.length)%slides.length);}}><ChevronLeft/></Button><span className="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">{visibleIndex+1} / {slides.length}</span><Button size="icon" variant="outline" aria-label="Próxima imagem do banner" title="Próxima imagem" onClick={()=>{setPaused(true);setIndex(i=>(i+1)%slides.length);}}><ChevronRight/></Button><Button size="icon" variant="outline" aria-label={paused?'Retomar movimento do banner':'Pausar movimento do banner'} title={paused?'Retomar movimento':'Pausar movimento'} onClick={()=>setPaused(p=>!p)}>{paused?<Play/>:<Pause/>}</Button></div></div></section>;
}
export function ArchivedHighlights(){
 const {data}=useSuspenseQuery(publicMinistryOptions);const navigate=useNavigate();const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[interacting,setInteracting]=useState(false),[now,setNow]=useState<string|null>(null);
 useEffect(()=>setNow(new Date().toISOString()),[]);
 const published=data.content.filter(x=>x.kind==='banner'&&x.image_url&&(!x.publish_at||Boolean(now&&x.publish_at<=now))&&(!x.end_at||Boolean(now&&x.end_at>now)));
 const slides=published.length?published.map(x=>({id:x.id,title:x.title,description:x.description,image:x.image_url,url:x.url})):[{id:'welcome',title:'Seja bem-vindo',description:'Uma família de fé, esperança e amor, comprometida em compartilhar a Palavra de Deus.',image:photo.url,url:'/igreja'},{id:'ceia',title:'Santa Ceia',description:'Todo segundo domingo do mês. Traga sua doação para a Campanha do Alimento.',image:ceia.url,url:'/programacao'}];
 useEffect(()=>{if(paused||interacting||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const id=window.setInterval(()=>setIndex(i=>(i+1)%slides.length),8000);return()=>window.clearInterval(id);},[paused,interacting,slides.length]);
 const slide=slides[index%slides.length];if(!slide)return null;
 return <section className="hero highlights-hero" aria-roledescription="carrossel" aria-label="Destaques do Ministério" onMouseEnter={()=>setInteracting(true)} onMouseLeave={()=>setInteracting(false)} onFocusCapture={()=>setInteracting(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setInteracting(false);}}><img className="hero-photo" src={slide.image} alt={slide.title} width={1280} height={732} fetchPriority="high"/><div className="container-site hero-content"><div className="eyebrow">FÉ, ESPERANÇA E AMOR</div><h1>{slide.title}</h1><p>{slide.description}</p><div className="hero-actions">{slide.url.startsWith('https://')?<Button variant="hero" size="lg" asChild><a href={slide.url} target="_blank" rel="noreferrer">Saiba mais<ArrowUpRight/></a></Button>:isPublicDestination(slide.url)?<Button variant="hero" size="lg" onClick={()=>navigate({href:slide.url})}>Saiba mais<ArrowUpRight/></Button>:<Button variant="hero" size="lg" asChild><Link to="/igreja">Conheça a Igreja<ArrowUpRight/></Link></Button>}<Button variant="heroOutline" size="lg" asChild><Link to="/programacao">Agenda e Eventos</Link></Button></div></div><div className="highlight-controls container-site"><div className="flex items-center gap-2"><Button size="icon" variant="heroOutline" aria-label="Destaque anterior" onClick={()=>{setPaused(true);setIndex(i=>(i-1+slides.length)%slides.length);}}><ChevronLeft/></Button><span className="text-sm text-on-ink" aria-live="polite">{index%slides.length+1} / {slides.length}</span><Button size="icon" variant="heroOutline" aria-label="Próximo destaque" onClick={()=>{setPaused(true);setIndex(i=>(i+1)%slides.length);}}><ChevronRight/></Button></div><Button size="icon" variant="heroOutline" aria-label={paused?'Retomar destaques':'Pausar destaques'} onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</Button></div></section>;
}