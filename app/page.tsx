import Link from 'next/link';
import { catalog } from '@/lib/catalog';

export default function HomePage(){
 const featured=catalog[0];
 return <>
  <header className="header"><div className="container nav"><Link className="logo" href="/">HD<span>Films</span></Link><nav className="links"><Link href="/movies">Ֆիլմեր</Link><Link href="/series">Սերիալներ</Link><Link href="/genres">Ժանրեր</Link><Link href="/countries">Երկրներ</Link><Link href="/years">Տարիներ</Link></nav><input className="search" aria-label="Որոնել" placeholder="Որոնել..." /></div></header>
  <main>
   <section className="hero"><div className="container hero-content"><div className="eyebrow">HDFilms Original Selection</div><h1>{featured.title}</h1><div className="meta"><span>{featured.year}</span><span>★ {featured.rating}</span><span>{featured.age}</span><span>{featured.country}</span>{featured.genres.map(g=><span className="tag" key={g}>{g}</span>)}</div><p>{featured.description}</p><div className="actions"><Link className="btn btn-primary" href={`/movie/${featured.slug}`}>Դիտել</Link><Link className="btn btn-secondary" href={`/movie/${featured.slug}`}>Մանրամասներ</Link></div></div></section>
   <section className="section"><div className="container"><div className="section-head"><h2>Թրենդային</h2><Link href="/movies">Բոլորը →</Link></div><div className="grid">{catalog.map(item=><Link className="card" href={`/${item.type}/${item.slug}`} key={item.slug}><div className="poster"><span className="poster-label">★ {item.rating}</span></div><h3>{item.title}</h3><p>{item.year} · {item.type==='movie'?'Ֆիլմ':'Սերիալ'}</p></Link>)}</div></div></section>
   <section className="section"><div className="container"><div className="section-head"><h2>Բարձր վարկանիշով</h2></div><div className="grid">{[...catalog].sort((a,b)=>b.rating-a.rating).map(item=><Link className="card" href={`/${item.type}/${item.slug}`} key={item.slug}><div className="poster"><span className="poster-label">★ {item.rating}</span></div><h3>{item.title}</h3><p>{item.genres.slice(0,2).join(' · ')}</p></Link>)}</div></div></section>
  </main><footer className="footer"><div className="container">© {new Date().getFullYear()} HDFilms · Ֆիլմեր և սերիալներ</div></footer>
 </>;
}