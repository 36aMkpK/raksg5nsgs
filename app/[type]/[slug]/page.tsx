import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { catalog, getItem } from '@/lib/catalog';

type Props={params:Promise<{type:string;slug:string}>};

export async function generateStaticParams(){return catalog.map(item=>({type:item.type,slug:item.slug}))}

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params; const item=getItem(slug); if(!item) return {title:'Չգտնվեց'};
 const keywords=[item.title,item.originalTitle,item.type==='movie'?'ֆիլմ':'սերիալ',String(item.year),item.country,...item.genres].filter(Boolean) as string[];
 return {title:`${item.title} (${item.year})`,description:item.description,keywords:[...new Set(keywords)].slice(0,20),alternates:{canonical:`/${item.type}/${item.slug}`},openGraph:{title:item.title,description:item.description,type:'video.movie'}};
}

export default async function DetailPage({params}:Props){
 const {type,slug}=await params; const item=getItem(slug); if(!item||item.type!==type) notFound();
 const related=catalog.filter(x=>x.slug!==item.slug&&x.genres.some(g=>item.genres.includes(g))).slice(0,4);
 return <><header className="header"><div className="container nav"><Link className="logo" href="/">HD<span>Films</span></Link><nav className="links"><Link href="/movies">Ֆիլմեր</Link><Link href="/series">Սերիալներ</Link><Link href="/genres">Ժանրեր</Link></nav></div></header><main><section className="hero"><div className="container hero-content"><div className="eyebrow">{type==='movie'?'Ֆիլմ':'Սերիալ'}</div><h1>{item.title}</h1><div className="meta"><span>{item.year}</span><span>★ {item.rating}</span><span>{item.age}</span><span>{item.country}</span>{item.genres.map(g=><span className="tag" key={g}>{g}</span>)}</div><p>{item.description}</p><div className="actions"><button className="btn btn-primary">▶ Դիտել</button><Link className="btn btn-secondary" href="/">Գլխավոր էջ</Link></div></div></section><section className="section"><div className="container"><h2>Տեղեկություն</h2><p style={{color:'var(--muted)',lineHeight:1.8}}>{item.title} — {item.year} թվականի {item.type==='movie'?'ֆիլմ':'սերիալ'}։ Ժանրեր՝ {item.genres.join(', ')}։ Երկիր՝ {item.country}։ Վարկանիշ՝ {item.rating}/10։</p></div></section>{related.length>0&&<section className="section"><div className="container"><h2>Նմանատիպ</h2><div className="grid">{related.map(x=><Link className="card" href={`/${x.type}/${x.slug}`} key={x.slug}><div className="poster"><span className="poster-label">★ {x.rating}</span></div><h3>{x.title}</h3><p>{x.year}</p></Link>)}</div></div></section>}</main></>;
}