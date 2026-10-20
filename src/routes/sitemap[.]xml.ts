import {createFileRoute} from '@tanstack/react-router';
import {publicPaths} from '@/lib/public-paths';
import {departments} from '@/lib/departments';
export const Route=createFileRoute('/sitemap.xml')({server:{handlers:{GET:({request})=>{
 const origin=new URL(request.url).origin;const paths=[...publicPaths,...departments.map(d=>`/departamentos/${d.slug}`)];const escape=(v:string)=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<url><loc>${escape(origin+p)}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'}});
}}}});