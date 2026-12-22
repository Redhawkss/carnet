/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const eur=v=>Math.round(+v||0).toLocaleString("fr-FR")+" €";
const num=v=>{const n=parseFloat(String(v??"").replace(",","."));return isFinite(n)?n:0};
const str=(v,n=600)=>String(v??"").slice(0,n);
const nid=()=>(globalThis.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,"").slice(0,16);
const pd=s=>{const[y,m,d]=String(s||"").split("-").map(Number);return y?new Date(y,m-1,d):null};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const today=()=>iso(new Date());
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const nightsOf=c=>{const a=pd(c?.dep),b=pd(c?.ret);return a&&b?Math.max(0,Math.round((b-a)/864e5)):0};
const DOW=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."],MON=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const dShort=s=>{const d=pd(s);return d?`${DOW[d.getDay()]} ${d.getDate()}`:""};
const dLong=s=>{const d=pd(s);return d?`${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`:""};
const dDay=s=>{const d=pd(s);return d?`${d.getDate()} ${MON[d.getMonth()]}${d.getFullYear()!==new Date().getFullYear()?" "+d.getFullYear():""}`:""};
const cLabel=c=>c?`${dShort(c.dep)} → ${dShort(c.ret)} ${MON[pd(c.ret).getMonth()]}`:"";
const daysTo=s=>{const d=pd(s);return d?Math.round((d-pd(today()))/864e5):null};
const P={
 plus:'<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 spark:'<path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z" fill="currentColor"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>',
 x:'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 gear:'<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 voyage:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 5.5l1.5 6.5-1.5 6.5-1.5-6.5z" fill="currentColor"/>',
 rever:'<path d="M4 18c3-6 6-9 8-9s5 3 8 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="17" cy="6" r="2" fill="currentColor"/>',
 choisir:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 preparer:'<path d="M5 12l4 4 10-10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
 explorer:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 12h17M12 3.5c3 2.6 3 14.4 0 17M12 3.5c-3 2.6-3 14.4 0 17" fill="none" stroke="currentColor" stroke-width="1.3"/>',
 partir:'<path d="M3 15l18-7-4 10-5-3-3 4v-5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const toast=(t,ms=2600,undo)=>{document.querySelectorAll(".toast").forEach(x=>x.remove());const e=document.createElement("div");e.className="toast";e.setAttribute("role","status");e.textContent=t;
 if(undo){const b=document.createElement("button");b.type="button";b.textContent="Annuler";b.onclick=()=>{e.remove();undo()};e.append(b);ms=Math.max(ms,6000)}document.body.append(e);setTimeout(()=>e.remove(),ms)};

/* ---------- engraved landscapes ---------- */
const KINDS={ile:"Île",cote:"Côte",montagne:"Montagne",ville:"Ville",desert:"Désert, dunes",volcan:"Volcan",campagne:"Campagne",lac:"Lac",nord:"Grand Nord",foret:"Forêt",savane:"Savane"};
let artN=0;
function art(kind,seed){
 let h=0;for(const ch of String(seed||"x"))h=(h*31+ch.charCodeAt(0))>>>0;
 const r=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296};
 const id="g"+(artN++),W=400,H=150,hz=92+r()*12,sx=60+r()*280,sy=30+r()*28;
 let land="",sea=`<rect x="0" y="${hz}" width="${W}" height="${H-hz}" fill="var(--water)" opacity=".22"/>`;
 for(let i=0;i<5;i++){const y=hz+8+i*9+r()*3;sea+=`<path d="M${r()*120} ${y.toFixed(1)}h${(60+r()*140).toFixed(0)}" stroke="var(--water)" stroke-opacity=".45" stroke-width=".8"/>`}
 const ridge=(base,amp,n,fill,op)=>{let d=`M0 ${H}L0 ${base}`;for(let i=1;i<=n;i++){const x=i*W/n;d+=` Q${(x-W/n/2).toFixed(0)} ${(base-amp*(.4+r())).toFixed(0)} ${x.toFixed(0)} ${(base-amp*r()*.6).toFixed(0)}`}return `<path d="${d}L${W} ${H}Z" fill="${fill}" opacity="${op}"/>`};
 kind=KINDS[kind]?kind:"cote";
 if(kind==="ile"){const x=40+r()*220,w=110+r()*90;land=`<path d="M${x} ${hz}C${x+w*.2} ${hz-34-r()*20} ${x+w*.55} ${hz-46-r()*14} ${x+w*.7} ${hz-20} S${x+w*.95} ${hz-8} ${x+w} ${hz}Z" fill="var(--olive)" opacity=".75"/><path d="M${x+w+30} ${hz}c10-10 22-12 34 0z" fill="var(--olive)" opacity=".5"/>`}
 else if(kind==="cote"){const w=150+r()*90;land=`<path d="M0 ${H}L0 ${hz-50-r()*20}C${w*.3} ${hz-58} ${w*.6} ${hz-40} ${w} ${hz}L${w+20} ${H}Z" fill="var(--bronze)" opacity=".55"/><path d="M0 ${H}L0 ${hz-24}C${w*.4} ${hz-30} ${w*.7} ${hz-10} ${w*.9} ${hz+6}L${w} ${H}Z" fill="var(--olive)" opacity=".55"/>`;sea=sea.replace('x="0"',`x="0"`)}
 if((kind==="cote"||kind==="ile")&&r()<.7){const bx=200+r()*170,by=hz+10+r()*16;land+=`<path d="M${bx.toFixed(0)} ${by.toFixed(0)}h16l-3 4h-10z" fill="var(--ink)" opacity=".35"/><path d="M${(bx+8).toFixed(0)} ${(by-1).toFixed(0)}v-14l8 12z" fill="var(--ink)" opacity=".28"/>`}
 if(kind==="cote"&&r()<.6){let x=10+r()*60;for(let i=0;i<2+r()*3;i++){const h=18+r()*16;land+=`<path d="M${x.toFixed(0)} ${(hz-28).toFixed(0)}q4 -${h.toFixed(0)} 8 0z" fill="var(--olive)" opacity=".8"/>`;x+=9+r()*8}}
 else if(kind==="montagne"){land=ridge(hz-30,60,4,"var(--stone)",".6")+ridge(hz-5,44,5,"var(--olive)",".55")+ridge(hz+18,26,6,"var(--sea)",".35");sea=""}
 else if(kind==="ville"){land=ridge(hz,22,3,"var(--olive)",".35");let x=20+r()*40;while(x<W-30){const w=14+r()*26,ht=14+r()*36;land+=r()<.22?`<path d="M${x.toFixed(0)} ${hz}v-${(ht*.6).toFixed(0)}a${(w/2).toFixed(0)} ${(w/2).toFixed(0)} 0 0 1 ${w.toFixed(0)} 0v${(ht*.6).toFixed(0)}z" fill="var(--bronze)" opacity=".55"/>`:`<rect x="${x.toFixed(0)}" y="${(hz-ht).toFixed(0)}" width="${w.toFixed(0)}" height="${ht.toFixed(0)}" fill="var(--stone)" opacity=".75"/>`;x+=w+2+r()*6}}
 else if(kind==="desert"){land=ridge(hz-8,26,3,"var(--sand)",".9")+ridge(hz+16,22,4,"var(--bronze)",".45")+ridge(hz+34,14,3,"var(--sand)",".8");sea=""}
 else if(kind==="volcan"){const x=120+r()*160;land=`<path d="M${x-120} ${hz}L${x-14} ${hz-62}h28L${x+120} ${hz}Z" fill="var(--stone)" opacity=".8"/><path d="M${x-14} ${hz-62}h28l-6 10h-16z" fill="var(--bronze)" opacity=".6"/><path d="M${x-8} ${hz-70}c-6-10 4-14 0-24" stroke="var(--stone)" stroke-width="1.2" fill="none" opacity=".7"/>`}
 else if(kind==="campagne"){land=ridge(hz-6,30,3,"var(--olive)",".4")+ridge(hz+14,18,4,"var(--sand)",".75")+ridge(hz+32,12,3,"var(--olive)",".55");let x=30+r()*60;for(let i=0;i<4+r()*4;i++){const t=16+r()*18;land+=`<path d="M${x.toFixed(0)} ${(hz+8).toFixed(0)}q-5 -${(t*.6).toFixed(0)} 0 -${t.toFixed(0)}q5 ${(t*.4).toFixed(0)} 0 ${t.toFixed(0)}z" fill="var(--olive)" opacity=".85"/>`;x+=16+r()*50}for(let i=0;i<5;i++)land+=`<path d="M${40+i*70} ${H}l${20-i*6} -${(H-hz-20).toFixed(0)}" stroke="var(--bronze)" stroke-opacity=".35" stroke-width="1"/>`;sea=""}
 else if(kind==="lac"){land=ridge(hz,64,3,"var(--stone)",".55")+ridge(hz,30,5,"var(--olive)",".5")+`<rect x="0" y="${hz}" width="${W}" height="${H-hz}" fill="var(--card)"/><rect x="0" y="${hz}" width="${W}" height="${H-hz}" fill="var(--water)" opacity=".3"/><path d="M${(120+r()*140).toFixed(0)} ${(hz+22).toFixed(0)}h26l-4 5h-18z" fill="var(--ink)" opacity=".35"/>`+sea.replace(/<rect[^>]*>/,"");sea=""}
 else if(kind==="nord"){const f=60+r()*60;land=`<path d="M0 ${f*.35}C90 ${f*.1} 170 ${f*.7} 260 ${f*.3} S370 ${f*.4} 400 ${f*.15}" fill="none" stroke="var(--water)" stroke-width="9" opacity=".22"/><path d="M0 ${f*.6}C110 ${f*.35} 190 ${f*.9} 290 ${f*.5} S380 ${f*.6} 400 ${f*.45}" fill="none" stroke="var(--olive)" stroke-width="6" opacity=".25"/><path d="M0 ${hz}L0 ${hz-46}L46 ${hz-70}L88 ${hz-38}L132 ${hz}Z" fill="var(--sea)" opacity=".5"/><path d="M${W} ${hz}V${hz-52}L${W-60} ${hz-80}L${W-112} ${hz-34}L${W-160} ${hz}Z" fill="var(--sea)" opacity=".38"/><path d="M46 ${hz-70}l-11 6 8 3 5 5 10 -4z" fill="var(--card)" opacity=".85"/><path d="M${W-60} ${hz-80}l-12 8 9 2 6 6 10 -6z" fill="var(--card)" opacity=".85"/>`}
 else if(kind==="foret"){land=ridge(hz-14,34,4,"var(--olive)",".35");for(const[y,o,k]of[[hz+4,".5",9],[hz+30,".75",7]]){let x=-6;while(x<W){const t=(k===9?26:40)*(.7+r()*.6),w=t*.52;land+=`<path d="M${x.toFixed(0)} ${(y+22).toFixed(0)}l${(w/2).toFixed(0)} -${t.toFixed(0)} ${(w/2).toFixed(0)} ${t.toFixed(0)}z" fill="var(--olive)" opacity="${o}"/>`;x+=w*(.55+r()*.6)}}sea=""}
 else if(kind==="savane"){land=ridge(hz,10,3,"var(--bronze)",".35")+`<rect x="0" y="${hz}" width="${W}" height="${H-hz}" fill="var(--sand)" opacity=".7"/>`;let x=50+r()*60;for(let i=0;i<3;i++){const s=.7+r()*.6,y=hz+4+r()*18;land+=`<path d="M${x.toFixed(0)} ${y.toFixed(0)}v-${(26*s).toFixed(0)}" stroke="var(--ink)" stroke-opacity=".5" stroke-width="${(2*s).toFixed(1)}"/><path d="M${(x-28*s).toFixed(0)} ${(y-24*s).toFixed(0)}q${(28*s).toFixed(0)} -${(20*s).toFixed(0)} ${(56*s).toFixed(0)} 0z" fill="var(--olive)" opacity=".85"/>`;x+=90+r()*60}sea=""}
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--panel)"/><stop offset="1" stop-color="var(--card)"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/><circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(13+r()*8).toFixed(0)}" fill="var(--sand)" opacity=".9"/>${sea}${land}<path d="M0 ${hz.toFixed(1)}H${W}" stroke="var(--ink)" stroke-opacity=".12" stroke-width=".7"/></svg>`;
}
const guessKind=(n,c)=>{const s=(n+" "+c).toLowerCase();if(/teide|etna|tenerife|catane|lanzarote|volcan/.test(s))return"volcan";if(/maroc|marrakech|fuerteventura|désert|desert|jordanie/.test(s))return"desert";if(/madère|dolomit|venise|alpes|montagne|andorre|pyrén/.test(s))return"montagne";if(/île|ile|corfou|crète|rhodes|minorque|majorque|palma|sardaigne|sicile|malte|chypre|naxos|ibiza/.test(s))return"ile";if(/rome|paris|lisbonne|madrid|berlin|prague|vienne/.test(s))return"ville";return"cote"};

/* a real photo when there is one, over the drawn landscape that stays as a fallback */
const pic=d=>art(d.kind||guessKind(d.name||"",d.country||""),d.name)+(d.photo?`<img class="ph6" src="/_blob/${encodeURIComponent(d.photo)}" alt="" onerror="this.remove()">`:"");
/* ---------- links: open the right site with the dates and places already filled in ---------- */
const url=(b,q)=>b+"?"+new URLSearchParams(q);
const lk=(href,t)=>`<a class="lk6" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(t)}<span aria-hidden="true"> ↗</span></a>`;
const gf=q=>url("https://www.google.com/travel/flights",{q,curr:"EUR",gl:"FR",hl:"en"});
const plain=s=>String(s||"").replace(/\s*\(.*$/,"").trim();
function flightLinks(t,r){const d=r.d,A=d.iata||plain(cityA(d)),B=d.iataB||plain(cityB(d)),from=r.ap||t.origins.find(o=>o.id===r.o)?.label||"",back=r.ap2||from,c=r.combo;
 if(r.mode!=="ow")return[["Vols sur Google Flights",gf(`Flights to ${A} from ${from} on ${c.dep} through ${c.ret}`)]];
 const[i,o]=r.sens==="ba"?[B,A]:[A,B];return[["Vol aller",gf(`One way flights to ${i} from ${from} on ${c.dep}`)],["Vol retour",gf(`One way flights to ${back} from ${o} on ${c.ret}`)]]}
const mapsQ=q=>url("https://www.google.com/maps/search/",{api:1,query:q});
const photosQ=d=>url("https://www.google.com/search",{tbm:"isch",q:plain(d.name).replace(/\s*[↔→]\s*/g," ")+" "+(d.country||"")+" paysage"});
function stayLinks(t,place,a,b,night){const p=plain(place),P=partyOf(t),n=pAd(P),kd=pKid(P);if(!p)return[];if(night==="tente")return[["Campings sur la carte",mapsQ("camping "+p)]];
 const bk=["Booking",url("https://www.booking.com/searchresults.fr.html",{ss:p,checkin:a,checkout:b,group_adults:n,no_rooms:pRooms(P),group_children:kd})],ab=["Airbnb",url(`https://www.airbnb.fr/s/${encodeURIComponent(p)}/homes`,{checkin:a,checkout:b,adults:n,...(kd?{children:kd}:{})})];return night==="hotel"?[bk]:[ab,bk]}
function postLinks(t,Pl,p){const r=Pl.base;if(p.cat==="vols")return flightLinks(t,r);if(p.cat==="voiture")return[["DiscoverCars","https://www.discovercars.com/"]];
 if(p.cat==="parking")return[["Chercher ce parking",url("https://www.google.com/search",{q:`réserver parking aéroport ${String(t.airports?.[r.ap]?.lot||r.ap).split(",")[0]}`})]];
 return stayLinks(t,p.key==="heb"?cityA(r.d):p.place,p.date,p.date2,p.night)}
const linksHTML=L=>L.length?`<span class="lks6">${L.map(([l,h])=>lk(h,l)).join("")}</span>`:"";

/* ---------- state ---------- */
/* Partir (expenses, memories) only shows from two weeks before the departure, or once there is something in it */
const STEPS=[["voyage","Aperçu"],["rever","Rêver"],["choisir","Choisir"],["preparer","Préparer"],["partir","Partir"]];
const STATUS={idee:"Rêver",compare:"Rêver",choisi:"Préparer",encours:"Partir",fini:"Terminé"};
const STATUS_OPT=[["idee","Rêver"],["choisi","Préparer"],["encours","Partir"],["fini","Terminé"]];
let db=null,user=null,sample=null,assets=null,downloads=null,me=null;
const SUBC=["dests","days","items","exp","bk","mem","px","votes"];
/* seen: something to show has arrived; got: the store itself has answered, so it is safe to write from it */
const S={trips:[],tid:null,dests:[],days:[],items:[],exp:[],bk:[],mem:[],px:[],votes:[],wish:[],atlas:[],ready:false,seen:{},got:{},slow:false};
try{S.tid=localStorage.getItem("carnet.tid")}catch(e){}
let subs=[];
const trip=()=>S.trips.find(t=>t.id===S.tid)||null;
const VALID=["voyages","explorer","reglages","jour",...STEPS.map(s=>s[0])];
const goOn=t=>{const c=planCombo(t);return t.status==="encours"||t.status==="fini"||S.exp.some(e=>!e.bk)||S.mem.length>0||!!(t.chosen&&c&&today()>=addD(c.dep,-14))};
const stepsOf=t=>STEPS.filter(s=>s[0]!=="partir"||goOn(t));
const planCombo=t=>t&&(t.combos.find(c=>c.id===t.plan?.combo)||(t.chosen?t.combos[0]:null)||null);
const ongoing=t=>{const c=planCombo(t);if(!t?.chosen||!c)return false;const d=today();return d>=c.dep&&d<=c.ret};
const view=()=>{const h=location.hash.slice(1);if(VALID.includes(h))return h;const t=trip();return t?(ongoing(t)?"jour":"voyage"):"voyages"};

/* settings live with the trip (trip.settings); only view choices stay on this device */
const DEF={tent:3,lod:"best",npe:2,rpd:1,fk:1,cd:5,bag:false,bagPrice:80,franchise:7,carExp:.75,fuel:22,fuelIn:false};
const VDEF={combo:"best",origin:"best",sort:"t",filter:"all"};
let PEND={},pendTimer=null,pendTid=null;
function flushPend(){clearTimeout(pendTimer);pendTimer=null;const tid=pendTid,t=S.trips.find(x=>x.id===tid),sent={...PEND};if(!t||!Object.keys(sent).length)return;
 patch("trips/"+tid,{settings:sent}).then(()=>{if(S.tid!==tid)return;for(const k in sent)if(PEND[k]===sent[k])delete PEND[k];render()})}
function cfg(){const t=trip();const c={...DEF,...(t?.settings||{}),...PEND};let v={...VDEF};try{Object.assign(v,JSON.parse(localStorage.getItem("carnet.v."+S.tid)||"{}"))}catch(e){}
 if(t){if(v.combo!=="best"&&!t.combos.some(x=>x.id===v.combo))v.combo="best";if(v.origin!=="best"&&!t.origins.some(x=>x.id===v.origin))v.origin="best"}return{...c,...v}}
function setView(p){let v={};try{v=JSON.parse(localStorage.getItem("carnet.v."+S.tid)||"{}")}catch(e){}Object.assign(v,p);try{localStorage.setItem("carnet.v."+S.tid,JSON.stringify(v))}catch(e){}render()}
function setShared(p){const t=trip();if(!t)return;pendTid=t.id;Object.assign(PEND,p);render();clearTimeout(pendTimer);pendTimer=setTimeout(flushPend,500)}

/* ---------- db ---------- */
const queue={};
/* a write answers true once the store has confirmed it, false if it was refused.
   Callers say « enregistré » only on true, and keep what was typed on false. */
const WERR={quota_exceeded:"le carnet est plein",revoked:"la connexion au carnet est perdue, rechargez la page",invalid_argument:"vous n'avez peut-être pas le droit de modifier ce carnet",resource_exhausted:"trop de demandes à la fois, réessayez dans un instant",unavailable:"le carnet est injoignable, réessayez dans un instant"};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const write=(path,fn,quiet)=>{const run=()=>Promise.resolve().then(fn).then(()=>true);
 queue[path]=(queue[path]||Promise.resolve()).then(run).catch(e=>e?.code==="unavailable"?pause(400+Math.random()*600).then(run):Promise.reject(e))
  .catch(e=>{console.error(e);if(!quiet)toast("Rien n'a été enregistré : "+(WERR[e?.code]||e?.message||"droits insuffisants")+".",7000);return false});return queue[path]};
const put=(path,data)=>write(path,()=>db.doc(path).set(JSON.parse(JSON.stringify(data))));
/* update() merges nested objects: send only what changed, and null for a key to remove (see diff) */
const patch=(path,data,quiet)=>write(path,()=>db.doc(path).update(JSON.parse(JSON.stringify(data))),quiet);
const del=path=>write(path,()=>db.doc(path).delete());
const allOk=L=>Promise.all(L).then(r=>r.every(x=>x!==false));
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const diff=(o,n)=>{const r={};for(const k of new Set([...Object.keys(o||{}),...Object.keys(n)])){const a=o?.[k],b=n[k];if(b===undefined){if(a!=null)r[k]=null;continue}if(JSON.stringify(a)===JSON.stringify(b))continue;r[k]=isObj(a)&&isObj(b)?diff(a,b):b}return r};
const rows=snap=>(snap?.docs||[]).map(d=>{const v=d.data()||{};return{...v,id:v.id||d.id}});
/* a trip document can come from an import or an older version: give every screen the fields it relies on */
const okC=c=>c&&c.id&&pd(c.dep)&&pd(c.ret)&&c.dep<c.ret;
function normTrip(t){const L=(Array.isArray(t.combos)?t.combos:[]).filter(okC),s=pd(t.start)?t.start:L[0]?.dep||addD(today(),60),e=pd(t.end)&&t.end>s?t.end:L[0]?.ret||addD(s,7);
 const og=(Array.isArray(t.origins)?t.origins:[]).filter(o=>o&&o.id);
 return{...t,name:t.name||"Voyage sans nom",start:s,end:e,combos:L.length?L:[{id:"c0",dep:s,ret:e}],origins:og.length?og:[{id:"o1",label:"Départ"}],criteria:(Array.isArray(t.criteria)?t.criteria:[]).filter(c=>c&&c.id),members:Array.isArray(t.members)?t.members:[],airports:Object.fromEntries(Object.entries(t.airports||{}).filter(([,a])=>a)),plan:t.plan||{},party:normParty(t.party,t.travellers),travellers:pHeads(normParty(t.party,t.travellers))}}
/* run an action once the store has really answered for this collection: an edit made too early must not replace what is saved */
let waits=[];
function whenReady(k,fn){if(S.got[k])return Promise.resolve(fn());toast("Un instant, le voyage finit de se charger…",3000);
 return new Promise(res=>{const w={k,run:()=>{clearTimeout(w.tm);res(fn())},drop:()=>{clearTimeout(w.tm);res(false)}};
  w.tm=setTimeout(()=>{waits=waits.filter(x=>x!==w);toast("Rien n'a été modifié : le voyage n'a pas fini de se charger.",6000);res(false)},10000);waits.push(w)})}
let watched=null,slowT=null;
function watchTrip(){
 if(pendTimer)flushPend();watched=S.tid;subs.forEach(u=>{try{u()}catch(e){}});subs=[];for(const k of SUBC)S[k]=[];S.seen={};S.got={trips:S.got.trips,wish:S.got.wish};S.slow=false;PEND={};waits.forEach(w=>w.drop());waits=[];clearTimeout(slowT);
 const t=trip();if(!t||!db)return;
 slowT=setTimeout(()=>{if(SUBC.some(k=>!S.seen[k])){S.slow=true;render()}},10000);
 for(const k of SUBC){const u=db.collection(`trips/${t.id}/${k}`).onSnapshot(s=>{S[k]=rows(s);S.seen[k]=1;
   if(!s.metadata?.fromCache){S.got[k]=1;const L=waits.filter(w=>w.k===k);waits=waits.filter(w=>w.k!==k);L.forEach(w=>w.run())}render()},
  e=>{console.error(e);S.seen[k]=1;S.got[k]=0;toast("Une partie du voyage n'a pas pu être lue : rechargez la page.",8000);render()});if(typeof u==="function")subs.push(u)}
}
/* add me to the travellers, once, from a list the store has confirmed */
const joined=new Set();
function joinTrip(){const t=trip();if(!t||!me||!S.got.trips||joined.has(t.id)||t.members.includes(me))return;joined.add(t.id);patch(`trips/${t.id}`,{members:[...t.members,me]},true)}
/* ---------- who travels ---------- */
/* solo, couple, amis (c couples and s singles), famille (a adults and k children). Every price in the carnet is for two sharing a room;
   these factors turn it into the group's price. For a couple every factor is 1. */
const PT=[["solo","Solo"],["couple","Couple"],["amis","Amis"],["famille","Famille"]];
const between=(v,a,b,d)=>{const n=Math.round(+v);return isFinite(n)&&v!==""&&v!=null?Math.max(a,Math.min(b,n)):d};
function normParty(p,trav){const n=Math.max(1,Math.round(+trav)||2);if(!p||!PT.some(x=>x[0]===p.t))p=n===1?{t:"solo"}:n===2?{t:"couple"}:{t:"amis",c:n>>1,s:n%2};
 const r={t:p.t,c:between(p.c,0,8,2),s:between(p.s,0,12,0),a:between(p.a,1,6,2),k:between(p.k,1,8,2)};if(r.t==="amis"&&2*r.c+r.s<2)r.s=2-2*r.c;return r}
const pAd=p=>p.t==="solo"?1:p.t==="couple"?2:p.t==="amis"?2*p.c+p.s:p.a,pKid=p=>p.t==="famille"?p.k:0,pHeads=p=>pAd(p)+pKid(p);
/* rooms: one per couple, one per single, children in their parents' room up to two, then another room for three */
const pRooms=p=>p.t==="amis"?p.c+p.s:p.t==="famille"?Math.ceil(p.a/2)+Math.ceil(Math.max(0,p.k-2*Math.ceil(p.a/2))/3):1;
const pHot=p=>pRooms(p)+(p.t==="famille"?.2*Math.min(p.k,2*Math.ceil(p.a/2)):0);
/* a whole place to rent costs less per head as the group grows */
const pBnb=p=>1+.55*(pRooms(p)-1)+(p.t==="famille"?.12*Math.min(p.k,2*Math.ceil(p.a/2)):0),pMen=p=>1+.3*(pRooms(p)-1);
const pTent=p=>p.t==="amis"?p.c+.75*p.s:p.t==="famille"?Math.ceil(p.a/2)+.2*p.k:1,pEat=p=>(pAd(p)+.6*pKid(p))/2,pCars=p=>Math.ceil(pHeads(p)/5);
const nS=(n,w)=>`${n} ${w}${n>1?"s":""}`;
const pTxt=p=>p.t==="solo"?"en solo":p.t==="couple"?"en couple":p.t==="amis"?`entre amis, ${[p.c?nS(p.c,"couple"):"",p.s?nS(p.s,"célibataire"):""].filter(Boolean).join(" et ")}`:`en famille, ${nS(p.a,"adulte")} et ${nS(p.k,"enfant")}`;
const pShort=p=>p.t==="solo"?"en solo":p.t==="couple"?"à deux":p.t==="amis"?`à ${pHeads(p)}`:`à ${pHeads(p)}, en famille`;
const partyOf=t=>normParty(t.party,t.travellers);
/* the chooser: four kinds, then the numbers that matter for that kind */
function partyBox(el,p,on){const S1=(k,l,v)=>`<span class="ptn"><span>${l}</span><span class="stepnum"><button type="button" data-pn="${k}" data-pv="-1" aria-label="${l} : moins">−</button><span aria-live="polite">${v}</span><button type="button" data-pn="${k}" data-pv="1" aria-label="${l} : plus">+</button></span></span>`;
 const foc=el.contains(document.activeElement)?focusSig(document.activeElement,el):null;
 el.innerHTML=`<div class="pty"><div class="chips" role="group" aria-label="Type de groupe">${PT.map(([k,l])=>`<button type="button" class="chip${p.t===k?" on":""}" data-pt="${k}" aria-pressed="${p.t===k}">${l}</button>`).join("")}</div>${p.t==="amis"?`<div class="ptns">${S1("c","Couples",p.c)}${S1("s","Célibataires",p.s)}</div>`:p.t==="famille"?`<div class="ptns">${S1("a","Adultes",p.a)}${S1("k","Enfants",p.k)}</div>`:""}<input type="hidden" name="party" value="${esc(JSON.stringify(p))}"></div>`;
 const set=q=>{const n=normParty(q);partyBox(el,n,on);on(n)};
 el.querySelectorAll("[data-pt]").forEach(b=>b.onclick=()=>set({...p,t:b.dataset.pt}));el.querySelectorAll("[data-pn]").forEach(b=>b.onclick=()=>set({...p,[b.dataset.pn]:p[b.dataset.pn]+ +b.dataset.pv}));focusBack(foc,el)}

/* ---------- cost engine ---------- */
const PRICE=[.8,1,1.25];
const blank=v=>v===""||v==null;
/* a destination can be a loop (fly to A and back) or a two-city route (fly into one city, home from the other).
   ca / cb: nights in city A / city B without the car; the rest are road nights. */
const hasOW=d=>!!(d.ow&&d.ow.fl&&Object.values(d.ow.fl).some(x=>x&&Object.values(x).some(f=>+(f||[])[0]>0)));
const cityA=d=>d.A||d.name,cityB=d=>d.B||"";
function leg(d,c,o,mode){const f=mode==="ow"?d.ow?.fl?.[c]?.[o]:d.fl?.[c]?.[o];if(!f||!(+f[0]))return null;return{p:+f[0],dir:!!f[1],ap:str(f[2],4),ap2:mode==="ow"?str(f[3]||f[2],4):str(f[2],4),sens:mode==="ow"?(f[4]==="ba"?"ba":"ab"):""}}
function calc1(t,d,c,o,cf,fk,cdo,mode){
 const combo=t.combos.find(x=>x.id===c),F=combo&&leg(d,c,o,mode);if(!F)return null;
 const N=nightsOf(combo),k=PRICE[fk??cf.fk],P=partyOf(t),trav=pHeads(P),units=pHot(P),veh=pCars(P),eat=pEat(P);
 const fl=F.p*trav+(cf.bag?(+cf.bagPrice||80):0),mix=!!(F.ap2&&F.ap&&F.ap2!==F.ap),pkv=t.airports?.[F.ap]?.park?.[c],park=+pkv||0;
 const ca=Math.min(Math.max(0,+d.ca||0),N),cb=Math.min(Math.max(0,+d.cb||0),N-ca),split=ca+cb>0,R=N-ca-cb;
 let cd=split?(mode==="ow"?R:R+cb):Math.min(cdo??cf.cd,N+1);if(split&&R>0)cd=Math.max(1,cd);if(!blank(d.car5)&&!+d.car5)cd=0; /* a car price of 0 means no car on this trip */
 const fee=mode==="ow"&&cd?(+d.ow?.fee||0)*veh:0,carR=cd?Math.round((+d.car5||0)*Math.pow(cd/5,+cf.carExp||.75))*veh+fee:0,fr=cd?(+cf.franchise||7)*cd*veh:0;
 const keep=mode!=="ow"&&split&&cd?cb*(+d.pk||0)*veh:0,back=mode!=="ow"&&split&&cd&&cb?(+d.back||0)*veh:0;
 const tent=Math.min(cf.tent,split?R:N),rest=N-tent,cmp=tent*(+d.camp||0)*k*pTent(P);
 const roadRest=split?R-tent:rest,stays=(split?(ca?1:0)+(cb?1:0):0)+(roadRest>0?Math.ceil(roadRest/Math.max(1,cf.npe)):0);
 const bnb=rest*(+d.bnb||0)*k*pBnb(P)+stays*(+d.men||0)*pMen(P),hot=rest*(+d.hot||0)*k*units;
 /* a price left empty is unknown, not free: never let it win, and say what is missing */
 const nb=blank(d.bnb),nh=blank(d.hot),miss=[];
 const lk=cf.lod==="best"?(nb?(nh?"bnb":"hot"):nh?"bnb":bnb<=hot?"bnb":"hot"):cf.lod,lv=lk==="bnb"?bnb:hot,food=cf.rpd*N*(+d.resto||0)*k*eat;
 if(rest>0&&(lk==="bnb"?nb:nh))miss.push("logement");if(tent>0&&blank(d.camp))miss.push("camping");if(cd>0&&blank(d.car5))miss.push("voiture");if(cf.rpd>0&&blank(d.resto))miss.push("restos");
 const car=carR+fr+keep+back,/* fuel and tolls are always shown; they only enter the total when the trip's settings say so */
 fuel=cd?Math.round(cd*num(cf.fuel??22)*veh):0,fuIn=cf.fuelIn?fuel:0,tot=fl+park+car+cmp+lv+food+fuIn;
 return{fuel,fuIn,d,c,combo,o,mode,p:F.p,dir:F.dir,ap:F.ap,ap2:F.ap2,mix,sens:F.sens,N,trav,units,uT:pTent(P),uB:pBnb(P),veh,eat,fl,park,cd,carR,fee,fr,keep,back,car,split,ca,cb,R,tent,rest,cmp,stays,bnb,hot,lk,lv,lod:cmp+lv,food,k,t:tot,cost:tot,pn:N?tot/N:tot,miss,nopark:blank(pkv)};
}
/* force: "loop" | "ow" | undefined (follow the destination's choice, auto = cheaper) */
function calc(t,d,c,o,cf,fk,cdo,force){
 const tm=force||(hasOW(d)?(d.tm||"auto"):"loop"),ms=tm==="auto"?["loop","ow"]:[tm];
 let r=null,alt=null;for(const m of ms){const x=calc1(t,d,c,o,cf,fk,cdo,m);if(!x)continue;if(!r||x.t<r.t){alt=r;r=x}else alt=x}
 if(r){r.alt=alt;r.auto=tm==="auto"}return r;
}
/* how to read the route */
const routeTxt=r=>{if(!r)return"";const d=r.d,A=cityA(d),B=cityB(d);if(r.mode==="ow")return r.sens==="ba"?`${B} → ${A}`:`${A} → ${B}`;return B&&r.split?`boucle depuis ${A}`:"boucle"};
const flTxt=r=>{const d=r.d,A=cityA(d),B=cityB(d);if(r.mode!=="ow")return`aller-retour ${A}`;return r.sens==="ba"?`arrivée ${B}, retour de ${A}`:`arrivée ${A}, retour de ${B}`};
function best(t,d,cf,cFix,oFix,cdo,force){let r=null;const cs=cFix?[cFix]:(cf.combo==="best"?t.combos.map(x=>x.id):[cf.combo]),os=oFix?[oFix]:(cf.origin==="best"?t.origins.map(x=>x.id):[cf.origin]);
 for(const c of cs)for(const o of os){const x=calc(t,d,c,o,cf,undefined,cdo,force);if(x&&(!r||x.t<r.t))r=x}return r}
/* match: weighted criteria + budget compared with the other complete destinations. No match while a price or every note is missing. */
function scoreAll(t,R){const v=R.filter(r=>!r.miss.length).map(r=>r.cost),mn=Math.min(...v),mx=Math.max(...v),cr=t.criteria||[];
 R.forEach(r=>{let s=0,w=0,n=0;for(const c of cr){const x=+r.d.sc?.[c.id];if(x&&+c.w){s+=x*c.w;w+=+c.w;n++}}const bw=+t.budgetW||0,full=!r.miss.length;if(bw&&full){s+=(5-4*(r.cost-mn)/((mx-mn)||1))*bw;w+=bw}
  r.sc=full&&w&&(n||!cr.length)?s/w:null;r.pct=r.sc==null?null:Math.round(r.sc*20)})}
/* every destination, priced and scored once for all the screens; the chosen one counts for its plan (stages, real prices) */
function evalAll(t,cf=cfg()){const Pl=t.chosen?planEst(t):null,B=Pl&&!Pl.noFlight?budget(t,Pl):null;
 const R=S.dests.map(d=>{if(B&&d.id===t.chosen)return{...Pl.base,plan:true,cost:B.total,pn:Pl.N?B.total/Pl.N:B.total,miss:B.miss};return best(t,d,cf)}).filter(Boolean);scoreAll(t,R);return R}
const costT=r=>(r.miss.length?"≥ ":r.d?.est?.fl&&r.d.est.idea?"≈ ":"")+eur(r.cost);
const byCost=(a,b)=>(a.miss.length?1:0)-(b.miss.length?1:0)||a.cost-b.cost;
/* one shared choice, made together on one screen; stored in the document of the account that sorts (trips/{id}/votes/{uid}).
   Picks saved earlier on the destination itself (d.votes) still count until replaced. */
const pickOf=(uid,d)=>{const v=S.votes.find(x=>x.id===uid);const p=v?.picks?.[d.id];return +(p!=null?p:(d.votes||{})[uid])||0};
const myPick=d=>pickOf(me,d);
const isLove=(t,d)=>myPick(d)>0;
function planEst(t){
 const d=S.dests.find(x=>x.id===t.chosen);if(!d)return null;
 const cf=cfg(),pl=t.plan||{},c=t.combos.find(x=>x.id===pl.combo)||t.combos[0],cdo=pl.cd===""||pl.cd==null?undefined:+pl.cd,fm=hasOW(d)&&pl.mode&&pl.mode!=="auto"?pl.mode:undefined;
 let o=pl.origin;if(!calc(t,d,c.id,o,cf,undefined,cdo,fm))o=best(t,d,cf,c.id,undefined,cdo,fm)?.o;
 const base=o?calc(t,d,c.id,o,cf,undefined,cdo,fm):null,N=nightsOf(c),k=PRICE[cf.fk],P=partyOf(t);
 let heb=0,prev=null,n={tente:0,log:0,und:0},defined=false,km=0;const nights=[];
 for(let i=0;i<=N;i++){const date=addD(c.dep,i),x=S.days.find(y=>y.date===date);km+=num(x?.km);if(i===N)break;
  const ty=x?.night||"";if(x&&(x.night||x.place))defined=true;let v;
  if(x&&String(x.cost??"")!=="")v=num(x.cost);
  else if(ty==="tente")v=(+d.camp||0)*k*pTent(P);
  else if(ty==="airbnb")v=(+d.bnb||0)*k*pBnb(P)+(!prev||prev.night!=="airbnb"||prev.place!==x.place?(+d.men||0)*pMen(P):0);
  else if(ty==="hotel")v=(+d.hot||0)*k*pHot(P);
  else if(ty==="ami"||ty==="transport")v=0;
  else v=base?base.lod/Math.max(1,N):0;
  if(ty==="tente")n.tente++;else if(ty)n.log++;else n.und++;heb+=v;nights.push({i,date,place:x?.place||"",night:ty,v,real:!!(x&&String(x.cost??"")!=="")});prev=x||{}}
 if(!defined&&base)heb=base.lod;
 const vols=base?.fl||0,parking=base?.park||0,voiture=base?.car||0,restos=base?.food||0,fuIn=base?.fuIn||0;
 return{d,c,o,base,nights,mode:base?.mode,N,vols,parking,voiture,hebergement:heb,restos,fuIn,total:vols+parking+voiture+heb+restos+fuIn,n,km,defined,noFlight:!base};
}

/* ---------- dialogs ---------- */
const dlg=$("#dlg");
/* where the keyboard was, so a redraw can put it back */
const FKEY=["d","i","k","o","c","a","t","x","date","seg"];
function focusSig(e,root){if(!e||e===root||!root.contains(e))return null;if(e.id)return"#"+CSS.escape(e.id);const q=(n,x)=>`[data-${n}="${String(x.dataset[n]).replace(/["\\]/g,"\\$&")}"]`;
 const own=Object.keys(e.dataset).filter(k=>/^[a-z]+$/.test(k)&&!/^dirty$/.test(k)).map(k=>q(k,e)).join("");let up="",p=e.parentElement;for(;p&&p!==root;p=p.parentElement){const k=FKEY.find(k=>k in p.dataset);if(k){up=q(k,p)+" ";break}}
 const cls=[...e.classList].filter(c=>!/^(on|done|now)$/.test(c)).map(c=>"."+CSS.escape(c)).join("");return own||up||e.name?up+e.tagName.toLowerCase()+(e.name?`[name="${e.name}"]`:"")+(own||cls):null}
const focusBack=(sig,root)=>{if(!sig)return;try{root.querySelector(sig)?.focus({preventScroll:true})}catch(e){}};
function openDlg(html,onReady,label){const sig=dlg.open?focusSig(document.activeElement,dlg):null;dlg.className="";dlg.innerHTML=html;
 const h=dlg.querySelector("h2");if(label||!h){dlg.removeAttribute("aria-labelledby");dlg.setAttribute("aria-label",label||"Carnet")}else{h.id="dlgt";dlg.removeAttribute("aria-label");dlg.setAttribute("aria-labelledby","dlgt")}
 if(!dlg.open)dlg.showModal();onReady&&onReady(dlg);const f=dlg.querySelector("[autofocus]");f?f.focus():focusBack(sig,dlg)}
function closeDlg(){if(dlg.open)dlg.close();dlg.className="";dlg.innerHTML="";if(pend)render()}
dlg.addEventListener("close",()=>{dlg.className="";dlg.innerHTML="";DLGCTX=null;if(pend)render()});
dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest("[data-close]"))closeDlg()});
/* a form waits for the store's answer; what was typed stays there until it is saved */
const BUSYF=new Set(),NEWID={};
function saving(form,p,done){const id=form.id,b=form.querySelector(".btn.pri"),tx=b?.innerHTML;if(BUSYF.has(id))return Promise.resolve(false);BUSYF.add(id);if(b){b.disabled=true;b.textContent="Enregistrement…"}
 const back=()=>{BUSYF.delete(id);if(b){b.disabled=false;b.innerHTML=tx}},tm=setTimeout(()=>{back();toast("Pas encore confirmé. Votre saisie est toujours là : gardez la page ouverte.",7000)},12000);
 return Promise.resolve(typeof p==="function"?p():p).then(r=>{clearTimeout(tm);back();if(r===false)return false;const f=form.isConnected?form:document.getElementById(id);if(f)delete f.dataset.dirty;done&&done(f);return true})}
function confirmDlg(title,text,ok,fn){openDlg(`<div class="dh"><h2>${esc(title)}</h2></div><div class="dbody"><p style="margin:0">${esc(text)}</p></div><div class="df"><button class="btn" data-close>Annuler</button><button class="btn pri" id="cok" style="background:var(--bad);border-color:var(--bad);color:#fff">${esc(ok)}</button></div>`,d=>d.querySelector("#cok").onclick=()=>{closeDlg();fn()})}
const xBtn='<button type="button" class="btn ghost sm" data-close aria-label="Fermer">'+'<svg viewBox="0 0 24 24" aria-hidden="true">'+'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';

/* ---------- shell ---------- */
let pend=false;
function shell(){
 const t=trip(),v=view();
 $("#steps").innerHTML=`<a href="#explorer"${v==="explorer"?' aria-current="page"':""}>Explorer</a>`+(t?stepsOf(t).map(([h,l],i)=>`<a href="#${h}"${v===h||(!i&&v==="jour")?' aria-current="page"':""}>${i?`<i>${i}</i>`:""}${l}</a>`).join(""):`<a href="#voyages"${v==="voyages"?' aria-current="page"':""}>Voyages</a>`);
 const on=t&&ongoing(t);$("#tabs").innerHTML=(t?[...(goOn(t)?[]:[["explorer","Explorer"]]),...stepsOf(t)]:[["explorer","Explorer"],["voyages","Voyages"]]).map(([h,l])=>on&&h==="voyage"?["jour","Aujourd'hui"]:[h,l]).map(([h,l])=>`<a href="#${h}"${v===h?' aria-current="page"':""}>${ic(h==="jour"||h==="voyages"?"voyage":h)}<span>${l}</span></a>`).join("");
 $("#tools").innerHTML=(S.trips.length?`<select id="tsel" aria-label="Voyage">${S.trips.map(x=>`<option value="${esc(x.id)}"${x.id===S.tid?" selected":""}>${esc(x.name)}</option>`).join("")}<option value="__all">Tous mes voyages…</option></select>`:"")+(t?`<a class="gear" href="#reglages" title="Réglages du voyage" aria-label="Réglages du voyage"${v==="reglages"?' aria-current="page"':""}>${ic("gear")}</a>`:"");
}
const formVals=f=>{const v={};for(const e of f.elements){if(!e.name||/^(file|submit|button)$/.test(e.type))continue;v[e.name]=e.type==="checkbox"?e.checked:e.value}return v};
const fillForm=(f,v)=>{for(const e of f.elements)if(e.name in v&&e.type!=="file")e.type==="checkbox"?e.checked=!!v[e.name]:e.value=v[e.name]};
let lastV="",selDone=null;
function render(){
 if(!S.ready)return;setTimeout(hotRestore,0);
 const v=view(),t=trip(),main=$("#main"),a=document.activeElement,key=v+"|"+(t?.id||""),same=key===lastV;
 /* never redraw under someone who is typing, nor over a settings form being edited */
 if(same&&a&&main.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!/range|checkbox|radio/.test(a.type)&&a!==selDone){pend=true;return}
 if(same&&v==="reglages"&&main.querySelector("form[data-dirty]")){pend=true;return}
 const kept=same?[...main.querySelectorAll("form[data-dirty]")].filter(f=>f.id).map(f=>[f.id,formVals(f)]):[],sig=same?focusSig(a,main):null;
 pend=false;lastV=key;shell();artN=0;const sx=scrollY;
 if(v==="explorer"&&db)vExplore();
 else if(v==="voyages"||!t)vHome();
 else if(v!=="reglages"&&SUBC.some(k=>!S.seen[k]))main.innerHTML=`<div class="empty" role="status"><h2>${esc(t.name)}</h2><p>${S.slow?"Le voyage tarde à arriver. Vérifiez votre connexion : il s'affichera tout seul.":"Ouverture du voyage…"}</p></div>`;
 else({voyage:vTrip,rever:vDreamV5,choisir:vChoose,preparer:vPrepare,partir:vGo,reglages:vSet,jour:vDay})[v](t);
 for(const[id,vals]of kept){const f=document.getElementById(id);if(f){fillForm(f,vals);f.dataset.dirty=1}}
 main.querySelectorAll(".scroll").forEach(e=>{e.tabIndex=0;e.setAttribute("role","region");e.setAttribute("aria-label","Tableau, à faire défiler")});
 focusBack(sig,main);window.scrollTo(0,sx);
}
document.addEventListener("focusout",()=>setTimeout(()=>{if(pend&&!dlg.open)render()},0));
/* a list whose choice is made no longer holds the redraw */
document.addEventListener("change",e=>{selDone=e.target.tagName==="SELECT"?e.target:null},true);
for(const n of["pointerdown","keydown"])document.addEventListener(n,()=>{selDone=null},true);
const setDirty=e=>{const f=e.target.closest?.("#main form");if(f)f.dataset.dirty=1};
$("#main").addEventListener("input",setDirty);
$("#main").addEventListener("click",e=>{if(e.target.closest("#addc,#genc,#addo,#adda,#addk,[data-rmc],[data-rmo],[data-rma],[data-rmk]"))setDirty(e)});
window.addEventListener("hashchange",()=>{if(location.hash==="#jour")JD=null;render();window.scrollTo(0,0)});
document.addEventListener("change",e=>{if(e.target.id==="tsel"){const v=e.target.value;if(v==="__all"){location.hash="voyages";render();return}S.tid=v;try{localStorage.setItem("carnet.tid",v)}catch(x){}watchTrip();joinTrip();location.hash="voyage";render()}});
const copyTxt=(txt,msg)=>(navigator.clipboard?.writeText?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast(msg,4500),()=>openDlg(`<div class="dh"><h2>À copier</h2>${xBtn}</div><div class="dbody"><textarea class="in" style="min-height:220px" readonly aria-label="Texte à copier">${esc(txt)}</textarea></div>`));
const go=h=>{if(location.hash==="#"+h)render();else location.hash=h};
