(()=>{'use strict';
const menu=document.querySelector('[data-menu-toggle]'),nav=document.querySelector('[data-navigation]');
if(menu&&nav){const close=()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Բացել նավիգացիան');nav.classList.remove('is-open')};menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.setAttribute('aria-label',open?'Բացել նավիգացիան':'Փակել նավիգացիան');nav.classList.toggle('is-open',!open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))close()})}
const path=location.pathname.replace(/\/index\.html$/i,'').replace(/\/+$/,'')||'/';document.querySelectorAll('[data-navigation] a[href]').forEach(a=>{try{const target=new URL(a.href,location.origin).pathname.replace(/\/index\.html$/i,'').replace(/\/+$/,'')||'/';if(target===path){a.classList.add('active');a.setAttribute('aria-current','page')}}catch{}});document.querySelectorAll('[data-current-year]').forEach(n=>n.textContent=String(new Date().getFullYear()));
const form=document.querySelector('[data-proxy-generator]');if(!form)return;const source=form.querySelector('[data-source-url]'),output=form.querySelector('[data-output-url]'),result=form.querySelector('[data-result]'),status=form.querySelector('[data-status]'),paste=form.querySelector('[data-paste]'),clear=form.querySelector('[data-clear]'),copy=form.querySelector('[data-copy]'),open=form.querySelector('[data-open]');
const message=(text,type='')=>{status.textContent=text;status.classList.toggle('is-success',type==='success');status.classList.toggle('is-error',type==='error')};
form.addEventListener('submit',e=>{e.preventDefault();const value=source.value.trim();result.classList.add('is-visible');output.value='';open.hidden=true;open.removeAttribute('href');if(!value){source.focus();message('Սկզբում տեղադրիր սկզբնական հղումը։','error');return}let parsed;try{parsed=new URL(value);if(!['http:','https:'].includes(parsed.protocol))throw new Error('Օգտագործիր միայն http:// կամ https:// հղումներ։');if(parsed.username||parsed.password)throw new Error('Հղման մեջ մուտքանուն կամ գաղտնաբառ մի ներառիր։');if(!parsed.hostname||parsed.hostname.includes(' '))throw new Error('Ստուգիր հղումը և կրկին փորձիր։')}catch(err){source.focus();message(err instanceof TypeError?'Հղման ձևաչափը սխալ է։ Տեղադրիր ամբողջական URL։':err.message,'error');return}const proxy=new URL('/api/proxy',location.origin);proxy.searchParams.set('url',parsed.toString());output.value=proxy.toString();open.href=output.value;open.hidden=false;message('Պատրաստ է։ Հղումը ստեղծվել է հին URL ձևաչափով։','success');result.scrollIntoView({behavior:'smooth',block:'nearest'})});
if(paste)paste.addEventListener('click',async()=>{try{if(!navigator.clipboard||typeof navigator.clipboard.readText!=='function')throw Error();const text=await navigator.clipboard.readText();if(!text.trim()){message('Clipboard-ը դատարկ է։ Նախ պատճենիր հղումը։','error');return}source.value=text.trim();source.focus();message('Հղումը տեղադրված է։ Այժմ սեղմիր «Ստեղծել proxy հղում»։','success')}catch{source.focus();message('Clipboard-ի հասանելիությունը սահմանափակված է։ Դաշտում սեղմիր Ctrl + V։','error')}});
if(clear)clear.addEventListener('click',()=>{source.value='';output.value='';result.classList.remove('is-visible');open.hidden=true;open.removeAttribute('href');message('');source.focus()});
if(copy)copy.addEventListener('click',async()=>{if(!output.value){message('Նախ ստեղծիր հղումը։','error');return}try{if(!navigator.clipboard||typeof navigator.clipboard.writeText!=='function')throw Error();await navigator.clipboard.writeText(output.value);message('Հղումը պատճենված է clipboard-ում։','success')}catch{output.focus();output.select();const ok=document.execCommand('copy');message(ok?'Հղումը պատճենված է clipboard-ում։':'Ընտրիր հղումը և պատճենիր Ctrl + C-ով։',ok?'success':'error')}});
})();
(function () {
  function injectLiveInternet() {
    if (document.getElementById("licnt63FD")) return;
    var target = document.querySelector(".footer-bottom") || document.querySelector("footer .container") || document.querySelector("footer");
    if (!target) {
      var f = document.createElement("footer");
      f.className = "site-footer";
      f.innerHTML = '<div class="container"><div class="footer-bottom"></div></div>';
      document.body.appendChild(f);
      target = f.querySelector(".footer-bottom");
    }
    var a = document.createElement("a");
    a.setAttribute("href", "https://www.liveinternet.ru/click");
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    var img = document.createElement("img");
    img.setAttribute("id", "licnt63FD");
    img.width = 88;
    img.height = 15;
    img.style.border = "0";
    img.title = "LiveInternet: показано число посетителей за сегодня";
    img.alt = "";
    img.src = "https://counter.yadro.ru/hit?t23.6;r" + escape(document.referrer) +
      ((typeof screen === "undefined") ? "" : ";s" + screen.width + "*" + screen.height + "*" + (screen.colorDepth ? screen.colorDepth : screen.pixelDepth)) +
      ";u" + escape(document.URL) + ";h" + escape(document.title.substring(0, 150)) + ";" + Math.random();
    a.appendChild(img);
    target.appendChild(a);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectLiveInternet, { once: true });
  } else {
    injectLiveInternet();
  }
})();
