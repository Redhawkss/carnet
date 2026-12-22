
/* ---------- explore: trip ideas sorted by type (how long × how × what for) ---------- */
/* The catalogue is app/src/atlas.txt, written by hand: seasons, routes and spending levels are bearings, never read prices.
   Ideas found by Claude from this screen are kept in the collection "atlas"; the hearts in "wish". */
const XD=[["W","Week-end","Un week-end",3,"2 à 4 nuits"],["S","Une semaine","Une semaine",7,"5 à 9 nuits"],["2","Deux semaines","Deux semaines",14,"10 à 16 nuits"],["3","Trois semaines","Trois semaines",21,"17 à 24 nuits"],["M","Un mois","Un mois",30,"4 à 6 semaines"],["G","Deux mois et plus","Deux mois ou plus",60,"2 mois et plus"]];
const XM=[["t","En train","en train"],["r","Roadtrip","en roadtrip"],["v","À vélo","à vélo"],["p","À pied","à pied"],["b","Îles et bateau","d'île en île ou en bateau"],["f","Une seule base","sans changer de base"],["u","Bus et transports","en bus et transports locaux"]];
const XG=[["R","Se ressourcer","se ressourcer"],["V","Visiter","visiter"],["C","Découvrir une culture","découvrir une culture"],["U","La ville","vivre la ville"],["K","La campagne","profiter de la campagne"],["M","La mer","être au bord de la mer"],["H","La montagne","prendre l'air de la montagne"],["N","La nature sauvage","voir la nature sauvage"],["G","Bien manger","bien manger"]];
const XS=[["1","Petit budget",.65],["2","Équilibré",1],["3","Confort",1.7]];
/* countries where same-sex relations are a crime nationwide (76 Crimes, November 2026; Indonesia only in some provinces) */
const LAW_NO=new Set("Algérie,Burkina Faso,Burundi,Cameroun,Tchad,Comores,Égypte,Érythrée,Eswatini,Éthiopie,Gambie,Ghana,Guinée,Kenya,Liberia,Libye,Malawi,Mali,Mauritanie,Maroc,Niger,Nigeria,Sénégal,Sierra Leone,Somalie,Soudan du Sud,Soudan,Tanzanie,Togo,Tunisie,Ouganda,Zambie,Zimbabwe,Afghanistan,Bangladesh,Brunei,Iran,Irak,Koweït,Liban,Malaisie,Maldives,Birmanie,Myanmar,Oman,Pakistan,Qatar,Arabie saoudite,Sri Lanka,Syrie,Turkménistan,Émirats arabes unis,Ouzbékistan,Yémen,Grenade,Guyana,Jamaïque,Saint-Vincent-et-les-Grenadines,Kiribati,Papouasie-Nouvelle-Guinée,Samoa,Îles Salomon,Tonga,Tuvalu".split(","));
const LAW_LOW=new Set("Géorgie,Arménie,Turquie,Kirghizistan,Kazakhstan,Indonésie,Jordanie,Bulgarie,Roumanie,Hongrie,Bosnie-Herzégovine,Macédoine du Nord,Albanie,Serbie,Namibie,Botswana,Mongolie,Maurice,Russie,Biélorussie".split(","));
const slug=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const xMonths=s=>[...new Set(String(s).split(",").flatMap(p=>{const[a,b]=p.split("-").map(Number),r=[];for(let i=a;i<=(b||a);i++)if(i>=1&&i<=12)r.push(i);return r}))].sort((a,b)=>a-b);
const pick=(v,L)=>[...new Set(Array.isArray(v)?v.map(String):String(v||"").split(","))].map(x=>x.trim()).filter(x=>L.some(l=>l[0]===x));
function xIdea(a){return{id:a.id||slug(a.name),name:str(a.name,80),country:str(a.country,60),kind:KINDS[a.kind]?a.kind:guessKind(a.name||"",a.country||""),lat:num(a.lat)||"",lng:num(a.lng)||"",iata:/^[A-Z]{3}$/.test(a.iata||"")?a.iata:"",dur:pick(a.dur,XD),modes:pick(a.modes,XM),goals:pick(a.goals,XG),mon:Array.isArray(a.mon)?a.mon.map(Number).filter(x=>x>=1&&x<=12):xMonths(a.mon),mu:Math.max(.3,Math.min(4,num(a.mu)||1)),tr:Math.max(0,Math.min(4000,Math.round(num(a.tr)))),ex:Math.max(0,Math.min(3000,Math.round(num(a.ex)))),who:(w=>w.length?w:["s","c","a","f"])(pick(a.who,[["s"],["c"],["a"],["f"]])),h:Math.max(0,Math.min(40,num(a.h))),line:str(a.line,240),steps:str(a.steps,300),src:a.src||""}}
const ATLAS=ATLAS_TXT.split("\n").filter(l=>l&&l[0]!=="#").map(l=>{const[name,country,kind,ll,iata,dur,modes,goals,mon,mu,h,line,steps,tr,ex,who]=l.split("|"),[lat,lng]=ll.split(",");return xIdea({name,country,kind,lat,lng,iata,dur,modes,goals,mon,mu,h,line,steps,tr,ex,who})});
{const n={};for(const x of ATLAS){const L=plGroup(x.kind,x),k=L[0],i=n[k]=(n[k]??-1)+1;PLX[x.id]=[L[i%L.length],Math.floor(i/L.length)&1]}}
const XBASE=new Set(ATLAS.map(x=>x.id));
const xAll=()=>[...ATLAS,...S.atlas.filter(a=>a&&a.name&&!XBASE.has(a.id)).map(a=>xIdea(a))];
const xLaw=x=>LAW_NO.has(x.country)?2:LAW_LOW.has(x.country)?1:0;
const wished=x=>S.wish.some(w=>w.id===x.id);
function monTxt(L){if(L.length>=12)return"toute l'année";const has=new Set(L),out=[];for(const m of L){const p=m===1?12:m-1;if(has.has(p))continue;let e=m;while(has.has(e%12+1))e=e%12+1;out.push(e===m?MON[m-1]:MON[m-1]+"–"+MON[e-1])}return out.join(", ")}
/* ---- a first idea of the budget, everything included ----
   Per day: the country's average (pays.txt, per person sharing a room) × the idea's own factor × the chosen comfort,
   split 45 % nights, 30 % meals, 15 % getting around, 10 % visits. Then the group: rooms, children, cars. */
const PAYS=Object.fromEntries(PAYS_TXT.split("\n").map(l=>{const[n,d,c,k]=l.split("|");return[n,{d:+d,car:+c,ok:k==="1"}]}));
const XN=Object.fromEntries(XD.map(d=>[d[0],d[3]])),xNd=x=>XN[x.dur.includes(EX.dur)?EX.dur:x.dur[0]]||7,xMd=x=>x.modes.includes(EX.mode)?EX.mode:x.modes[0];
const trGuess=h=>!h?140:h<=2?190:h<=3?260:h<=5?400:h<=8?600:h<=12?830:h<=16?980:1330;
const nice=v=>v<1000?Math.round(v/10)*10:Math.round(v/50)*50;
/* by one's own car from Paris: about 0.21 € per km there and back (6.5 l at 1.90 € and tolls), 0.28 € for a van */
const kmParis=x=>{const q=Math.PI/180;return 1.25*6371*Math.hypot((x.lng-2.35)*q*Math.cos((x.lat+48.85)/2*q),(x.lat-48.85)*q)};
const isVan=x=>/\bvan\b/i.test(x.name);
/* nights in Europe by month: Kayak gives about -27 % in the cheapest month (January) and +29 to +39 % in the dearest (August);
   the months between are interpolated. Mountains have two seasons, so they are left alone. */
const MOIS_X=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const SEA=[.75,.8,.85,.95,1.05,1.15,1.3,1.35,1.1,.95,.8,.9];
const xSea=(x,m)=>m>=1&&m<=12&&x.kind!=="montagne"&&x.lat>34&&x.lng>-32&&x.lng<45?SEA[m-1]:1;
/* regions under tension at the end of 2026: a reminder, never a verdict */
const TENSE=new Set(["Oman","Jordanie","Égypte"]);
function xCost(x,n=xNd(x),p=EX.party,std=EX.std,mo=+EX.month){
 const C=PAYS[x.country]||{d:100,car:50},L=(XS.find(s=>s[0]===String(std))||XS[1])[2],day=C.d*x.mu*L,md=xMd(x),A=pAd(p),K=pKid(p),cars=pCars(p),long=md==="f"&&n>=28?.65:n>=28?.8:n>=17?.92:1;
 const van=isVan(x),own=x.h===0&&md==="r",tr0=x.tr||trGuess(x.h),fare=x.h?tr0*(A+K):tr0*(A+.5*K);
 /* by road without a flight: the cheaper of the train and one's own car, two people paying for its fuel and tolls */
 const tr=(van&&own?kmParis(x)*2*.28*cars:own?Math.min(fare,kmParis(x)*2*.21*cars):fare)+x.ex*(A+.8*K);
 const sea=xSea(x,mo),nu=n*day*.9*sea*(van?.5:1)*long*(p.t==="solo"?.85:Math.min(pHot(p),pBnb(p)*1.05)),re=n*day*.3*(A+.6*K);
 const go=md==="r"?cars*n*(van?35+95*Math.pow(Math.max(1,n/7),-.2):(own?27:22)+(own?0:C.car*Math.pow(Math.max(1,n/7),-.2)*(L>1?1.2:1))):md==="v"?n*14*(A+.6*K):n*day*(md==="p"?.05:md==="b"?.2:.15)*(A+.5*K),vi=n*day*.1*(A+.5*K);
 const t=tr+nu+re+go+vi;return{sea,n,md,heads:A+K,tr,nu,re,go,vi,t,ok:!!C.ok,lo:nice(t*(C.ok?.85:.8)),hi:nice(t*(C.ok?1.25:1.35)),pp:t/(A+K)}}
const xDur=x=>{const L=XD.filter(d=>x.dur.includes(d[0]));return L.length?L.length===1?L[0][1]:L[0][1]+" à "+L[L.length-1][1].toLowerCase():""};
const xMode=x=>x.modes.map(m=>XM.find(k=>k[0]===m)[1]).slice(0,2).join(", ").toLowerCase();

const EXDEF={dur:"",mode:"",goals:[],month:0,max:0,std:"2",party:normParty(null,2),nofly:false,safe:true,fav:false,sort:"day"};
let EX={...EXDEF},exN=24,exBusy=false;
try{const v=JSON.parse(lsGet("carnet.ex","{}"));EX={...EXDEF,...v,goals:pick(v.goals||[],XG),party:normParty(v.party,2),max:Math.max(0,num(v.max)),std:XS.some(s=>s[0]===String(v.std))?String(v.std):"2"}}catch(e){}
const setEx=p=>{Object.assign(EX,p);exN=24;lsSet("carnet.ex",JSON.stringify(EX));render()};
/* one test per filter, so each chip can say how many ideas it would leave */
const XT={dur:(x,v)=>!v||x.dur.includes(v),mode:(x,v)=>!v||x.modes.includes(v),goals:(x,v)=>v.every(g=>x.goals.includes(g)),month:(x,v)=>!+v||x.mon.includes(+v),max:(x,v,g)=>!+v||xCost(x,XN[x.dur.includes(g.dur)?g.dur:x.dur[0]]).pp<=+v,who:x=>x.who.includes(EX.party.t[0]),nofly:(x,v)=>!v||x.h===0,safe:(x,v)=>!v||xLaw(x)<2,fav:(x,v)=>!v||wished(x)};
const xMatch=(x,f)=>Object.keys(XT).every(k=>XT[k](x,f[k],f));
/* a fresh order every day, the same all day long */
const xRank=x=>{let h=0;for(const c of x.id+today())h=(h*33^c.charCodeAt(0))>>>0;return h};
const xSort=L=>[...L].sort(EX.sort==="near"?(a,b)=>a.h-b.h||xRank(a)-xRank(b):EX.sort==="cheap"?(a,b)=>xCost(a).t-xCost(b).t:(a,b)=>xRank(a)-xRank(b));
/* what stays when the type of trip changes: who travels, how comfortably, and the safety choice */
const xKeep=()=>({safe:EX.safe,party:EX.party,std:EX.std});
const xActive=()=>!!(EX.dur||EX.mode||EX.goals.length||+EX.month||+EX.max||EX.nofly||EX.fav);
const joinEt=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" et "+L[L.length-1];
function xPhrase(f=EX){const d=XD.find(x=>x[0]===f.dur),m=XM.find(x=>x[0]===f.mode),g=XG.filter(x=>(f.goals||[]).includes(x[0])).map(x=>x[2]);
 return (f.fav?"Nos envies : ":"")+(d?d[2]:"Un voyage")+(m?" "+m[2]:"")+(g.length?", pour "+joinEt(g):"")+(+f.month?", en "+MOIS_X[f.month-1]:"")+(+f.max?`, à moins de ${eur(f.max)} par personne`:"")+(f.nofly?", sans avion":"")}
const SHELVES=[["Week-end en train",{dur:"W",mode:"t"}],["Un week-end pour souffler",{dur:"W",goals:["R"]}],["Roadtrip d'une semaine",{dur:"S",mode:"r"}],["Une semaine au bord de la mer",{dur:"S",goals:["M"]}],["Une semaine sans avion",{dur:"S",nofly:true}],["À vélo",{mode:"v"}],["Deux semaines pour découvrir une culture",{dur:"2",goals:["C"]}],["Marcher plusieurs jours",{mode:"p",goals:["H"]}],["Trois semaines de nature sauvage",{dur:"3",goals:["N"]}],["Un mois, une seule base",{dur:"M",mode:"f"}],["Deux mois et plus : le grand voyage",{dur:"G"}]];

const xHeart=x=>`<button class="xh${wished(x)?" on":""}" data-xw="${esc(x.id)}" aria-pressed="${wished(x)}" aria-label="Garder dans nos envies : ${esc(x.name)}">${ic("heart")}</button>`;
const xCard=x=>`<article class="xc" data-x="${esc(x.id)}"><button class="xo" data-xo><span class="art">${pic(x)}<span class="xn"><b>${esc(x.name)}</b><small>${esc(x.country)}</small></span></span><span class="xb">${(c=>`<span class="xp6"><b>≈ ${eur(nice(c.t))}</b> ${esc(pShort(EX.party))}, ${c.n} nuits</span>`)(xCost(x))}<span class="xl">${esc(x.line)}</span>${x.src?`<span class="xm">Trouvée par Claude</span>`:""}</span></button>${xHeart(x)}</article>`;

function vExplore(){
 const m=$("#main"),A=xAll(),L=xSort(A.filter(x=>xMatch(x,EX))),act=xActive(),cnt=p=>A.reduce((n,x)=>n+(xMatch(x,{...EX,...p})?1:0),0),far=A.filter(x=>!x.who.includes(EX.party.t[0])).length,hid=EX.safe?A.filter(x=>xLaw(x)===2&&xMatch(x,{...EX,safe:false})).length:0;
 const extra=[+EX.month,+EX.max,EX.nofly,EX.fav,!EX.safe].filter(Boolean).length;
 /* a redraw keeps every sideways row where it was */
 const xk=e=>e.getAttribute("aria-labelledby")||e.getAttribute("aria-label"),pos=[...m.querySelectorAll(".xchips,.xrow")].map(e=>[xk(e),e.scrollLeft]).filter(p=>p[1]);
 const tok=(k,txt,on)=>`<span role="button" tabindex="0" class="tk${on?" on":""}" data-tk="${k}" aria-haspopup="dialog">${esc(txt)}</span>`,d0=XD.find(d=>d[0]===EX.dur),m0=XM.find(d=>d[0]===EX.mode),g0=XG.filter(d=>EX.goals.includes(d[0])).map(d=>d[2]);
 const cover=(act&&L[0])||A.filter(x=>/^(ile|cote|desert|ville)$/.test(x.kind)&&x.lat<48).sort((a,b)=>xRank(a)-xRank(b))[0];
 m.innerHTML=`<section class="cover xhero" aria-label="Type de voyage"><span class="art">${cover?pic(cover):art("cote","carnet")}</span><div class="hb"><h1 class="vh">Explorer</h1>
 <p class="say">Partir ${tok("who",pTxt(EX.party).replace(/,.*/,""),1)} ${tok("dur",d0?"pour "+d0[2].charAt(0).toLowerCase()+d0[2].slice(1):"le temps qu'on veut",d0)}, ${tok("mode",m0?m0[2]:"peu importe comment",m0)}, ${tok("goals",g0.length?"pour "+joinEt(g0):"pour le plaisir",g0.length)}.</p>
 <div class="acts"><button type="button" class="btn lt" data-tk="more">Mois, budget, confort${extra?` (${extra})`:""}</button><button type="button" class="btn lt" id="xrnd">${ic("spark")}Surprenez-nous</button></div></div></section> ${act?`<div class="xres"><div><h2 id="xph" class="vh">${esc(xPhrase())}</h2><p class="note">${L.length} idée${L.length>1?"s":""}${hid?`<small>${hid} masquée${hid>1?"s":""}, pays où l'homosexualité est interdite</small>`:""}</p></div><div class="acts"><button class="btn ghost sm" id="xclr">Tout effacer</button><label class="srt">Trier par<select class="in" id="xsort">${[["day","sélection du jour"],["near","trajet le plus court"],["cheap","budget"]].map(o=>`<option value="${o[0]}"${EX.sort===o[0]?" selected":""}>${o[1]}</option>`).join("")}</select></label></div></div>
 ${L.length?`<div class="xgrid">${L.slice(0,exN).map(xCard).join("")}</div>${L.length>exN?`<button class="btn more5" id="xmo" style="width:100%">Voir ${Math.min(24,L.length-exN)} idées de plus</button>`:""}`:xEmpty(A)}
 ${sample&&!EX.fav?`<div class="xask">${exBusy?`<div class="ideas busy" role="status"><span class="lo"><i></i><i></i><i></i></span>Claude cherche d'autres idées, 20 à 60 secondes…</div>`:`<div><b>Pas encore la bonne ?</b><span>Claude en propose huit autres du même type. Elles rejoignent votre catalogue.</span></div><button class="btn" id="xai"${busy?" disabled":""}>${ic("spark")}Chercher d'autres idées</button>`}</div>`:""}`
 :`<div class="xres"><div><h2>Des idées pour commencer</h2><p class="note">${A.length} voyages au catalogue, une sélection différente chaque jour.</p></div><div class="acts">${S.wish.length?`<button class="btn sm" id="xfav">${ic("heart")}Nos envies (${S.wish.length})</button>`:""}</div></div>
 ${SHELVES.map(([ti,f],i)=>{const F={...EXDEF,...xKeep(),...f},R=[...A.filter(x=>xMatch(x,F))].sort((a,b)=>xRank(a)-xRank(b));return R.length?`<section class="xs"><div class="xsh"><h3>${esc(ti)}</h3><button class="btn ghost sm" data-sh="${i}" aria-label="Tout voir : ${esc(ti)}">Tout voir (${R.length})</button></div><div class="xrow" tabindex="0" role="region" aria-label="${esc(ti)}">${R.slice(0,8).map(xCard).join("")}</div></section>`:""}).join("")}`}
 <p class="note xnote">Budgets tout compris (trajet, nuits, repas, sur place), estimés avec les prix de fin 2026, au départ de Paris.${+EX.month?"":" Choisissez un mois pour tenir compte de la saison sur les nuits en Europe."} Prévoyez jusqu'à 25 % de plus en haute saison ou si vous réservez tard, 35 % là où le coût de la vie n'a pas pu être recoupé.${far?` ${far} idée${far>1?"s":""} peu adaptée${far>1?"s":""} ${esc(EX.party.t==="solo"?"en solo":EX.party.t==="amis"?"à un groupe d'amis":EX.party.t==="famille"?"à une famille":"à un couple")} ne s'affiche${far>1?"nt":""} pas.`:""} Les paysages sont des images composées, pas des photos des lieux.</p>`;
 for(const e of m.querySelectorAll(".xchips,.xrow")){const p=pos.find(q=>q[0]===xk(e));if(p)e.scrollLeft=p[1]}
 /* the words are spans, so that the sentence wraps like a sentence; they answer the keyboard like buttons */
 m.querySelectorAll("[data-tk]").forEach(b=>{b.onclick=()=>xSheet(b.dataset.tk);if(b.tagName==="SPAN")b.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();xSheet(b.dataset.tk)}}});
 const on=(id,fn)=>{const e=$(id);e&&(e.onclick=fn)};
 on("#xclr",()=>setEx({...EXDEF,...xKeep(),sort:EX.sort}));on("#xfav",()=>setEx({fav:true}));on("#xmo",()=>{exN+=24;render()});on("#xai",()=>xClaude());
 on("#xrnd",()=>xSurprise());const so=$("#xsort");so&&(so.onchange=()=>setEx({sort:so.value}));
 m.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>{setEx({...EXDEF,...xKeep(),...SHELVES[+b.dataset.sh][1]});$("#xph")?.scrollIntoView?.({block:"center"})});
 m.querySelectorAll("[data-drop]").forEach(b=>b.onclick=()=>setEx(JSON.parse(b.dataset.drop)));
 bindIdeas(m);
}
/* one word of the sentence opens one sheet: a single choice closes it, several choices and numbers wait for "voir" */
function xSheet(k){const n=p=>xAll().filter(x=>xMatch(x,{...EX,...p})).length;
 const seen=()=>{const c=n({});return c?`Voir ${c>1?"les "+c+" idées":"l'idée"}`:"Aucune idée de ce type"},foot=`<div class="df"><button type="button" class="btn pri" data-close id="xgo">${seen()}</button></div>`;
 const list=(O,on,val)=>`<div class="xchips" role="group" aria-label="Choix">${O.map(o=>{const s=on(o[0]),c=n(val(o[0],s));return `<button type="button" class="opt${s?" on":""}" data-k="${k}" data-c="${o[0]}" aria-pressed="${s}"${!s&&!c?" disabled":""}><span>${esc(o[1])}</span><small>${c}</small></button>`}).join("")}</div>`;
 const head=t=>`<div class="dh"><h2 tabindex="-1" style="outline:0">${t}</h2>${xBtn}</div>`,one=(t,O)=>head(t)+`<div class="dbody">${list(O,v=>EX[k]===v,v=>({[k]:v}))}${EX[k]?`<button type="button" class="btn ghost" data-k="${k}" data-c="">Peu importe</button>`:""}</div>`;
 const html={dur:()=>one("Combien de temps ?",XD),mode:()=>one("Comment ?",XM),
  goals:()=>head("Pour quoi faire ?")+`<div class="dbody"><p class="note">Plusieurs envies possibles.</p>${list(XG,v=>EX.goals.includes(v),(v,s)=>({goals:s?EX.goals:[...EX.goals,v]}))}</div>`+foot,
  who:()=>head("Qui part ?")+`<div class="dbody"><div id="ptyX"></div></div>`+foot,
  more:()=>head("Mois, budget, confort")+`<div class="dbody"><div class="xmf">
  <label class="fld"><span>Quand ?</span><select id="xmon"><option value="0">N'importe quand</option>${MON.map((x,i)=>`<option value="${i+1}"${+EX.month===i+1?" selected":""}>${x}</option>`).join("")}</select></label>
  <label class="fld"><span>Budget maximum par personne</span><select id="xmax"><option value="0">Peu importe</option>${[400,600,800,1200,1800,2500,4000,6000].map(v=>`<option value="${v}"${+EX.max===v?" selected":""}>${eur(v)}, tout compris</option>`).join("")}</select></label>
  <label class="fld"><span>Niveau de confort</span><select id="xstd">${XS.map(s=>`<option value="${s[0]}"${EX.std===s[0]?" selected":""}>${s[1]}</option>`).join("")}</select></label></div>
  <div><label class="chk"><input type="checkbox" data-xk="nofly"${EX.nofly?" checked":""}>Sans avion</label>
  <label class="chk"><input type="checkbox" data-xk="fav"${EX.fav?" checked":""}>Nos envies seulement (${S.wish.length})</label>
  <label class="chk"><input type="checkbox" data-xk="safe"${EX.safe?" checked":""}>Masquer les pays où l'homosexualité est interdite</label></div></div>`+foot}[k]();
 openDlg(html,dl=>{const q=s=>dl.querySelector(s),upd=p=>{setEx(p);const b=q("#xgo");b&&(b.textContent=seen())};
  dl.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const c=b.dataset.c;if(k==="goals"){setEx({goals:EX.goals.includes(c)?EX.goals.filter(g=>g!==c):[...EX.goals,c]});xSheet(k)}else{setEx({[k]:EX[k]===c?"":c});closeDlg()}});
  const pb=q("#ptyX");pb&&partyBox(pb,EX.party,p=>upd({party:p}));
  for(const[id,f]of[["#xmon",v=>({month:+v})],["#xmax",v=>({max:+v})],["#xstd",v=>({std:v})]]){const e=q(id);e&&(e.onchange=()=>upd(f(e.value)))}
  dl.querySelectorAll("[data-xk]").forEach(c=>c.onchange=()=>upd({[c.dataset.xk]:c.checked}))})}
/* nothing left: say which single filter to loosen, and what it gives back */
function xEmpty(A){const O=[["dur","la durée",{dur:""}],["mode","le mode",{mode:""}],["month","le mois",{month:0}],["max","le budget maximum",{max:0}],["nofly","« sans avion »",{nofly:false}],["fav","« nos envies »",{fav:false}],...EX.goals.map(g=>["goals","« "+XG.find(x=>x[0]===g)[1].toLowerCase()+" »",{goals:EX.goals.filter(y=>y!==g)}])]
  .filter(o=>o[0]==="goals"||EX[o[0]]).map(o=>[o[1],o[2],A.filter(x=>xMatch(x,{...EX,...o[2]})).length]).filter(o=>o[2]);
 return `<div class="empty"><h2>Rien de ce type pour l'instant</h2><p>${O.length?"Retirez un seul filtre :":"Essayez une autre combinaison."}</p><div class="acts2" style="justify-content:center">${O.map(o=>`<button class="btn sm" data-drop="${esc(JSON.stringify(o[1]))}">Sans ${esc(o[0])} (${o[2]})</button>`).join("")}</div></div>`}
function bindIdeas(root){
 root.querySelectorAll("[data-xo]").forEach(b=>b.onclick=()=>{const x=xAll().find(y=>y.id===b.closest("[data-x]").dataset.x);x&&openIdea(x)});
 root.querySelectorAll("[data-xw]").forEach(b=>b.onclick=()=>toggleWish(b.dataset.xw));
}
function toggleWish(id){return whenReady("wish",()=>{const on=S.wish.some(w=>w.id===id),p="wish/"+id;return(on?del(p):put(p,{id,at:today()})).then(r=>{if(r&&dlg.open){const b=dlg.querySelector(`[data-xw="${CSS.escape(id)}"]`);if(b){b.classList.toggle("on",!on);b.setAttribute("aria-pressed",String(!on))}}return r})})}
function xSurprise(prev){const L=xAll().filter(x=>xMatch(x,EX)&&x.id!==prev);if(L.length)openIdea(L[Math.floor(Math.random()*L.length)],true)}

function openIdea(x,rnd){
 const t=trip(),law=xLaw(x),c=xCost(x),st=x.steps.split("·").map(s=>s.trim()).filter(Boolean),nt=t?nightsOf(planCombo(t)||t.combos[0]):0,fits=t&&x.dur.some(d=>{const n=XD.find(k=>k[0]===d)[3];return nt>=n*.6&&nt<=n*1.4});
 const dup=t&&S.dests.find(d=>d.name===x.name||d.idea===x.id);
 openDlg(`<div class="shb">${xHeart(x)}${xBtnO}</div><div class="sheetart art tall">${pic(x)}<div class="xn"><h2 tabindex="-1" autofocus style="outline:0">${esc(x.name)}</h2><small>${esc(x.country)}</small></div></div><div class="dbody">
 <p class="xlead">${esc(x.line)}</p>
 <div class="xtags">${[...XD.filter(d=>x.dur.includes(d[0])),...XM.filter(d=>x.modes.includes(d[0])),...XG.filter(d=>x.goals.includes(d[0]))].map(d=>`<span class="bdg">${esc(d[1])}</span>`).join("")}</div>
 ${TENSE.has(x.country)?`<div class="gapb"><p><b>Région sous tension fin 2026.</b> Lisez les conseils officiels avant de réserver, et prenez des billets remboursables ou modifiables.</p></div>`:""}
 ${law?`<div class="gapb"><p>${law===2?"<b>L'homosexualité y est interdite par la loi.</b> À peser avant de partir, et à revérifier : la loi peut changer.":"<b>Légal, mais la discrétion est conseillée</b> en public, surtout hors des grandes villes."}</p></div>`:""}
 <div><span class="lab">Budget estimé, ${esc(pTxt(EX.party))}, ${c.n} nuits, niveau ${esc(XS.find(s=>s[0]===EX.std)[1].toLowerCase())}</span><p class="xbig"><b>${eur(c.lo)} à ${eur(c.hi)}</b>${c.heads>1?` <span>soit environ ${eur(nice(c.pp))} par personne</span>`:""}</p>
 <table class="xcost"><tbody>${[["Trajet",c.tr,x.h?`avion, environ ${String(x.h).replace(".",",")} h depuis Paris`:c.md==="r"?"train ou votre voiture":"train"],["Nuits",c.nu,EX.party.t==="solo"||EX.party.t==="couple"?"une chambre":nS(pRooms(EX.party),"chambre")].map((v,i)=>i===2&&Math.abs(c.sea-1)>.01?`${v}, ${c.sea>1?"+":"−"} ${Math.round(Math.abs(c.sea-1)*100)} % en ${MOIS_X[+EX.month-1]}`:v),["Repas",c.re,"courses et restaurants"],[c.md==="r"?"Voiture":"Se déplacer",c.go,c.md==="r"?(isVan(x)?"location du van et carburant":x.h===0?"carburant, péages, parkings":"location, carburant, parkings")+(pCars(EX.party)>1?`, ${pCars(EX.party)} voitures`:""):c.md==="v"?"location ou entretien des vélos":"transports locaux"],["Visites",c.vi,"et activités"]].map(([l,v,s])=>`<tr><td>${l}<small>${esc(s)}</small></td><td>${eur(nice(v))}</td></tr>`).join("")}</tbody></table>
 ${x.dur.length>1?`<p class="note">Aussi : ${x.dur.filter(d=>XN[d]!==c.n).map(d=>`${XD.find(k=>k[0]===d)[1].toLowerCase()} ≈ ${eur(nice(xCost(x,XN[d]).t))}`).join(" · ")}.</p>`:""}</div>
 ${st.length?`<div><span class="lab">Un itinéraire possible${st.length>1?", en nuits":""}</span><ol class="xst">${st.map(s=>{const k=/^(.*\S)\s+(\d+)$/.exec(s);return k?`<li><span>${esc(k[1])}</span><b>${k[2]}</b></li>`:`<li><span>${esc(s)}</span></li>`}).join("")}</ol>${(k=>!k||k===c.n?"":`<p class="note">${k<c.n?`${c.n-k} nuit${c.n-k>1?"s":""} de plus à placer librement : le budget compte bien ${c.n} nuits.`:`Itinéraire complet en ${k} nuits : pour ${c.n} nuits, gardez-en une partie.`}</p>`)(st.reduce((n,s)=>n+num((/\s(\d+)$/.exec(s)||[])[1]),0))}</div>`:""}
 <div><span class="lab">Les bons mois</span><div class="xyr" role="img" aria-label="${esc(monTxt(x.mon))}">${MON.map((k,i)=>`<i class="${x.mon.includes(i+1)?"on":""}">${k[0].toUpperCase()}</i>`).join("")}</div></div>
 ${linksHTML([["Voir des photos",photosQ(x)],["Voir la carte",mapsQ(plain(x.name)+" "+x.country)],["Conseils officiels du pays","https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/"]])}
 <p class="note">Estimation, pas un prix relevé, revue en décembre 2026${c.ok?"":" (coût de la vie actualisé, non recoupé)"}.${x.h?" Les compagnies annoncent de nouvelles hausses des vols en 2027.":""} Dans un voyage, le carnet ne compte que ce qui dépasse vos dépenses habituelles : les courses n'y sont pas.${t&&!dup&&!fits?` Votre voyage « ${esc(t.name)} » dure ${nt} nuits : cette idée est pensée pour ${esc(xDur(x).toLowerCase())}.`:""}</p>
 ${x.src?`<button type="button" class="btn ghost sm danger" id="xrm" style="justify-self:start">Retirer du catalogue</button>`:""}</div>
 <div class="df">${rnd?`<button type="button" class="btn" id="xnx">Une autre</button>`:""}${t&&(fits||dup)?`<button type="button" class="btn" id="xadd"${dup?" disabled":""}>${dup?"Déjà dans "+esc(t.name):"Ajouter à "+esc(t.name)}</button>`:""}<button type="button" class="btn pri" id="xnew">En faire un voyage</button></div>`,dl=>{
  dl.querySelectorAll("[data-xw]").forEach(b=>b.onclick=()=>toggleWish(x.id));
  const nx=dl.querySelector("#xnx");nx&&(nx.onclick=()=>xSurprise(x.id));
  const ad=dl.querySelector("#xadd");ad&&!dup&&(ad.onclick=()=>addIdea(t,x));
  const rm=dl.querySelector("#xrm");rm&&(rm.onclick=()=>{closeDlg();del("atlas/"+x.id).then(r=>r&&toast("Idée retirée",0,()=>put("atlas/"+x.id,x)))});
  dl.querySelector("#xnew").onclick=()=>newTrip(null,tripFrom(x))});
}
/* an idea becomes a destination of a trip, with the same estimates, marked as such */
function ideaDest(x,t){const C=PAYS[x.country]||{d:100,car:50},L=(XS.find(s=>s[0]===EX.std)||XS[1])[2],day=C.d*x.mu*L,car=xMd(x)==="r",sea=xSea(x,+String(t.start||"").slice(5,7)),fl={},five=v=>Math.max(5,Math.round(v/5)*5);
 for(const c of t.combos){fl[c.id]={};for(const o of t.origins)fl[c.id][o.id]=[(x.tr||trGuess(x.h))+x.ex,1,""]}
 return{id:"x-"+x.id.slice(0,40),idea:x.id,name:x.name,country:x.country,kind:x.kind,lat:x.lat,lng:x.lng,iata:x.iata,route:x.steps?x.steps+" (en nuits)":"",warn:xLaw(x)===2?"L'homosexualité y est interdite par la loi.":"",notes:x.line,sc:{},
  fl,car5:car?five(5*(isVan(x)?95:C.car)):0,hot:five(day*.9*sea),bnb:five(day*.85*sea),men:five(day*.25),camp:five(day*.3),resto:five(day*.38),est:{fl:true,car:true,lod:true,idea:1},flAt:today(),votes:{},tag:1,created:Date.now()}}
async function addIdea(t,x){const d=ideaDest(x,t);if(await put(`trips/${t.id}/dests/${d.id}`,d)===false)return;closeDlg();go("rever");toast(x.name+" ajoutée, avec un budget estimé.",4500)}
/* dates: the next good month, far enough ahead, starting on a Saturday */
function tripFrom(x){const D=XD.find(d=>d[0]===(x.dur.includes(EX.dur)?EX.dur:x.dur[0]))||XD[1],n=D[3],min=addD(today(),n<=4?21:n<=9?45:75);let s=min;
 for(let i=0;i<13;i++){const d=pd(min);d.setDate(1);d.setMonth(d.getMonth()+i);if((x.mon.length&&!x.mon.includes(d.getMonth()+1))||(+EX.month&&x.mon.includes(+EX.month)&&d.getMonth()+1!==+EX.month))continue;const a=iso(d)<min?min:iso(d);s=a;break}
 while(pd(s).getDay()!==6)s=addD(s,1);
 return{name:x.name,start:s,end:addD(s,n),party:EX.party,cap:(c=>Math.min(20000,Math.max(300,Math.ceil((c.t*1.1-c.re*.5)/50)*50)))(xCost(x,n,EX.party,EX.std,+s.slice(5,7))),notes:x.line,idea:x.id,research:false,moods:[]}}

async function xClaude(){
 if(exBusy||!sample)return;exBusy=true;render();const have=xAll(),near=have.filter(x=>xMatch(x,{...EX,month:0,max:0,safe:false})).map(x=>x.name).slice(0,70);
 const v=await askJSON(`Tu proposes des idées de voyages à des personnes qui partent ${pTxt(EX.party)}, depuis l'ouest de la France ou Paris.
Type de voyage cherché : ${xPhrase()}.${EX.safe?" N'inclus aucun pays où l'homosexualité est interdite par la loi.":""}
Idées déjà connues, à ne pas reprendre : ${near.join(" ; ")||"aucune"}.
Propose 8 idées différentes, concrètes et réalistes, dont au moins quatre peu connues. Ne cite aucun prix dans les phrases.
Codes. Durées : ${XD.map(d=>d[0]+"="+d[1]).join(", ")}. Modes : ${XM.map(d=>d[0]+"="+d[1]).join(", ")}. Buts : ${XG.map(d=>d[0]+"="+d[1]).join(", ")}.
Réponds uniquement en JSON : {"ideas":[{"name":"nom court du voyage","country":"pays, en français","kind":"${Object.keys(KINDS).join("|")}","lat":latitude,"lng":longitude,"iata":"code de l'aéroport le plus pratique ou vide","dur":["codes"],"modes":["codes"],"goals":["codes"],"mon":[numéros des bons mois],"mu":coût quotidien par rapport à la moyenne du pays (1 = moyenne, 0.6 = gîtes ou camping, 1.5 = cher),"h":heures de vol depuis Paris ou 0 si on y va sans avion,"tr":prix moyen aller-retour par adulte en euros (avion depuis Paris, ou train),"who":["s solo","c couple","a amis","f famille" : seulement les lettres adaptées],"line":"une phrase simple qui donne envie","steps":"Étape 2 · Étape 3 (nuits par étape)"}]}`,"");
 exBusy=false;const ids=new Set(have.map(x=>x.id)),N=(v?.ideas||[]).slice(0,8).filter(a=>a&&a.name).map(a=>xIdea({...a,id:"",src:"claude"})).filter(x=>x.id&&!ids.has(x.id)&&x.dur.length&&x.modes.length&&x.goals.length&&(!EX.safe||xLaw(x)<2));
 if(!N.length){render();if(v)toast("Rien de vraiment nouveau cette fois : changez un filtre et réessayez.",5000);return}
 if(await allOk(N.map(x=>put("atlas/"+x.id,x)))){const k=N.filter(x=>xMatch(x,EX)).length;toast(`${N.length} idée${N.length>1?"s":""} ajoutée${N.length>1?"s":""} au catalogue${k<N.length?`, dont ${k} dans cette sélection`:""}`,4500)}render()}
