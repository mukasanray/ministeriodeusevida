import { useRef, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Search, ArrowUpRight, BookOpen } from 'lucide-react';
import { Button } from './ui/button';
import { searchBooks } from '@/lib/discovery.functions';

export function Discovery(){
 const [query,setQuery]=useState(''),[busy,setBusy]=useState(false),[searched,setSearched]=useState(false),[error,setError]=useState('');
 const [books,setBooks]=useState<Awaited<ReturnType<typeof searchBooks>>['items']>([]);
 const [activeCategory,setActiveCategory]=useState('');
 const requestId=useRef(0);
 const findBooks=useServerFn(searchBooks);
 async function search(e?:FormEvent,q=query){
  e?.preventDefault();const id=++requestId.current;setBusy(true);setError('');setSearched(true);
  try{const r=await findBooks({data:{query:q}});if(id!==requestId.current)return;setBooks(r.items);setError(r.error);}
  catch{if(id===requestId.current)setError('Não foi possível pesquisar. Confira sua conexão.');}
  finally{if(id===requestId.current)setBusy(false);}
 }
 const external=`https://books.google.com/books?q=${encodeURIComponent(query||'estudos bíblicos')}`;

 return <section><div className="discovery-heading"><BookOpen className="text-gold-deep"/><div><h2 className="section-title">Leituras para a sua caminhada cristã</h2><p className="section-copy">Bíblia, estudos, personagens, devocionais e planos de leitura.</p></div></div><form className="search-row" onSubmit={e=>void search(e)}><label className="sr-only" htmlFor="discovery-books">O que você deseja encontrar?</label><input id="discovery-books" className="field-input" value={query} onChange={e=>setQuery(e.target.value)} type="search" minLength={2} maxLength={160} required placeholder="O que você deseja encontrar?"/><Button type="submit" size="lg" disabled={busy}><Search/>{busy?'Pesquisando...':'Pesquisar'}</Button></form><div className="flex gap-2 flex-wrap mt-4">{['Bíblia','Israel','Evangelhos','Devocionais'].map(x=><Button variant={activeCategory===x?'default':'outline'} size="sm" key={x} onClick={()=>{setActiveCategory(x);setQuery(x);void search(undefined,x);}}>{x}</Button>)}</div>{error&&<p role="alert" className="form-status error">{error}</p>}{books.length>0&&<div className="content-list">{books.map(b=><article key={b.id} className="content-card"><div className="eyebrow">GOOGLE BOOKS</div><h2>{b.title}</h2><p><strong>{b.authors}</strong></p><p>{b.description||'Descrição não disponível.'}</p><p>{b.full?'Leitura disponível segundo o catálogo.':b.preview?'Prévia ou consulta; a obra completa pode exigir aquisição.':'Consulta bibliográfica; confira as condições na fonte.'}</p><div className="flex flex-wrap gap-2">{(b.reader||b.preview||b.url).startsWith('https://')&&<Button variant="outline" asChild><a href={b.reader||b.preview||b.url} target="_blank" rel="noreferrer">{b.full?'Ler na fonte':'Consultar prévia'}<ArrowUpRight/></a></Button>}</div></article>)}</div>}{searched&&!busy&&!error&&books.length===0&&<p className="empty-state">Nenhum resultado encontrado. Tente outro título ou tema.</p>}<Button variant="outline" asChild className="mt-6"><a href={external} target="_blank" rel="noreferrer">Consultar Google Books<ArrowUpRight/></a></Button></section>;
}
