
/* ---------- choose ---------- */
const FIN={};
function vChoose(t){let finals=FIN[t.id]||[];
 const m=$("#main"),cf=cfg(),cap=+t.cap||Infinity,pn=partner(t);
 const ALL=evalAll(t,cf),L=ALL.filter(r=>isLove(t,r.d)).sort(byCost);
 finals=finals.filter(id=>L.some(r=>r.d.id===id));for(const r of [...L.filter(r=>r.d.id===t.chosen),...L]){if(finals.length>=2)break;if(!finals.includes(r.d.id))finals.push(r.d.id)}FIN[t.id]=finals;
 const ch=S.dests.find(d=>d.id===t.chosen),pc=planCost(t),half=pn&&L.some(r=>!theirPick(t,r.d));
 const head=`<div class="ph"><span class="eye">${esc(t.name)}</span><h1>Choisir</h1><p>${pn?`Les destinations que vous gardez, sauf celles que ${esc(who(pn))} a écartées.${half?` ${esc(who(pn))} n'a pas encore tout trié.`:""}`:"Les destinations que vous gardez. Partagez le carnet pour trier à deux."} Touchez-en deux pour les mettre face à face.</p></div>`;
 const chosenCard=ch?`<div class="ch5"><span class="art">${art(ch.kind||guessKind(ch.name,ch.country),ch.name)}</span><div><span class="note">Votre destination</span><b class="ch5-n">${esc(ch.name)}</b><span class="ch5-p">${pc!=null?`${eur(pc)} <small>votre plan, tout compris</small>`:""}</span>${climRow(ch)}</div><a class="btn pri" href="#preparer">Préparer le voyage</a></div>`:"";
 if(L.length<2){m.innerHTML=head+chosenCard+`<div class="empty"><h2>${L.length?"Encore un effort":"Pas encore de coup de cœur"}</h2><p>${L.length?`Seule ${esc(L[0].d.name)} est gardée pour l'instant. Gardez au moins une autre destination pour comparer.`:"Dans Rêver, gardez les destinations qui vous plaisent : elles arrivent ici."}</p><a class="btn pri" href="#rever">Aller trier</a></div>`;return}
 const A=L.find(r=>r.d.id===finals[0]),B=L.find(r=>r.d.id===finals[1]),fullAB=A&&B&&!A.miss.length&&!B.miss.length;
 const row=(lab,a,b,va,vb,hi)=>{let wa="",wb="";if(va!=null&&vb!=null&&va!==vb){const aw=hi?va>vb:va<vb;wa=aw?" w":"";wb=aw?"":" w"}return `<div class="drow"><span class="${wa}">${a}</span><span class="m">${lab}</span><span class="r${wb}">${b}</span></div>`};
 const meter=v=>v?`<span class="mt5" role="img" aria-label="${v} sur 5">${[1,2,3,4,5].map(k=>`<i class="${k<=v?"on":""}"></i>`).join("")}</span>`:"–";
 const side=r=>`<div class="side"><span class="art">${art(r.d.kind||guessKind(r.d.name,r.d.country),r.d.name)}<span class="m5">${pctH(r)}</span></span><div class="hd"><h3>${esc(r.d.name)}</h3><span class="fig" style="font-size:30px">${costT(r)}</span>${r.miss.length?`<span class="note">il manque : ${esc(r.miss.join(", "))}</span>`:""}${isBoth(t,r.d)?`<span class="note">${ic("heart").replace("<svg",'<svg class="hsm"')} gardée à deux</span>`:""}${t.chosen===r.d.id&&pc!=null?'<span class="note">votre plan, tout compris</span>':""}${climRow(r.d)}<span class="note">${r.split||r.mode==="ow"?esc(routeTxt(r))+" · ":""}${esc(cLabel(r.combo))} · ${esc(t.origins.find(o=>o.id===r.o)?.label||"")}</span>${t.chosen===r.d.id?'<span class="pill ok" style="justify-self:start">choisie</span>':`<button class="btn pri sm" data-choose="${esc(r.d.id)}" style="justify-self:start">Choisir ${esc(r.d.name)}</button>`}</div></div>`;
 m.innerHTML=head+chosenCard+`<div class="love" role="group" aria-label="Coups de cœur">${L.map(r=>`<button data-f="${esc(r.d.id)}" aria-pressed="${finals.includes(r.d.id)}"><span class="art">${art(r.d.kind||guessKind(r.d.name,r.d.country),r.d.name)}</span><span><b>${esc(r.d.name)}</b><small>${costT(r)} · ${r.pct==null?noPct(r):r.pct+" % match"}</small></span></button>`).join("")}</div>
 ${A&&B?`<section class="sec" style="margin-top:28px"><div class="duel">${side(A)}<div class="vs">ou</div>${side(B)}</div><div class="card" style="padding:0;margin-top:-1px;border-top-left-radius:0;border-top-right-radius:0">
  ${row("Budget total",costT(A),costT(B),fullAB?A.cost:null,fullAB?B.cost:null)}${row("Par nuit",eur(A.pn),eur(B.pn),fullAB?A.pn:null,fullAB?B.pn:null)}${row("Vol par personne",`${eur(A.p)}${A.dir?" direct":" escale"}`,`${eur(B.p)}${B.dir?" direct":" escale"}`,A.p+(A.dir?0:60),B.p+(B.dir?0:60))}
  ${row("Nuits",A.N,B.N,null,null)}${row("Mer",A.d.sea?A.d.sea+" °C":"–",B.d.sea?B.d.sea+" °C":"–",+A.d.sea||0,+B.d.sea||0,1)}${row("Soleil",A.d.sun?A.d.sun+" h":"–",B.d.sun?B.d.sun+" h":"–",+A.d.sun||0,+B.d.sun||0,1)}${row("Après-midi",A.d.air?A.d.air+" °C":"–",B.d.air?B.d.air+" °C":"–",null,null)}
  ${(t.criteria||[]).map(c=>row(esc(c.label),meter(+A.d.sc?.[c.id]||0),meter(+B.d.sc?.[c.id]||0),+A.d.sc?.[c.id]||0,+B.d.sc?.[c.id]||0,1)).join("")}
  ${row("Match",A.pct==null?"–":A.pct+" %",B.pct==null?"–":B.pct+" %",A.pct,B.pct,1)}</div></section>`:""}
 ${t.combos.length>1?matrix(t,L,cf,cap):""}`;
 m.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{const id=b.dataset.f;if(finals.includes(id))finals=finals.filter(x=>x!==id);else{finals.push(id);if(finals.length>2)finals.shift()}FIN[t.id]=finals;render()});
 m.querySelectorAll("[data-choose]").forEach(b=>b.onclick=()=>chooseDest(t,S.dests.find(d=>d.id===b.dataset.choose)));
}
function matrix(t,L,cf,cap){
 const M=L.map(r=>({d:r.d,c:t.combos.map(c=>best(t,r.d,cf,c.id))}));if(!M.length)return"";
 M.forEach(x=>{const v=x.c.filter(y=>y&&!y.miss.length).map(y=>y.t);x.mn=Math.min(...v);x.mx=Math.max(...v)});
 return `<section class="sec"><h2>Selon les dates</h2><p>Le budget de chaque coup de cœur pour chaque combinaison de dates. Souligné : la moins chère.${t.chosen?" Ce sont les estimations des fiches : votre plan, lui, compte vos étapes et vos prix réels.":""}</p><div class="scroll"><table class="mx"><thead><tr><th>Destination</th>${t.combos.map(c=>`<th>${esc(cLabel(c))}<br><span style="font-weight:400">${nightsOf(c)} nuits</span></th>`).join("")}</tr></thead><tbody>${M.map(x=>`<tr><td><b>${esc(x.d.name)}</b></td>${x.c.map(y=>y?`<td class="${y.t===x.mn?"win":""}${y.t>cap?" hi":""}"><b>${costT(y)}</b><small>${y.mode==="ow"?esc(routeTxt(y))+" · ":""}${esc(y.ap)} ${eur(y.p)}${y.dir?"":" esc."}</small></td>`:"<td>–</td>").join("")}</tr>`).join("")}</tbody></table></div></section>`;
}

/* ---------- prepare ---------- */
const NIGHT={"":"À décider",tente:"Tente",airbnb:"Airbnb",hotel:"Hôtel, pension",ami:"Chez des amis",transport:"Ferry, train de nuit"};
const dayId=s=>"d"+String(s).replace(/-/g,"");
const CATS=["Documents","Réservations","Bagage cabine","Camping","Santé","Voiture","Maison","Sur place"];
const TEMPLATE={Documents:["Cartes d'identité ou passeports valides","Permis de conduire (international si hors UE)","Carte de crédit au nom du conducteur pour la caution","Carte européenne d'assurance maladie","Assurance voyage et rapatriement","Copies numériques des papiers"],
 "Réservations":["Vols","Voiture, chez un loueur bien noté","Rachat de franchise","Parking de l'aéroport","Première et dernière nuits","Campings ou zones de bivouac à réserver","Enregistrement en ligne et cartes d'embarquement"],
 "Bagage cabine":["Taille et poids autorisés vérifiés","Liquides en flacons de 100 ml","Chargeurs et batterie externe en cabine","Adaptateur de prise si besoin"],
 Camping:["Tente (en soute ou achetée sur place)","Duvets","Matelas","Lampes frontales","Réchaud, cartouche achetée sur place","Popote et couverts"],
 "Santé":["Crème solaire","Trousse de secours","Médicaments habituels","Anti-moustiques"],
 Voiture:["Photos de la voiture au retrait","Politique carburant vérifiée","Cartes hors ligne téléchargées"],
 Maison:["Plantes confiées","Eau et chauffe-eau coupés","Courrier relevé"],
 "Sur place":["Banque prévenue","Un peu d'espèces locales","Numéros d'urgence locaux notés"]};
function addItems(t,list){const have=new Set(S.items.map(i=>i.text.toLowerCase()));let n=0;const W=[];for(const[cat,text,due]of list){if(!text||have.has(text.toLowerCase()))continue;have.add(text.toLowerCase());const id=nid();W.push(put(`trips/${t.id}/items/${id}`,{id,cat:CATS.includes(cat)?cat:"Sur place",text:str(text,160),done:false,who:"",due:due||"",created:Date.now()+n++}))}return{n,done:allOk(W)}}
function vPrepare(t){
 const m=$("#main"),cf=cfg();let sub="plan";try{sub=localStorage.getItem("carnet.prep")||"plan"}catch(e){}
 const ch=S.dests.find(d=>d.id===t.chosen);
 const head=`<div class="ph"><span class="eye">${esc(t.name)}</span><h1>Préparer${ch?" "+esc(ch.name):""}</h1></div><div class="subtabs">${SEGS("prep",[["plan","Itinéraire"],["resa","Réservations"],["list","Avant de partir"]],sub)}</div>`;
 if(sub==="list"){prepList(t,m,head);bindSub(m);return}
 if(sub==="resa"){prepResa(t,m,head);return}
 if(!ch){m.innerHTML=head+`<div class="empty"><h2>D'abord, la destination</h2><p>Choisissez-la dans Choisir, ou directement ici.</p><div class="addrow" style="justify-content:center"><select class="in" id="pick" style="max-width:260px">${S.dests.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join("")}</select><button class="btn pri" id="pickb">Choisir</button></div></div>`;bindSub(m);const b=$("#pickb");b&&(b.onclick=()=>{const d=S.dests.find(x=>x.id===$("#pick").value);d&&chooseDest(t,d)});return}
 const Pl=planEst(t),c=Pl.c,pl=t.plan||{},B=budget(t,Pl),bv=k=>B.posts.filter(p=>p.cat===k).reduce((s,p)=>s+p.val,0);
 m.innerHTML=head+`<div data-busy>${busyHTML()}</div>
 <div class="ctl"><label class="fld" style="min-width:210px"><span>Dates</span><select id="pc">${t.combos.map(x=>`<option value="${esc(x.id)}"${x.id===c.id?" selected":""}>${esc(cLabel(x))} · ${nightsOf(x)} nuits</option>`).join("")}</select></label>
  <label class="fld" style="min-width:160px"><span>Départ</span><select id="po">${t.origins.map(x=>`<option value="${esc(x.id)}"${x.id===Pl.o?" selected":""}${calc(t,ch,c.id,x.id,cf)?"":" disabled"}>${esc(x.label)}</option>`).join("")}</select></label>
  ${hasOW(ch)?`<label class="fld" style="min-width:200px"><span>Formule</span><select id="pm">${[["auto","La moins chère"],["loop","Boucle depuis "+cityA(ch)],["ow","Aller simple"]].map(([k,l])=>`<option value="${k}"${(pl.mode||"auto")===k?" selected":""}>${esc(l)}</option>`).join("")}</select></label>`:""}
  ${Pl.base?.split?`<div class="fld" style="min-width:130px"><span>Voiture</span><b style="min-height:44px;display:flex;align-items:center">${Pl.base.cd} jour${Pl.base.cd>1?"s":""}</b></div>`:`<label class="fld" style="width:120px"><span>Jours de voiture</span><input type="number" id="pcd" min="0" max="30" value="${esc(pl.cd===""||pl.cd==null?cf.cd:pl.cd)}"></label>`}<div class="grow"></div>${sample?`<button class="btn" id="gen"${busy?" disabled":""}>${ic("spark")}Proposer un itinéraire</button>`:""}</div>
 ${Pl.base?`<div class="fm"><span><b>${esc(Pl.base.mode==="ow"?"Aller simple "+routeTxt(Pl.base):"Boucle depuis "+cityA(ch))}</b> · ${esc(flTxt(Pl.base))}, depuis ${esc(t.origins.find(o=>o.id===Pl.o)?.label||"")}${Pl.base.mix?" (aéroports différents)":""}</span>${Pl.base.split?`<span class="mut">${planCityTxt(Pl)}</span>`:""}</div>`:""}
 ${Pl.noFlight?`<div class="gapb"><p><b>Prix des vols à compléter</b> pour ces dates et ce départ.</p><button class="btn sm" data-fillf>Compléter la fiche</button></div>`:""}
 ${mapHTML(t,Pl)}
 <div class="kpis"><div class="kpi"><b>${Pl.noFlight?"–":(B.miss.length?"≥ ":"")+eur(B.total)}</b><span>${Pl.noFlight?"vols à compléter":(B.miss.length?`budget incomplet, il manque : ${esc(B.miss.join(", "))}`:"budget prévu")+(t.cap?" sur "+eur(t.cap):"")+(B.sure?` · ${eur(B.sure)} réservés`:"")}</span></div><div class="kpi"><b>${eur(bv("vols")+bv("parking"))}</b><span>vols et parking</span></div><div class="kpi"><b>${eur(bv("voiture"))}</b><span>voiture</span></div><div class="kpi"><b>${eur(bv("nuit"))}</b><span>${Pl.defined?`${Pl.n.tente} sous tente · ${Pl.n.log} en logement${Pl.n.und?" · "+Pl.n.und+" à décider":""}`:"nuits, selon vos hypothèses"}</span></div><div class="kpi"><b>${Pl.km?Math.round(Pl.km)+" km":"–"}</b><span>de route</span></div></div>
 <div class="acts2"><a class="btn sm" href="#jour">Voir jour par jour</a><button class="btn sm" id="copy">Copier le résumé</button>${downloads&&!Pl.noFlight?`<button class="btn sm" id="pdf">${ic("down")}Carnet de route (PDF)</button>`:""}</div>
 <div class="days">${Array.from({length:Pl.N+1},(_,i)=>{const date=addD(c.dep,i),x=S.days.find(y=>y.date===date)||{},last=i===Pl.N,cy=!last&&cityNight(Pl,i);
  return `<div class="day${cy?" city":""}" data-date="${date}"><div class="dt">J${i+1}<small>${esc(dLong(date))}</small></div><div><div class="f2">
  <label class="fld"><span>${i===0?"Arrivée, première étape":last?"Retour":"Étape du soir"}</span><input data-f="place" value="${esc(x.place||"")}"></label>
  ${last?`<span></span>`:`<label class="fld"><span>Nuit</span><select data-f="night">${Object.entries(NIGHT).map(([k,l])=>`<option value="${k}"${(x.night||"")===k?" selected":""}>${l}</option>`).join("")}</select></label>`}
  <label class="fld"><span>Route (km)</span><input data-f="km" type="number" min="0" value="${esc(x.km??"")}"></label>
</div>
  <label class="fld f3"><span>Notes</span><input data-f="notes" value="${esc(x.notes||"")}" placeholder="À voir, à réserver…"></label></div></div>`}).join("")}</div>`;
 bindSub(m);bindAbort(m);
 const sp=p=>patch("trips/"+t.id,{plan:p});m.querySelectorAll("[data-fillf]").forEach(b=>b.onclick=()=>editDest(t,ch,null,"f"));
 $("#pc").onchange=async e=>{const n=t.combos.find(x=>x.id===e.target.value);if(await sp({combo:n.id})!==false)offerShift(t,c,n)};$("#po").onchange=e=>sp({origin:e.target.value});const pcd=$("#pcd");pcd&&(pcd.onchange=e=>sp({cd:Math.max(0,Math.round(num(e.target.value)))}));const pm=$("#pm");pm&&(pm.onchange=e=>sp({mode:e.target.value}));
bindGeo(t,Pl,m);const pf=$("#pdf");pf&&(pf.onclick=()=>routeBook(t));
 $("#copy").onclick=()=>copyTxt(planText(t,Pl),"Résumé copié");
 m.querySelectorAll(".day").forEach(el=>el.querySelectorAll("[data-f]").forEach(inp=>inp.onchange=()=>{const date=el.dataset.date,f=inp.dataset.f;let v=inp.value;if(f==="km")v=v===""?"":num(v);
  /* only the field that changed, and only once the saved stages are known */
  whenReady("days",()=>{const x=S.days.find(y=>y.date===date),ch={[f]:v,...(f==="place"&&v!==(x?.place||"")?{lat:"",lng:""}:{})},p=`trips/${t.id}/days/${x?.id||dayId(date)}`;return x?patch(p,ch):put(p,{id:dayId(date),date,...ch})}).then(r=>{if(r===false&&inp.isConnected){const x=S.days.find(y=>y.date===date);inp.value=x?.[f]??""}})}));
 const g=$("#gen");g&&(g.onclick=()=>{const dates=Array.from({length:Pl.N+1},(_,i)=>addD(c.dep,i)),has=S.days.some(x=>dates.includes(x.date)&&(x.place||x.night));
  const run=async()=>{const v=await askJSON(`${tripCtx(t)}
Destination choisie : ${ch.name} (${ch.country||""}). Idée d'itinéraire : ${ch.route||"à proposer"}. Points d'attention : ${ch.warn||"aucun"}.
Dates : ${dates.join(", ")} (le dernier jour est le retour, sans nuit). ${planBrief(Pl,cf)}
Propose un itinéraire réaliste qui respecte exactement ces villes et ces nuits, 3 h de route par jour au plus. Les nuits en ville sont en airbnb ou hôtel, km 0 ou presque. Réponds uniquement en JSON : {"days":[{"date":"AAAA-MM-JJ","place":"étape du soir","night":"tente|airbnb|hotel|ami|transport","km":kilomètres du jour,"notes":"à voir ou à réserver, une phrase","lat":latitude de l'étape,"lng":longitude}]}. Pour le dernier jour, night vaut "".`,"Claude prépare l'itinéraire…");
   if(!v||!Array.isArray(v.days))return;const W=[];for(const x of v.days){if(!dates.includes(x.date))continue;const old=S.days.find(y=>y.date===x.date)||{};W.push(put(`trips/${t.id}/days/${dayId(x.date)}`,{...old,id:dayId(x.date),date:x.date,place:str(x.place,80),night:NIGHT[x.night]!==undefined&&x.date!==dates[dates.length-1]?x.night:"",km:Math.round(num(x.km))||"",notes:str(x.notes,240),lat:Math.abs(num(x.lat))<=90&&num(x.lat)?Math.round(num(x.lat)*1e4)/1e4:"",lng:Math.abs(num(x.lng))<=180&&num(x.lng)?Math.round(num(x.lng)*1e4)/1e4:""}))}if(await allOk(W))toast("Itinéraire proposé : ajustez-le à votre goût")};
  has?confirmDlg("Remplacer l'itinéraire ?","Claude réécrit les étapes, nuits, kilomètres et notes de ces dates. Vos réservations sont gardées.","Remplacer",run):whenReady("days",run)});
}
/* stages are stored by date: when the departure moves, offer to move them along */
function offerShift(t,a,b){
 if(!a||!b)return;const k=Math.round((pd(b.dep)-pd(a.dep))/864e5),L=S.days.filter(x=>x.date>=a.dep&&x.date<=a.ret&&(x.place||x.night||x.notes));if(!L.length)return;
 if(!k){const n=L.filter(x=>x.date>b.ret).length;if(n)toast(`${n} étape${n>1?"s":""} après le retour ne s'affiche${n>1?"nt":""} plus. Remettez les anciennes dates pour la retrouver.`,7000);return}
 openDlg(`<div class="dh"><h2>Décaler l'itinéraire ?</h2>${xBtn}</div><div class="dbody"><p style="margin:0">Vos étapes sont calées sur un départ le ${esc(dLong(a.dep))}. Je peux les décaler de ${Math.abs(k)} jour${Math.abs(k)>1?"s":""} pour partir le ${esc(dLong(b.dep))}.</p><p class="note">Les réservations déjà saisies gardent leurs dates : celles qui ne correspondent plus seront à rattacher dans Réservations.</p></div><div class="df"><button class="btn" data-close>Laisser tel quel</button><button class="btn pri" id="shf">Décaler</button></div>`,dl=>{dl.querySelector("#shf").onclick=async()=>{closeDlg();
  const N=L.map(x=>{const date=addD(x.date,k);return{...x,id:dayId(date),date}}),ids=new Set(N.map(x=>x.id));
  /* write the new stages first; the old ones go only when all of them are saved */
  if(!await allOk(N.map(x=>put(`trips/${t.id}/days/${x.id}`,x))))return;await allOk(L.filter(x=>!ids.has(x.id)).map(x=>del(`trips/${t.id}/days/${x.id}`)));toast("Itinéraire décalé")}});
}
/* which nights are spent in a city without the car: arrival city first, other city last */
function cityNight(Pl,i){const r=Pl.base;if(!r||!r.split)return false;const first=r.mode==="ow"&&r.sens==="ba"?r.cb:r.ca,last=r.mode==="ow"&&r.sens==="ba"?r.ca:r.cb;return i<first||i>=Pl.N-last}
function planCityTxt(Pl){const r=Pl.base,d=r.d,A=cityA(d),B=cityB(d)||"l'autre ville",ba=r.mode==="ow"&&r.sens==="ba",f=ba?[B,r.cb]:[A,r.ca],l=ba?[A,r.ca]:[B,r.cb];
 return `${f[1]?`${f[1]} nuit${f[1]>1?"s":""} à ${esc(f[0])}, `:""}${r.R} nuit${r.R>1?"s":""} de route${r.tent?` dont ${r.tent} sous tente`:""}${l[1]?`, ${l[1]} nuit${l[1]>1?"s":""} à ${esc(l[0])}`:""}. Voiture ${r.cd} jour${r.cd>1?"s":""}${r.mode==="ow"?", rendue à "+esc(ba?A:B):r.cb?", garée à "+esc(B)+" puis ramenée à "+esc(A):""}.`}
function planBrief(Pl,cf){const r=Pl.base;if(!r)return`Environ ${cf.tent} nuits sous tente dans des campings autorisés, ${cf.npe} nuits par étape.`;
 if(!r.split)return`Boucle en voiture de ${r.cd} jours au départ de l'aéroport, environ ${r.tent} nuits sous tente dans des campings autorisés, ${cf.npe} nuits par étape, première et dernière nuits près de l'aéroport.`;
 return `Arrivée en avion : ${flTxt(r)}. ${planCityTxt(r&&Pl).replace(/&#39;/g,"'")} Nuits sous tente dans des campings autorisés, pendant la route seulement.`}
function planText(t,Pl){const c=Pl.c,B=budget(t,Pl),bv=k=>B.posts.filter(p=>p.cat===k).reduce((s,p)=>s+p.val,0),L=[`${t.name}${Pl.d?" · "+Pl.d.name:""}`,`${cLabel(c)} · ${Pl.N} nuits${Pl.base?" · "+flTxt(Pl.base):""}`,""];
 for(let i=0;i<=Pl.N;i++){const date=addD(c.dep,i),x=S.days.find(y=>y.date===date)||{};L.push(`${dLong(date)} : ${x.place||"à définir"}${x.night?" ("+(NIGHT[x.night]||x.night).toLowerCase()+")":""}${x.km?", "+x.km+" km":""}${x.notes?"\n   "+x.notes:""}`)}
 if(!Pl.noFlight)L.push("",`Budget prévu : ${B.miss.length?"au moins ":""}${eur(B.total)} (vols et parking ${eur(bv("vols")+bv("parking"))}, voiture ${eur(bv("voiture"))}, nuits ${eur(bv("nuit"))}, restos ${eur(Pl.restos)})${B.miss.length?`, il manque : ${B.miss.join(", ")}`:""}`);return L.join("\n")}
function editItem(t,i){if(!i)return;const p=`trips/${t.id}/items/${i.id}`;
 openDlg(`<form id="itf"><div class="dh"><h2>Élément</h2>${xBtn}</div><div class="dbody"><label class="fld"><span>Texte</span><input name="text" value="${esc(i.text)}" required autofocus></label>
 <div class="cols"><label class="fld"><span>Catégorie</span><select name="cat">${CATS.map(c=>`<option${c===i.cat?" selected":""}>${esc(c)}</option>`).join("")}</select></label><label class="fld"><span>À faire avant le (facultatif)</span><input type="date" name="due" value="${esc(i.due||"")}"></label></div></div>
 <div class="df"><button type="button" class="btn ghost danger" id="itd">Supprimer</button><span style="flex:1"></span><button type="button" class="btn" data-close>Annuler</button><button class="btn pri">Enregistrer</button></div></form>`,dl=>{
  dl.querySelector("#itd").onclick=()=>{closeDlg();del(p).then(r=>r&&toast("Élément supprimé",0,()=>put(p,i)))};
  dl.querySelector("#itf").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);saving(e.target,()=>patch(p,{text:str(f.get("text"),160).trim()||i.text,cat:f.get("cat"),due:f.get("due")||""}),f=>f&&closeDlg())}})}
function bindSub(m){m.querySelectorAll('[data-seg="prep"]').forEach(s=>s.onclick=e=>{const b=e.target.closest("button");if(b){try{localStorage.setItem("carnet.prep",b.dataset.v)}catch(x){}render()}})}
function prepList(t,m,head){
 const done=S.items.filter(i=>i.done).length,tot=S.items.length,mem=t.members||[];
 m.innerHTML=head+`<div data-busy>${busyHTML()}</div><div class="ctl" style="border-top:0;padding-top:0">${tot?`<div class="grow" style="max-width:420px"><span class="lab">${done} sur ${tot} prêts</span><div class="prog"><span style="width:${done/tot*100}%"></span></div></div>`:'<div class="grow"></div>'}<button class="btn" id="tpl">Ajouter la liste type</button>${sample&&t.chosenName?`<button class="btn" id="aip"${busy?" disabled":""}>${ic("spark")}Compléter pour ${esc(t.chosenName)}</button>`:""}</div>
 ${tot?CATS.map(c=>[c,S.items.filter(i=>i.cat===c).sort((a,b)=>(a.created||0)-(b.created||0))]).filter(([,l])=>l.length).map(([c,l])=>`<section class="cat"><h3><span>${esc(c)}</span><span>${l.filter(i=>i.done).length}/${l.length}</span></h3>${l.map(i=>`<div class="it${i.done?" done":""}" data-i="${esc(i.id)}"><input type="checkbox" class="ck" ${i.done?"checked":""} aria-label="Fait"><button type="button" class="tx" aria-label="Modifier : ${esc(i.text)}">${esc(i.text)}${i.due?" "+dueChip(i.due,i.done):""}</button><select class="wh" aria-label="Qui s'en occupe"><option value="">Nous deux</option>${mem.map(u=>`<option value="${esc(u)}"${i.who===u?" selected":""}>${esc(who(u))}</option>`).join("")}</select><button class="btn ghost sm rm" aria-label="Supprimer">${ic("x")}</button></div>`).join("")}</section>`).join(""):`<div class="empty"><h2>Rien à cocher pour l'instant</h2><p>Partez de la liste type (papiers, réservations, bagage cabine, camping), puis adaptez-la.</p></div>`}
 <form class="addrow" id="addi" style="margin-top:26px"><input class="in" name="text" placeholder="Ajouter un élément" aria-label="Nouvel élément"><select class="in" name="cat" style="flex:0 1 200px" aria-label="Catégorie">${CATS.map(c=>`<option>${esc(c)}</option>`).join("")}</select><button class="btn pri">Ajouter</button></form>`;
 bindAbort(m);
 $("#tpl").onclick=()=>{whenReady("items",async()=>{const r=addItems(t,Object.entries(TEMPLATE).flatMap(([c,l])=>l.map(x=>[c,x])));if(await r.done)toast(r.n?r.n+" éléments ajoutés":"La liste type est déjà là")})};
 const ai=$("#aip");ai&&(ai.onclick=async()=>{const d=S.dests.find(x=>x.id===t.chosen);const v=await askJSON(`${tripCtx(t)}
Destination : ${t.chosenName}. ${d?.warn||""}
Liste déjà prête : ${S.items.map(i=>i.text).join(" ; ")||"vide"}.
Propose jusqu'à 12 éléments de préparation propres à cette destination (formalités, réservations à anticiper, équipement, usages locaux), absents de la liste. Catégories : ${CATS.join(", ")}. Réponds uniquement en JSON : {"items":[{"cat":"catégorie","text":"élément court"}]}`,"Claude complète la liste…");
  if(v&&Array.isArray(v.items))whenReady("items",async()=>{const r=addItems(t,v.items.map(x=>[str(x.cat,30),str(x.text,160)]));if(await r.done)toast(r.n+" éléments ajoutés")})});
 m.querySelectorAll(".it").forEach(el=>{const p=`trips/${t.id}/items/${el.dataset.i}`;el.querySelector(".ck").onchange=e=>patch(p,{done:e.target.checked});el.querySelector(".wh").onchange=e=>patch(p,{who:e.target.value});el.querySelector(".tx").onclick=()=>editItem(t,S.items.find(i=>i.id===el.dataset.i));el.querySelector(".rm").onclick=()=>{const it=S.items.find(i=>i.id===el.dataset.i);del(p).then(r=>r&&toast("Élément supprimé",0,()=>it&&put(p,it)))}});
 $("#addi").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),tx=String(f.get("text")).trim();if(!tx)return;if(S.items.some(i=>i.text.toLowerCase()===tx.toLowerCase())){toast("Déjà dans la liste");return}
  saving(e.target,()=>whenReady("items",()=>addItems(t,[[f.get("cat"),tx]]).done),g=>{g&&g.reset()})};
}

/* ---------- go: expenses ---------- */
const XC=[["vols","Vols"],["parking","Parking"],["voiture","Voiture"],["hebergement","Hébergement"],["restos","Restos"],["activites","Activités"],["courses","Courses, essence"],["autre","Autre"]];
/* who owes whom, in as few transfers as possible, equal shares */
function settle(paid,all){const U=Object.keys(paid);if(U.length<2)return[];const share=all/U.length,lo=U.map(u=>[u,share-paid[u]]).filter(x=>x[1]>.5).sort((a,b)=>b[1]-a[1]),hi=U.map(u=>[u,paid[u]-share]).filter(x=>x[1]>.5).sort((a,b)=>b[1]-a[1]),out=[];
 while(lo.length&&hi.length){const v=Math.min(lo[0][1],hi[0][1]);if(v>=.5)out.push([lo[0][0],hi[0][0],v]);lo[0][1]-=v;hi[0][1]-=v;if(lo[0][1]<.5)lo.shift();if(hi[0][1]<.5)hi.shift()}return out}
function vGo(t){
 let gs="exp";try{gs=localStorage.getItem("carnet.go")||"exp"}catch(e){}
 const pc=planCombo(t),memOn=S.mem.length||(pc&&today()>=addD(pc.dep,-1));if(!memOn)gs="exp";
 const gh=`<div class="ph"><span class="eye">${esc(t.name)}</span><h1>Partir</h1></div>${memOn?`<div class="subtabs">${SEGS("go",[["exp","Dépenses"],["mem","Souvenirs"]],gs)}</div>`:""}`;
 if(gs==="mem"){vMem(t,$("#main"),gh);return}
 const m=$("#main"),P=planEst(t),B=P&&!P.noFlight?budget(t,P):null,mem=[...new Set([...(t.members||[]),...S.exp.map(e=>e.payer).filter(Boolean)])];
 const inB=S.exp.filter(e=>!e.out),spent=inB.reduce((s,e)=>s+num(e.amount),0),all=S.exp.reduce((s,e)=>s+num(e.amount),0);
 const by=Object.fromEntries(XC.map(([k])=>[k,inB.filter(e=>e.cat===k).reduce((s,e)=>s+num(e.amount),0)]));
 const plan={};if(B){for(const p of B.posts){const k=BKCAT[p.cat];plan[k]=(plan[k]||0)+p.val}plan.restos=P.restos}
 const mx=Math.max(1,...XC.map(([k])=>Math.max(by[k]||0,plan[k]||0)));
 const paid=Object.fromEntries(mem.map(u=>[u,S.exp.filter(e=>e.payer===u).reduce((s,e)=>s+num(e.amount),0)]));
 const debts=settle(paid,all),bal=debts.length?debts.map(([a,b,v])=>`${esc(who(a))} doit ${eur(v)} à ${esc(who(b))}`).join(", ")+".":"Vous êtes à égalité.";
 const left=B?B.total-spent:null;
 m.innerHTML=gh+`<p class="note" style="margin:-8px 0 22px">Notez chaque dépense, avant ou pendant le voyage. Courses et essence restent hors budget, comme dans le prévu. Les réservations payées s'ajoutent toutes seules.</p>
 <div class="kpis"><div class="kpi"><b>${eur(spent)}</b><span>dépensé</span></div><div class="kpi"><b>${B?(B.miss.length?"≥ ":"")+eur(B.total):"–"}</b><span>${P?(P.noFlight?"prévu : vols à compléter":"prévu pour "+esc(P.d.name)):"prévu : choisissez une destination"}</span></div><div class="kpi"><b style="color:${left!=null&&left<0?"var(--bad)":"inherit"}">${left!=null?eur(Math.abs(left)):"–"}</b><span>${left!=null&&left<0?"de dépassement":"restant"}</span></div><div class="kpi"><b>${eur(all/(+t.travellers||2))}</b><span>par personne, tout compris</span></div></div>
 <form class="card" id="xf" style="display:grid;gap:12px"><h2 style="font-size:24px">Nouvelle dépense</h2><div class="cols">
  <label class="fld"><span>Libellé</span><input name="label" required placeholder="Ex. Camping, 2 nuits"></label>
  <label class="fld"><span>Montant (€)</span><input name="amount" type="number" step="0.01" min="0" required inputmode="decimal"></label>
  <label class="fld"><span>Catégorie</span><select name="cat">${XC.map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select></label>
  <label class="fld"><span>Date</span><input name="date" type="date" value="${today()}"></label>
  <label class="fld"><span>Payé par</span><select name="payer">${(mem.length?mem:[me||""]).map(u=>`<option value="${esc(u)}"${u===me?" selected":""}>${esc(who(u))}</option>`).join("")}</select></label></div>
  <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><label class="chk"><input type="checkbox" name="out">Hors budget</label><button class="btn pri">Ajouter</button></div></form>
 ${XC.some(([k])=>by[k]||plan[k])?`<section class="sec"><h2>Prévu et dépensé</h2><p>Zone claire : le prévu. Barre : le dépensé, en rouge si elle dépasse.</p><div class="cmp">${XC.filter(([k])=>by[k]||plan[k]).map(([k,l])=>`<div class="cr"><span>${l}</span><span class="tr">${plan[k]?`<span class="pl" style="width:${plan[k]/mx*100}%"></span>`:""}<span class="sp${plan[k]&&by[k]>plan[k]?" ov":""}" style="width:${(by[k]||0)/mx*100}%"></span></span><span class="v">${eur(by[k]||0)} <span class="mut">/ ${plan[k]?eur(plan[k]):"–"}</span></span></div>`).join("")}</div></section>`:""}
 ${mem.length>=2&&all?`<section class="sec"><h2>Les comptes</h2><p style="color:var(--ink)">${mem.map(u=>`${esc(who(u))} : <b class="num">${eur(paid[u]||0)}</b>`).join(" · ")}. ${bal}</p></section>`:""}
 <section class="sec"><h2>Toutes les dépenses</h2>${S.exp.length?`<div class="scroll"><table class="xl"><thead><tr><th>Date</th><th>Libellé</th><th>Catégorie</th><th>Payé par</th><th style="text-align:right">Montant</th><th></th></tr></thead><tbody>${[...S.exp].sort((a,b)=>String(b.date).localeCompare(String(a.date))||(b.created||0)-(a.created||0)).map(e=>`<tr><td class="mut">${esc(dShort(e.date))}</td><td>${esc(e.label)}${e.out?' <span class="pill">hors budget</span>':""}${e.bk?' <span class="pill">réservation</span>':""}</td><td class="mut">${esc((XC.find(x=>x[0]===e.cat)||[0,"Autre"])[1])}</td><td class="mut">${esc(who(e.payer))}</td><td class="n"><b>${eur(e.amount)}</b></td><td><button class="btn ghost sm" data-x="${esc(e.id)}" aria-label="Supprimer">${ic("x")}</button></td></tr>`).join("")}</tbody></table></div>`:'<p class="mut">Aucune dépense pour l\'instant.</p>'}</section>`;
 bindGoSub(m);$("#xf").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),id=NEWID.xf=NEWID.xf||nid();saving(e.target,()=>put(`trips/${t.id}/exp/${id}`,{id,label:str(f.get("label"),120).trim(),amount:Math.round(num(f.get("amount"))*100)/100,cat:f.get("cat"),date:f.get("date")||today(),payer:f.get("payer")||me||"",out:!!f.get("out"),created:Date.now()}),g=>{NEWID.xf="";g&&g.reset();toast("Dépense ajoutée");render()})};
 const cat=$("#xf [name=cat]"),out=$("#xf [name=out]");cat.onchange=()=>{out.checked=cat.value==="courses"};
 m.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{const id=b.dataset.x,p=`trips/${t.id}/exp/${id}`,e=S.exp.find(x=>x.id===id),bk=id.startsWith("bk-")&&S.bk.find(x=>x.id===id.slice(3)),bp=bk&&`trips/${t.id}/bk/${bk.id}`;del(p).then(r=>{if(!r)return;if(bk&&bk.status==="paye")patch(bp,{status:"reserve"});toast("Dépense supprimée : "+(e?.label||"")+(bk?" (réservation repassée en « réservé »)":""),0,()=>{e&&put(p,e);if(bk)patch(bp,{status:bk.status})})})});
}
