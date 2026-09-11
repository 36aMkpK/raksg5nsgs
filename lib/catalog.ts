export type CatalogItem = { slug:string; title:string; originalTitle?:string; year:number; rating:number; type:'movie'|'series'; genres:string[]; country:string; age:string; description:string };

export const catalog: CatalogItem[] = [
 {slug:'interstellar-2014',title:'Interstellar',originalTitle:'Interstellar',year:2014,rating:8.7,type:'movie',genres:['Գիտաֆանտաստիկ','Դրամա','Արկածային'],country:'ԱՄՆ',age:'12+',description:'Տիեզերական ճանապարհորդություն, ժամանակի և մարդկային գոյատևման մասին գիտաֆանտաստիկ դրամա։'},
 {slug:'the-dark-knight-2008',title:'The Dark Knight',originalTitle:'The Dark Knight',year:2008,rating:9.0,type:'movie',genres:['Քրեական','Դրամա','Էքշն'],country:'ԱՄՆ',age:'16+',description:'Գոթեմի հերոսը պայքարում է քաոս սերմանող վտանգավոր հակառակորդի դեմ։'},
 {slug:'breaking-bad',title:'Breaking Bad',originalTitle:'Breaking Bad',year:2008,rating:9.5,type:'series',genres:['Քրեական','Դրամա','Թրիլլեր'],country:'ԱՄՆ',age:'16+',description:'Քիմիայի ուսուցիչը մտնում է թմրանյութերի վտանգավոր աշխարհ և աստիճանաբար փոխվում։'},
 {slug:'dune-part-two-2024',title:'Dune: Part Two',originalTitle:'Dune: Part Two',year:2024,rating:8.5,type:'movie',genres:['Գիտաֆանտաստիկ','Արկածային','Դրամա'],country:'ԱՄՆ',age:'12+',description:'Փոլ Ատրեյդեսը միանում է Չանիին և ֆրեմեններին՝ ճանապարհին դեպի իր ճակատագիրը։'},
 {slug:'oppenheimer-2023',title:'Oppenheimer',originalTitle:'Oppenheimer',year:2023,rating:8.6,type:'movie',genres:['Կենսագրական','Դրամա','Պատմական'],country:'ԱՄՆ',age:'16+',description:'Ռոբերտ Օպենհայմերի կյանքի և Մանհեթենի նախագծի պատմությունը։'},
 {slug:'dark',title:'Dark',originalTitle:'Dark',year:2017,rating:8.7,type:'series',genres:['Դրամա','Միստիկա','Գիտաֆանտաստիկ'],country:'Գերմանիա',age:'16+',description:'Փոքր քաղաքում անհետացող երեխայի պատմությունը բացում է ժամանակի և ընտանիքների կապերի մութ գաղտնիքը։'}
];

export function getItem(slug:string){return catalog.find(item=>item.slug===slug)}