import type { MetadataRoute } from 'next';
import { catalog } from '@/lib/catalog';
export default function sitemap():MetadataRoute.Sitemap{const base='https://hdfilms.example';return [{url:base,priority:1},{url:`${base}/movies`,priority:.9},{url:`${base}/series`,priority:.9},...catalog.map(x=>({url:`${base}/${x.type}/${x.slug}`,priority:.8,lastModified:new Date()}))]}