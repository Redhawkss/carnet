
/* ---------- explore: trip ideas sorted by type (how long × how × what for) ---------- */
/* The catalogue is app/src/atlas.txt, written by hand: seasons, routes and spending levels are bearings, never read prices.
   Ideas found by Claude from this screen are kept in the collection "atlas"; the hearts in "wish". */
const XD=[["W","Week-end","Un week-end",3,"2 à 4 nuits"],["S","Une semaine","Une semaine",7,"5 à 9 nuits"],["2","Deux semaines","Deux semaines",14,"10 à 16 nuits"],["3","Trois semaines","Trois semaines",21,"17 à 24 nuits"],["M","Un mois","Un mois",30,"4 à 6 semaines"],["G","Deux mois et plus","Deux mois ou plus",60,"2 mois et plus"]];
const XM=[["t","En train","en train"],["r","Roadtrip","en roadtrip"],["v","À vélo","à vélo"],["p","À pied","à pied"],["b","Îles et bateau","d'île en île ou en bateau"],["f","Une seule base","sans changer de base"],["u","Bus et transports","en bus et transports locaux"]];
const XG=[["R","Se ressourcer","se ressourcer"],["V","Visiter","visiter"],["C","Découvrir une culture","découvrir une culture"],["U","La ville","vivre la ville"],["K","La campagne","profiter de la campagne"],["M","La mer","être au bord de la mer"],["H","La montagne","prendre l'air de la montagne"],["N","La nature sauvage","voir la nature sauvage"],["G","Bien manger","bien manger"]];
const XL=["","moins de 80 €","80 à 130 €","130 à 200 €","plus de 200 €"],XLMID=[0,65,105,165,240];
/* countries where same-sex relations are a crime nationwide (76 Crimes, November 2026; Indonesia only in some provinces) */
const LAW_NO=new Set("Algérie,Burkina Faso,Burundi,Cameroun,Tchad,Comores,Égypte,Érythrée,Eswatini,Éthiopie,Gambie,Ghana,Guinée,Kenya,Liberia,Libye,Malawi,Mali,Mauritanie,Maroc,Niger,Nigeria,Sénégal,Sierra Leone,Somalie,Soudan du Sud,Soudan,Tanzanie,Togo,Tunisie,Ouganda,Zambie,Zimbabwe,Afghanistan,Bangladesh,Brunei,Iran,Irak,Koweït,Liban,Malaisie,Maldives,Birmanie,Myanmar,Oman,Pakistan,Qatar,Arabie saoudite,Sri Lanka,Syrie,Turkménistan,Émirats arabes unis,Ouzbékistan,Yémen,Grenade,Guyana,Jamaïque,Saint-Vincent-et-les-Grenadines,Kiribati,Papouasie-Nouvelle-Guinée,Samoa,Îles Salomon,Tonga,Tuvalu".split(","));
const LAW_LOW=new Set("Géorgie,Arménie,Turquie,Kirghizistan,Kazakhstan,Indonésie,Jordanie,Bulgarie,Roumanie,Hongrie,Bosnie-Herzégovine,Macédoine du Nord,Albanie,Serbie,Namibie,Botswana,Mongolie,Maurice,Russie,Biélorussie".split(","));
const slug=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const xMonths=s=>[...new Set(String(s).split(",").flatMap(p=>{const[a,b]=p.split("-").map(Number),r=[];for(let i=a;i<=(b||a);i++)if(i>=1&&i<=12)r.push(i);return r}))].sort((a,b)=>a-b);
const pick=(v,L)=>[...new Set(Array.isArray(v)?v.map(String):String(v||"").split(","))].map(x=>x.trim()).filter(x=>L.some(l=>l[0]===x));
function xIdea(a){return{id:a.id||slug(a.name),name:str(a.name,80),country:str(a.country,60),kind:KINDS[a.kind]?a.kind:guessKind(a.name||"",a.country||""),lat:num(a.lat)||"",lng:num(a.lng)||"",iata:/^[A-Z]{3}$/.test(a.iata||"")?a.iata:"",dur:pick(a.dur,XD),modes:pick(a.modes,XM),goals:pick(a.goals,XG),mon:Array.isArray(a.mon)?a.mon.map(Number).filter(x=>x>=1&&x<=12):xMonths(a.mon),lvl:Math.max(1,Math.min(4,Math.round(num(a.lvl))||2)),h:Math.max(0,Math.min(40,num(a.h))),line:str(a.line,240),steps:str(a.steps,300),src:a.src||""}}
const ATLAS=ATLAS_TXT.split("\n").filter(l=>l&&l[0]!=="#").map(l=>{const[name,country,kind,ll,iata,dur,modes,goals,mon,lvl,h,line,steps]=l.split("|"),[lat,lng]=ll.split(",");return xIdea({name,country,kind,lat,lng,iata,dur,modes,goals,mon,lvl,h,line,steps})});
const XBASE=new Set(ATLAS.map(x=>x.id));
const xAll=()=>[...ATLAS,...S.atlas.filter(a=>a&&a.name&&!XBASE.has(a.id)).map(a=>xIdea(a))];
const xLaw=x=>LAW_NO.has(x.country)?2:LAW_LOW.has(x.country)?1:0;
const wished=x=>S.wish.some(w=>w.id===x.id);
function monTxt(L){if(L.length>=12)return"toute l'année";const has=new Set(L),out=[];for(const m of L){const p=m===1?12:m-1;if(has.has(p))continue;let e=m;while(has.has(e%12+1))e=e%12+1;out.push(e===m?MON[m-1]:MON[m-1]+"–"+MON[e-1])}return out.join(", ")}
const xDur=x=>{const L=XD.filter(d=>x.dur.includes(d[0]));return L.length?L.length===1?L[0][1]:L[0][1]+" à "+L[L.length-1][1].toLowerCase():""};
const xMode=x=>x.modes.map(m=>XM.find(k=>k[0]===m)[1]).slice(0,2).join(", ").toLowerCase();

const EXDEF={dur:"",mode:"",goals:[],month:0,lvl:0,nofly:false,safe:true,fav:false,sort:"day"};
let EX={...EXDEF},exN=24,exMore=false,exBusy=false;
try{const v=JSON.parse(lsGet("carnet.ex","{}"));EX={...EXDEF,...v,goals:pick(v.goals||[],XG)}}catch(e){}
const setEx=p=>{Object.assign(EX,p);exN=24;lsSet("carnet.ex",JSON.stringify(EX));render()};
/* one test per filter, so each chip can say how many ideas it would leave */
const XT={dur:(x,v)=>!v||x.dur.includes(v),mode:(x,v)=>!v||x.modes.includes(v),goals:(x,v)=>v.every(g=>x.goals.includes(g)),month:(x,v)=>!+v||x.mon.includes(+v),lvl:(x,v)=>!+v||x.lvl<=+v,nofly:(x,v)=>!v||x.h===0,safe:(x,v)=>!v||xLaw(x)<2,fav:(x,v)=>!v||wished(x)};
const xMatch=(x,f)=>Object.keys(XT).every(k=>XT[k](x,f[k]));
/* a fresh order every day, the same all day long */
const xRank=x=>{let h=0;for(const c of x.id+today())h=(h*33^c.charCodeAt(0))>>>0;return h};
const xSort=L=>[...L].sort(EX.sort==="near"?(a,b)=>a.h-b.h||xRank(a)-xRank(b):EX.sort==="cheap"?(a,b)=>a.lvl-b.lvl||a.h-b.h||xRank(a)-xRank(b):(a,b)=>xRank(a)-xRank(b));
const xActive=()=>!!(EX.dur||EX.mode||EX.goals.length||+EX.month||+EX.lvl||EX.nofly||EX.fav);
const joinEt=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" et "+L[L.length-1];
function xPhrase(f=EX){const d=XD.find(x=>x[0]===f.dur),m=XM.find(x=>x[0]===f.mode),g=XG.filter(x=>(f.goals||[]).includes(x[0])).map(x=>x[2]);
 return (f.fav?"Nos envies : ":"")+(d?d[2]:"Un voyage")+(m?" "+m[2]:"")+(g.length?", pour "+joinEt(g):"")+(+f.month?", en "+["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][f.month-1]:"")+(f.nofly?", sans avion":"")}
const SHELVES=[["Week-end en train",{dur:"W",mode:"t"}],["Un week-end pour souffler",{dur:"W",goals:["R"]}],["Roadtrip d'une semaine",{dur:"S",mode:"r"}],["Une semaine au bord de la mer",{dur:"S",goals:["M"]}],["Une semaine sans avion",{dur:"S",nofly:true}],["À vélo",{mode:"v"}],["Deux semaines pour découvrir une culture",{dur:"2",goals:["C"]}],["Marcher plusieurs jours",{mode:"p",goals:["H"]}],["Trois semaines de nature sauvage",{dur:"3",goals:["N"]}],["Un mois, une seule base",{dur:"M",mode:"f"}],["Deux mois et plus : le grand voyage",{dur:"G"}]];

const xHeart=x=>`<button class="xh${wished(x)?" on":""}" data-xw="${esc(x.id)}" aria-pressed="${wished(x)}" aria-label="Garder dans nos envies : ${esc(x.name)}">${ic("heart")}</button>`;
const xCard=x=>`<article class="xc" data-x="${esc(x.id)}"><button class="xo" data-xo><span class="art">${pic(x)}</span><span class="xb"><b>${esc(x.name)}</b><small>${esc(x.country)}${x.src?" · trouvée par Claude":""}</small><span class="xl">${esc(x.line)}</span><span class="xm">${esc(xDur(x))} · ${esc(xMode(x))}<br>${esc(monTxt(x.mon))} · <span aria-label="dépense sur place : ${XL[x.lvl]} par jour à deux">${"€".repeat(x.lvl)}</span></span></span></button>${xHeart(x)}</article>`;

function vExplore(){
 const m=$("#main"),A=xAll(),L=xSort(A.filter(x=>xMatch(x,EX))),act=xActive(),cnt=p=>A.reduce((n,x)=>n+(xMatch(x,{...EX,...p})?1:0),0),hid=EX.safe?A.filter(x=>xLaw(x)===2&&xMatch(x,{...EX,safe:false})).length:0;
 const row=(lab,k,O,on,val)=>`<div class="xr"><span class="lab" id="xl-${k}">${lab}</span><div class="xchips" role="group" aria-labelledby="xl-${k}">${O.map(o=>{const s=on(o[0]),n=cnt(val(o[0],s));return `<button class="chip${s?" on":""}" data-k="${k}" data-c="${o[0]}" aria-pressed="${s}"${!s&&!n?" disabled":""}>${esc(o[1])}${s?"":` <small>${n}</small>`}</button>`}).join("")}</div></div>`;
 const extra=[+EX.month,+EX.lvl,EX.nofly,EX.fav,!EX.safe].filter(Boolean).length;
 /* a redraw keeps every sideways row where it was */
 const xk=e=>e.getAttribute("aria-labelledby")||e.getAttribute("aria-label"),pos=[...m.querySelectorAll(".xchips,.xrow")].map(e=>[xk(e),e.scrollLeft]).filter(p=>p[1]);
 m.innerHTML=`<div class="ph"><h1>Explorer</h1><p>${A.length} idées de voyages, rangées par type. Dites combien de temps, comment, et pour quoi faire.</p></div>
 <section class="xf" aria-label="Type de voyage">
 ${row("Combien de temps ?","dur",XD,v=>EX.dur===v,v=>({dur:v}))}
 ${row("Comment ?","mode",XM,v=>EX.mode===v,v=>({mode:v}))}
 ${row("Pour quoi faire ?","goals",XG,v=>EX.goals.includes(v),(v,s)=>({goals:s?EX.goals:[...EX.goals,v]}))}
 <details class="xmore"${exMore?" open":""}><summary>Plus de filtres${extra?` (${extra})`:""}</summary><div class="xmf">
  <label class="fld"><span>Quand ?</span><select id="xmon"><option value="0">N'importe quand</option>${MON.map((x,i)=>`<option value="${i+1}"${+EX.month===i+1?" selected":""}>${x}</option>`).join("")}</select></label>
  <label class="fld"><span>Dépense sur place, à deux</span><select id="xlvl"><option value="0">Peu importe</option>${[1,2,3].map(n=>`<option value="${n}"${+EX.lvl===n?" selected":""}>${n===1?"moins de 80 € par jour":n===2?"jusqu'à 130 € par jour":"jusqu'à 200 € par jour"}</option>`).join("")}</select></label>
  <label class="chk"><input type="checkbox" data-xk="nofly"${EX.nofly?" checked":""}>Sans avion</label>
  <label class="chk"><input type="checkbox" data-xk="fav"${EX.fav?" checked":""}>Nos envies seulement (${S.wish.length})</label>
  <label class="chk"><input type="checkbox" data-xk="safe"${EX.safe?" checked":""}>Masquer les pays où l'homosexualité est interdite</label></div></details></section>
 ${act?`<div class="xres"><div><h2 id="xph">${esc(xPhrase())}</h2><p class="note">${L.length} idée${L.length>1?"s":""}${hid?` · ${hid} masquée${hid>1?"s":""}, pays où l'homosexualité est interdite`:""}</p></div><div class="acts">${L.length>1?`<button class="btn sm" id="xrnd">${ic("spark")}Surprenez-nous</button>`:""}<button class="btn ghost sm" id="xclr">Tout effacer</button><label class="srt">Trier par<select class="in" id="xsort">${[["day","sélection du jour"],["near","trajet le plus court"],["cheap","dépense sur place"]].map(o=>`<option value="${o[0]}"${EX.sort===o[0]?" selected":""}>${o[1]}</option>`).join("")}</select></label></div></div>
 ${L.length?`<div class="xgrid">${L.slice(0,exN).map(xCard).join("")}</div>${L.length>exN?`<button class="btn more5" id="xmo" style="width:100%">Voir ${Math.min(24,L.length-exN)} idées de plus</button>`:""}`:xEmpty(A)}
 ${sample&&!EX.fav?`<div class="xask">${exBusy?`<div class="ideas busy" role="status"><span class="lo"><i></i><i></i><i></i></span>Claude cherche d'autres idées, 20 à 60 secondes…</div>`:`<div><b>Pas encore la bonne ?</b><span>Claude en propose huit autres du même type. Elles rejoignent votre catalogue.</span></div><button class="btn" id="xai"${busy?" disabled":""}>${ic("spark")}Chercher d'autres idées</button>`}</div>`:""}`
 :`<div class="xres"><div><h2>Pour commencer</h2><p class="note">Une sélection différente chaque jour.</p></div><div class="acts"><button class="btn sm" id="xrnd">${ic("spark")}Surprenez-nous</button>${S.wish.length?`<button class="btn sm" id="xfav">${ic("heart")}Nos envies (${S.wish.length})</button>`:""}</div></div>
 ${SHELVES.map(([ti,f],i)=>{const F={...EXDEF,safe:EX.safe,...f},R=[...A.filter(x=>xMatch(x,F))].sort((a,b)=>xRank(a)-xRank(b));return R.length?`<section class="xs"><div class="xsh"><h3>${esc(ti)}</h3><button class="btn ghost sm" data-sh="${i}" aria-label="Tout voir : ${esc(ti)}">Tout voir (${R.length})</button></div><div class="xrow" tabindex="0" role="region" aria-label="${esc(ti)}">${R.slice(0,8).map(xCard).join("")}</div></section>`:""}).join("")}`}
 <p class="note xnote">Saisons, itinéraires et dépenses sont des repères écrits par Claude, pas des prix relevés. Les vrais prix arrivent quand une idée devient un voyage.</p>`;
 for(const e of m.querySelectorAll(".xchips,.xrow")){const p=pos.find(q=>q[0]===xk(e));if(p)e.scrollLeft=p[1]}
 m.querySelectorAll(".xchips [data-c]").forEach(b=>b.onclick=()=>{const k=b.dataset.k,c=b.dataset.c;setEx(k==="goals"?{goals:EX.goals.includes(c)?EX.goals.filter(g=>g!==c):[...EX.goals,c]}:{[k]:EX[k]===c?"":c})});
 m.querySelector(".xmore").ontoggle=e=>{exMore=e.target.open};
 $("#xmon").onchange=e=>setEx({month:+e.target.value});$("#xlvl").onchange=e=>setEx({lvl:+e.target.value});m.querySelectorAll("[data-xk]").forEach(c=>c.onchange=()=>setEx({[c.dataset.xk]:c.checked}));
 const on=(id,fn)=>{const e=$(id);e&&(e.onclick=fn)};
 on("#xclr",()=>setEx({...EXDEF,safe:EX.safe,sort:EX.sort}));on("#xfav",()=>setEx({fav:true}));on("#xmo",()=>{exN+=24;render()});on("#xai",()=>xClaude());
 on("#xrnd",()=>xSurprise());const so=$("#xsort");so&&(so.onchange=()=>setEx({sort:so.value}));
 m.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>{setEx({...EXDEF,safe:EX.safe,...SHELVES[+b.dataset.sh][1]});$("#xph")?.scrollIntoView?.({block:"center"})});
 m.querySelectorAll("[data-drop]").forEach(b=>b.onclick=()=>setEx(JSON.parse(b.dataset.drop)));
 bindIdeas(m);
}
/* nothing left: say which single filter to loosen, and what it gives back */
function xEmpty(A){const O=[["dur","la durée",{dur:""}],["mode","le mode",{mode:""}],["month","le mois",{month:0}],["lvl","la dépense",{lvl:0}],["nofly","« sans avion »",{nofly:false}],["fav","« nos envies »",{fav:false}],...EX.goals.map(g=>["goals","« "+XG.find(x=>x[0]===g)[1].toLowerCase()+" »",{goals:EX.goals.filter(y=>y!==g)}])]
  .filter(o=>o[0]==="goals"||EX[o[0]]).map(o=>[o[1],o[2],A.filter(x=>xMatch(x,{...EX,...o[2]})).length]).filter(o=>o[2]);
 return `<div class="empty"><h2>Rien de ce type pour l'instant</h2><p>${O.length?"Retirez un seul filtre :":"Essayez une autre combinaison."}</p><div class="acts2" style="justify-content:center">${O.map(o=>`<button class="btn sm" data-drop="${esc(JSON.stringify(o[1]))}">Sans ${esc(o[0])} (${o[2]})</button>`).join("")}</div></div>`}
function bindIdeas(root){
 root.querySelectorAll("[data-xo]").forEach(b=>b.onclick=()=>{const x=xAll().find(y=>y.id===b.closest("[data-x]").dataset.x);x&&openIdea(x)});
 root.querySelectorAll("[data-xw]").forEach(b=>b.onclick=()=>toggleWish(b.dataset.xw));
}
function toggleWish(id){return whenReady("wish",()=>{const on=S.wish.some(w=>w.id===id),p="wish/"+id;return(on?del(p):put(p,{id,at:today()})).then(r=>{if(r&&dlg.open){const b=dlg.querySelector(`[data-xw="${CSS.escape(id)}"]`);if(b){b.classList.toggle("on",!on);b.setAttribute("aria-pressed",String(!on))}}return r})})}
function xSurprise(prev){const L=xAll().filter(x=>xMatch(x,EX)&&x.id!==prev);if(L.length)openIdea(L[Math.floor(Math.random()*L.length)],true)}

function openIdea(x,rnd){
 const t=trip(),law=xLaw(x),st=x.steps.split("·").map(s=>s.trim()).filter(Boolean),nt=t?nightsOf(planCombo(t)||t.combos[0]):0,fits=t&&x.dur.some(d=>{const n=XD.find(k=>k[0]===d)[3];return nt>=n*.6&&nt<=n*1.4});
 const dup=t&&S.dests.find(d=>d.name===x.name||d.idea===x.id);
 openDlg(`<div class="sheetart art">${pic(x)}</div><div class="dh"><h2 tabindex="-1" autofocus style="outline:0">${esc(x.name)}</h2><span class="note">${esc(x.country)}</span>${xHeart(x)}${xBtn}</div><div class="dbody">
 <p class="xlead">${esc(x.line)}</p>
 <div class="xtags">${[...XD.filter(d=>x.dur.includes(d[0])),...XM.filter(d=>x.modes.includes(d[0])),...XG.filter(d=>x.goals.includes(d[0]))].map(d=>`<span class="bdg">${esc(d[1])}</span>`).join("")}</div>
 ${law?`<div class="gapb"><p>${law===2?"<b>L'homosexualité y est interdite par la loi.</b> À peser avant de partir, et à revérifier : la loi peut changer.":"<b>Légal, mais la discrétion est conseillée</b> en public, surtout hors des grandes villes."}</p></div>`:""}
 ${st.length?`<div><span class="lab">Un itinéraire possible${st.length>1?", en nuits":""}</span><ol class="xst">${st.map(s=>{const k=/^(.*\S)\s+(\d+)$/.exec(s);return k?`<li><span>${esc(k[1])}</span><b>${k[2]}</b></li>`:`<li><span>${esc(s)}</span></li>`}).join("")}</ol></div>`:""}
 <div><span class="lab">Les bons mois</span><div class="xyr" role="img" aria-label="${esc(monTxt(x.mon))}">${MON.map((k,i)=>`<i class="${x.mon.includes(i+1)?"on":""}">${k[0].toUpperCase()}</i>`).join("")}</div></div>
 <div class="xfacts"><div><span class="lab">Sur place, à deux</span><b>${XL[x.lvl]} par jour</b></div><div><span class="lab">Le trajet</span><b>${x.h?`environ ${String(x.h).replace(".",",")} h de vol depuis Paris`:"possible sans avion"}</b></div></div>
 ${linksHTML([["Voir des photos",photosQ(x)],["Voir la carte",mapsQ(plain(x.name)+" "+x.country)],["Conseils officiels du pays","https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/"]])}
 <p class="note">Fiche de repérage : rien n'y est un prix relevé.${t&&!dup&&!fits?` Votre voyage « ${esc(t.name)} » dure ${nt} nuits : cette idée est pensée pour ${esc(xDur(x).toLowerCase())}.`:""}</p>
 ${x.src?`<button type="button" class="btn ghost sm danger" id="xrm" style="justify-self:start">Retirer du catalogue</button>`:""}</div>
 <div class="df">${rnd?`<button type="button" class="btn" id="xnx">Une autre</button>`:""}${t&&(fits||dup)?`<button type="button" class="btn" id="xadd"${dup?" disabled":""}>${dup?"Déjà dans "+esc(t.name):"Ajouter à "+esc(t.name)}</button>`:""}<button type="button" class="btn pri" id="xnew">En faire un voyage</button></div>`,dl=>{
  dl.querySelectorAll("[data-xw]").forEach(b=>b.onclick=()=>toggleWish(x.id));
  const nx=dl.querySelector("#xnx");nx&&(nx.onclick=()=>xSurprise(x.id));
  const ad=dl.querySelector("#xadd");ad&&!dup&&(ad.onclick=()=>addIdea(t,x));
  const rm=dl.querySelector("#xrm");rm&&(rm.onclick=()=>{closeDlg();del("atlas/"+x.id).then(r=>r&&toast("Idée retirée",0,()=>put("atlas/"+x.id,x)))});
  dl.querySelector("#xnew").onclick=()=>newTrip(null,tripFrom(x))});
}
/* an idea becomes a destination of a trip: everything except prices, which stay to be found */
const ideaDest=x=>({id:"x-"+x.id.slice(0,40),idea:x.id,name:x.name,country:x.country,kind:x.kind,lat:x.lat,lng:x.lng,iata:x.iata,route:x.steps?x.steps+" (en nuits)":"",warn:xLaw(x)===2?"L'homosexualité y est interdite par la loi.":"",notes:x.line,sc:{},fl:{},est:{fl:true,car:true},votes:{},tag:1,created:Date.now()});
async function addIdea(t,x){const d=ideaDest(x);if(await put(`trips/${t.id}/dests/${d.id}`,d)===false)return;closeDlg();
 if(!sample){toast(x.name+" ajoutée dans Rêver");return}
 openDlg(`<div class="dh"><h2>Ajoutée dans Rêver</h2>${xBtn}</div><div class="dbody"><p style="margin:0">Il manque les prix de ${esc(x.name)} pour vos dates. Claude peut les estimer maintenant, en attendant de vrais relevés.</p><div data-busy></div></div><div class="df"><button class="btn" data-close>Plus tard</button><button class="btn pri" id="xes">Estimer les prix</button></div>`,dl=>{dl.querySelector("#xes").onclick=async e=>{e.target.disabled=true;
  const v=await claudeDest(t,x.name+", "+x.country);if(!v){e.target.disabled=false;return}
  const keep={...v};for(const k of["name","country","kind","notes","lat","lng","iata"])if(d[k])delete keep[k];if(d.route)keep.route=v.route?v.route:d.route;keep.warn=[d.warn,v.warn].filter(Boolean).join(" ");delete keep.votes;
  if(await patch(`trips/${t.id}/dests/${d.id}`,keep)===false){e.target.disabled=false;return}closeDlg();go("rever");toast("Prix estimés par Claude : à vérifier avant de réserver.",5000)}})}
/* dates: the next good month, far enough ahead, starting on a Saturday */
function tripFrom(x){const D=XD.find(d=>d[0]===(x.dur.includes(EX.dur)?EX.dur:x.dur[0]))||XD[1],n=D[3],min=addD(today(),n<=4?21:n<=9?45:75);let s=min;
 for(let i=0;i<13;i++){const d=pd(min);d.setDate(1);d.setMonth(d.getMonth()+i);if((x.mon.length&&!x.mon.includes(d.getMonth()+1))||(+EX.month&&x.mon.includes(+EX.month)&&d.getMonth()+1!==+EX.month))continue;const a=iso(d)<min?min:iso(d);s=a;break}
 while(pd(s).getDay()!==6)s=addD(s,1);
 return{name:x.name,start:s,end:addD(s,n),cap:Math.min(12000,Math.max(300,Math.round((XLMID[x.lvl]*n+x.h*110)/50)*50)),notes:x.line,idea:x.id,research:false,moods:[]}}

async function xClaude(){
 if(exBusy||!sample)return;exBusy=true;render();const have=xAll(),near=have.filter(x=>xMatch(x,{...EX,month:0,lvl:0,safe:false})).map(x=>x.name).slice(0,70);
 const v=await askJSON(`Tu proposes des idées de voyages à deux personnes qui partent de l'ouest de la France ou de Paris.
Type de voyage cherché : ${xPhrase()}.${EX.safe?" N'inclus aucun pays où l'homosexualité est interdite par la loi.":""}
Idées déjà connues, à ne pas reprendre : ${near.join(" ; ")||"aucune"}.
Propose 8 idées différentes, concrètes et réalistes, dont au moins quatre peu connues. Ne cite aucun prix précis.
Codes. Durées : ${XD.map(d=>d[0]+"="+d[1]).join(", ")}. Modes : ${XM.map(d=>d[0]+"="+d[1]).join(", ")}. Buts : ${XG.map(d=>d[0]+"="+d[1]).join(", ")}.
Réponds uniquement en JSON : {"ideas":[{"name":"nom court du voyage","country":"pays, en français","kind":"${Object.keys(KINDS).join("|")}","lat":latitude,"lng":longitude,"iata":"code de l'aéroport le plus pratique ou vide","dur":["codes"],"modes":["codes"],"goals":["codes"],"mon":[numéros des bons mois],"lvl":dépense sur place par jour à deux, de 1 (moins de 80 €) à 4 (plus de 200 €),"h":heures de vol depuis Paris ou 0 si on y va sans avion,"line":"une phrase simple qui donne envie","steps":"Étape 2 · Étape 3 (nuits par étape)"}]}`,"");
 exBusy=false;const ids=new Set(have.map(x=>x.id)),N=(v?.ideas||[]).slice(0,8).filter(a=>a&&a.name).map(a=>xIdea({...a,id:"",src:"claude"})).filter(x=>x.id&&!ids.has(x.id)&&x.dur.length&&x.modes.length&&x.goals.length&&(!EX.safe||xLaw(x)<2));
 if(!N.length){render();if(v)toast("Rien de vraiment nouveau cette fois : changez un filtre et réessayez.",5000);return}
 if(await allOk(N.map(x=>put("atlas/"+x.id,x)))){const k=N.filter(x=>xMatch(x,EX)).length;toast(`${N.length} idée${N.length>1?"s":""} ajoutée${N.length>1?"s":""} au catalogue${k<N.length?`, dont ${k} dans cette sélection`:""}`,4500)}render()}
