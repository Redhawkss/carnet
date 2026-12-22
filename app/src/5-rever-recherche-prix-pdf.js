
/* =====================================================================
   V5 : carte des envies, rêver plus sympa, swipe, recherche par Claude,
   suivi des prix, confirmations jointes, carnet de route PDF
   ===================================================================== */
Object.assign(P,{
 sun:'<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 thermo:'<path d="M10 4.5a2 2 0 0 1 4 0v9.2a4 4 0 1 1-4 0z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="17" r="1.6" fill="currentColor"/>',
 wave:'<path d="M3 9c2 0 2-2 4.5-2S10 9 12 9s2-2 4.5-2S19 9 21 9M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2S19 15 21 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 road:'<path d="M9 3L5 21M15 3l4 18M12 5v2.5M12 11v2.5M12 17v2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 city:'<path d="M4 20V9l5-3v14M9 20V4h7v16M16 20v-9h4v9M3 20h18M12 8h1M12 11h1M12 14h1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 hike:'<path d="M3 19l6-9 4 5 3-4 5 8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="16.5" cy="6" r="1.8" fill="currentColor"/>',
 isle:'<path d="M3 18c3 0 3-1.5 6-1.5s3 1.5 6 1.5 3-1.5 6-1.5M8 16c1-3 3-5 6-5s5 2 6 5M12 11c-.5-2.5-2-4-4.5-4.5M12 11c1-2 3-3 5.5-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 cards:'<rect x="3.5" y="4" width="7.5" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13" y="4" width="7.5" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3.5" y="13" width="7.5" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13" y="13" width="7.5" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 undo:'<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -3)"/>',
 clip:'<path d="M16 8l-6.5 6.5a2 2 0 0 0 2.8 2.8L19 10.6a4 4 0 0 0-5.7-5.7L6.6 11.6a6 6 0 0 0 8.5 8.5L20 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 down:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
});
const lsGet=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const hasLL=d=>d&&d.lat!==""&&d.lat!=null&&d.lng!==""&&d.lng!=null&&isFinite(+d.lat)&&isFinite(+d.lng);

/* ---------- geography: coastlines + projection ---------- */
let _land=null;
function land(){if(_land)return _land;_land=LAND.split(";").map(s=>{const a=s.split(",");const pts=[];let x=0,y=0;const b=[999,999,-999,-999];for(let i=0;i<a.length;i+=2){x+=+a[i];y+=+a[i+1];const lo=x/50,la=y/50;pts.push([lo,la]);if(lo<b[0])b[0]=lo;if(la<b[1])b[1]=la;if(lo>b[2])b[2]=lo;if(la>b[3])b[3]=la}return{pts,b}});return _land}
/* fit points ({lat,lng}) in a W×H box; minSpan in degrees keeps one-city maps from zooming too far */
function fitProj(P,W,H,pad,minSpan){
 let lo0=Math.min(...P.map(p=>+p.lng)),lo1=Math.max(...P.map(p=>+p.lng)),la0=Math.min(...P.map(p=>+p.lat)),la1=Math.max(...P.map(p=>+p.lat));
 const mL=(la0+la1)/2,kx=Math.cos(mL*Math.PI/180);
 if((lo1-lo0)*kx<minSpan){const c=(lo0+lo1)/2;lo0=c-minSpan/kx/2;lo1=c+minSpan/kx/2}
 if(la1-la0<minSpan*.6){const c=(la0+la1)/2;la0=c-minSpan*.3;la1=c+minSpan*.3}
 const sc=Math.min((W-2*pad)/((lo1-lo0)*kx||.01),(H-2*pad)/((la1-la0)||.01)),cx=(lo0+lo1)/2*kx,cy=(la0+la1)/2;
 return{sc,kmPx:111/sc,X:lng=>W/2+(lng*kx-cx)*sc,Y:lat=>H/2-(lat-cy)*sc,view:[(cx-W/2/sc)/kx,cy-H/2/sc,(cx+W/2/sc)/kx,cy+H/2/sc]};
}
function landPath(pr){const v=pr.view;return land().filter(r=>!(r.b[2]<v[0]||r.b[0]>v[2]||r.b[3]<v[1]||r.b[1]>v[3])).map(r=>{let s="",lx=null,ly=null;for(const[lo,la]of r.pts){const x=pr.X(lo),y=pr.Y(la);if(lx!==null&&Math.abs(x-lx)<.7&&Math.abs(y-ly)<.7)continue;s+=(s?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);lx=x;ly=y}return s?s+"Z":""}).join("")}

/* ---------- one price per destination: once it is chosen, the plan's full budget everywhere ---------- */
function planCost(t){if(!t?.chosen)return null;const Pl=planEst(t);return Pl&&!Pl.noFlight?budget(t,Pl).total:null}
const noPct=r=>r.miss.length?"à compléter":"critères à noter";
const pctH=r=>r.pct==null?noPct(r):`<b>${r.pct}</b>% match`;
/* days since the last price reading of the plan */
function priceAge(t,Pl){const H=pxHist(Pl.d.id,Pl.c.id,Pl.o),at=String((H.length?H[H.length-1].at:Pl.d.flAt)||"").slice(0,10);return pd(at)?-daysTo(at):null}
/* Claude does these jobs in the conversation, not from the page: hand over the exact request */
const askResearch=t=>copyTxt(`Dans mon Carnet de voyages, fais la recherche demandée pour « ${t.name} » : ${t.research?.ask||"trouver des destinations avec les vrais prix"}`,"Demande copiée : collez-la dans une conversation avec Claude");
const askPrices=t=>copyTxt(`Dans mon Carnet de voyages, relève à nouveau les prix des vols et de la voiture du plan « ${t.name} » (${t.chosenName||""}).`,"Demande copiée : collez-la dans une conversation avec Claude");

/* ---------- dream: badges, cards ---------- */
function badgesOf(t,list,cap){
 const act=list.filter(r=>myPick(r.d)>=0),B={},add=(r,c,l)=>{if(r)(B[r.d.id]=B[r.d.id]||[]).push([c,l])};
 if(act.length>1){
  const by=(f,dir)=>act.filter(r=>f(r)!=null&&f(r)!=="").reduce((a,b)=>!a||(dir*(+f(b))>dir*(+f(a)))?b:a,null);
  add(by(r=>r.miss.length?null:r.cost,-1),"b-cheap","Le moins cher");add(by(r=>r.sc,1),"b-match","Meilleur match");
  const s=by(r=>r.d.sun,1);if(s&&+s.d.sun)add(s,"b-sun","Le plus ensoleillé");const w=by(r=>r.d.sea,1);if(w&&+w.d.sea)add(w,"b-sea","Mer la plus chaude");
 }
 return B;
}
const climRow=d=>(d.sun||d.air||d.sea)?`<span class="cl5">${d.sun?`<span title="Ensoleillement moyen par jour">${ic("sun")}${esc(d.sun)} h</span>`:""}${d.air?`<span title="Température moyenne en journée">${ic("thermo")}${esc(d.air)}°</span>`:""}${d.sea?`<span title="Température de la mer">${ic("wave")}${esc(d.sea)}°</span>`:""}</span>`:"";
function cardV5(t,r,cap,bd){
 const d=r.d,cost=r.cost,mp=myPick(d),tp=theirPick(t,d),pn=partner(t),love=pn&&isBoth(t,d);
 return `<article class="dc5${cost>cap?" over":""}${mp<0?" dropped":""}${t.chosen===d.id?" chosen":""}" data-d="${esc(d.id)}">
 <button class="a5 art" data-open>${art(d.kind||guessKind(d.name,d.country),d.name)}<span class="m5" title="Match : vos critères pondérés et le budget comparé aux autres destinations">${pctH(r)}</span>${love?` <span class="l5">${ic("heart")}à deux</span>`:t.chosen===d.id?` <span class="l5">choisie</span>`:d.tag?` <span class="l5 nw">nouveau</span>`:""}<span class="vh">, ouvrir ${esc(d.name)}</span></button>
 <div class="b5"><button class="t5" data-open tabindex="-1"><h3>${esc(d.name)}</h3><span class="ct">${esc(d.country||"")}</span></button>
  <div class="p5"><b>${costT(r)}</b><span>${r.plan?"votre plan, tout compris":`${r.N} nuits · depuis ${esc(t.origins.find(o=>o.id===r.o)?.label||"")}${r.split||r.mode==="ow"?" · "+esc(routeTxt(r)):""}`}${cost>cap?' · <em>au-dessus du budget</em>':""}</span></div>
  ${r.miss.length?`<p class="gap5">Il manque : ${esc(r.miss.join(", "))}</p>`:""}${climRow(d)}
  ${(bd||[]).length?`<div class="bd5">${bd.map(([c,l])=>`<span class="bdg ${c}">${esc(l)}</span>`).join("")}</div>`:""}
  <div class="picks"><button class="pk keep" data-pick="1" aria-pressed="${mp>0}">${ic("heart")}Garder</button><button class="pk drop" data-pick="-1" aria-pressed="${mp<0}" aria-label="Écarter ${esc(d.name)}">${ic("x")}</button>${pn?`<span class="them">${esc(who(pn))}<br><b>${tp>0?"garde":tp<0?"écarte":"n'a pas trié"}</b></span>`:""}</div></div></article>`;
}

/* ---------- dream: map of wishes ---------- */
function dreamMap(t,list,cap){
 const P=list.filter(r=>hasLL(r.d)),miss=list.length-P.length;
 if(!P.length)return `<div class="mapc empty2"><p>Les destinations n'ont pas encore de position.</p>${sample?`<button class="btn sm" data-geod>${ic("spark")}Les placer</button>`:""}</div>`;
 const W=760,H=470,pr=fitProj(P.map(r=>({lat:+r.d.lat,lng:+r.d.lng})),W,H,48,8);
 const pos=P.map(r=>{const pct=r.pct||0;return{r,x:pr.X(+r.d.lng),y:pr.Y(+r.d.lat),pct,rad:5+Math.max(0,Math.min(100,pct))/100*7}});
 const boxes=pos.map(q=>({x0:q.x-q.rad-2,x1:q.x+q.rad+2,y0:q.y-q.rad-2,y1:q.y+q.rad+2}));
 const hit=b=>b.x1>W-4||b.x0<4||b.y0<4||b.y1>H-4||boxes.some(o=>b.x0<o.x1&&b.x1>o.x0&&b.y0<o.y1&&b.y1>o.y0);
 let grid="";for(let la=Math.ceil(pr.view[1]/5)*5;la<=pr.view[3];la+=5){const y=pr.Y(la);grid+=`<path d="M0 ${y.toFixed(1)}H${W}" class="gl"/><text x="6" y="${(y-4).toFixed(1)}" class="gt">${la}°</text>`}
 /* best matches get their label first; each label tries right, left, above, below */
 for(const q of [...pos].sort((a,b)=>b.pct-a.pct)){const lbl=q.r.d.name,sub=costT(q.r),w=Math.max(lbl.length*8.4,sub.length*7)+6,{x,y,rad}=q;
  const C=[["start",x+rad+5,y-1,{x0:x+rad+3,x1:x+rad+5+w,y0:y-15,y1:y+17}],["end",x-rad-5,y-1,{x0:x-rad-5-w,x1:x-rad-3,y0:y-15,y1:y+17}],["middle",x,y-rad-20,{x0:x-w/2,x1:x+w/2,y0:y-rad-34,y1:y-rad-3}],["middle",x,y+rad+15,{x0:x-w/2,x1:x+w/2,y0:y+rad+2,y1:y+rad+33}]];
  const c=C.find(k=>!hit(k[3]));if(c){boxes.push(c[3]);q.lab={anc:c[0],tx:c[1],ty:c[2],lbl,sub}}}
 const pins=[...pos].sort((a,b)=>a.pct-b.pct).map(q=>{const r=q.r,d=r.d,{x,y,rad,pct}=q,over=r.cost>cap,love=partner(t)&&isBoth(t,d),mine=myPick(d)>0,out=myPick(d)<0,L=q.lab,sub=costT(r);
  return {pct,html:`<g class="pin${over?" over":""}${love?" love":mine?" mine":""}${out?" out":""}${t.chosen===d.id?" ch":""}" data-pin="${esc(d.id)}" tabindex="0" role="button" aria-label="${esc(d.name)} ${esc(sub)}, ${r.pct==null?noPct(r):pct+" % de match"}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rad+9).toFixed(1)}" class="hit"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" class="dot"/>${love?`<path d="M${x.toFixed(1)} ${(y+3).toFixed(1)}c-2.6-1.6-4-3.2-4-5a2 2 0 0 1 4-1 2 2 0 0 1 4 1c0 1.8-1.4 3.4-4 5z" class="hrt"/>`:""}${L?`<text x="${L.tx.toFixed(1)}" y="${L.ty.toFixed(1)}" text-anchor="${L.anc}" class="pl">${esc(L.lbl)}</text> <text x="${L.tx.toFixed(1)}" y="${(L.ty+14).toFixed(1)}" text-anchor="${L.anc}" class="ps">${esc(L.sub)}</text>`:""}${L?"":`<title>${esc(d.name)} ${esc(sub)}</title>`}</g>`}});
 return `<figure class="mapc dm"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Carte des envies"><rect width="${W}" height="${H}" class="sea"/><path d="${landPath(pr)}" class="land"/>${grid}${pins.map(p=>p.html).join("")}</svg>
 <figcaption><span class="lg"><i class="lg-in"></i>dans le budget</span><span class="lg"><i class="lg-ov"></i>au-dessus</span>${partner(t)?`<span class="lg"><i class="lg-lv"></i>coup de cœur à deux</span>`:`<span class="lg"><i class="lg-mn"></i>gardée</span>`}<span class="lg">taille : match</span>${miss?`<span>· ${miss} sans position</span>${sample?` <button class="btn ghost sm" data-geod>Placer</button>`:""}`:""}</figcaption></figure>`;
}
async function geocodeDests(t){
 const L=S.dests.filter(d=>!hasLL(d));if(!L.length)return;
 const v=await askJSON(`Donne les coordonnées GPS approximatives (centre de la zone visitée) de ces destinations de voyage :
${L.map(d=>`${d.id} : ${d.name}${d.country?", "+d.country:""}`).join("\n")}
Réponds uniquement en JSON : {"places":[{"id":"identifiant donné","lat":nombre,"lng":nombre}]}`,"Claude place les destinations…");
 let n=0;for(const p of v?.places||[]){const d=S.dests.find(x=>x.id===p.id),la=num(p.lat),lo=num(p.lng);if(!d||!la||Math.abs(la)>90||Math.abs(lo)>180)continue;if(await patch(`trips/${t.id}/dests/${d.id}`,{lat:Math.round(la*1e3)/1e3,lng:Math.round(lo*1e3)/1e3}))n++}
 toast(n?n+" destinations placées":"Claude n'a pas pu les placer");
}

/* ---------- dream: moods, ideas, research by Claude ---------- */
const MOODS=[["sun","Soleil et baignade","du soleil, une mer à 20 °C ou plus et des plages calmes",["bain","chaleur"]],["road","Roadtrip sauvage","des routes panoramiques, de la nature et des nuits en camping possibles",["road","camp"]],["city","Villes et tables","de belles villes à parcourir à pied et de bonnes tables abordables",["cult","gastro"]],["hike","Randonnée","des sentiers de côte ou de montagne et de la nature",["rando","calme"]],["isle","Îles calmes","de petites îles peu fréquentées",["calme","bain"]],["spark","Surprenez-moi","des endroits auxquels ils n'auraient pas pensé",[]]];
const IDEAS={};
function moodStrip(t){
 const I=IDEAS[t.id];
 return `<section class="insp"><div class="insp-h"><h2>Envie de nouvelles idées ?</h2><button class="btn sm" id="rsq">${ic("spark")}Recherche avec les vrais prix</button></div>
 <div class="moods" role="list">${MOODS.map(([k,l])=>`<button class="mood${I?.mood===k?" on":""}" data-mood="${k}" role="listitem"${sample?"":" disabled"}>${ic(k)}<span>${esc(l)}</span></button>`).join("")}</div>
 ${I?I.busy?`<div class="ideas busy"><span class="lo"><i></i><i></i><i></i></span>Claude cherche des idées « ${esc(MOODS.find(m=>m[0]===I.mood)?.[1]||"")} »…</div>`:I.list.length?`<div class="ideas">${I.list.map((x,i)=>`<article class="idea"><span class="art">${art(x.kind||guessKind(x.name,x.country),x.name)}</span><div><h3>${esc(x.name)}</h3><span class="ct">${esc(x.country)}${x.budget?` · env. ${eur(x.budget)}`:""}</span><p>${esc(x.why)}</p><div class="ia"><button class="btn sm pri" data-ia="${i}"${busy?" disabled":""}>Ajouter</button><button class="btn sm" data-ir="${i}">Vrais prix</button><button class="btn ghost sm" data-ix="${i}" aria-label="Pas pour nous">${ic("x")}</button></div></div></article>`).join("")}</div><p class="note">Budgets estimés par Claude, sans recherche en direct. « Vrais prix » confie la destination à la recherche approfondie.</p>`:`<p class="note">Pas d'idée cette fois : réessayez une autre ambiance.</p>`:""}</section>`;
}
async function moodIdeas(t,k){
 const md=MOODS.find(m=>m[0]===k);if(!md||!sample)return;IDEAS[t.id]={mood:k,busy:true,list:[]};render();
 const v=await askJSON(`${tripCtx(t)}
Destinations déjà étudiées : ${S.dests.map(d=>d.name).join(", ")||"aucune"}.
Ambiance recherchée : ${md[2]}.
Propose 6 destinations réalistes pour ce budget et ces dates, différentes de celles déjà étudiées, dont au moins deux peu connues. Réponds uniquement en JSON : {"ideas":[{"name":"nom court avec l'aéroport d'arrivée","country":"pays","kind":"ile|cote|montagne|ville|desert|volcan","why":"pourquoi elle leur plairait, une phrase","budget":estimation du budget total en euros pour le groupe (nombre)}]}`,"");
 IDEAS[t.id]={mood:k,busy:false,list:(v?.ideas||[]).slice(0,6).map(x=>({name:str(x.name,80),country:str(x.country,40),kind:str(x.kind,10),why:str(x.why,240),budget:clampN(x.budget,0,50000)||0})).filter(x=>x.name)};render();
}
function researchBanner(t){
 const r=t.research;if(!r||!r.status||r.status==="seen")return"";
 const age=daysTo(r.runAt||r.at)==null?0:-daysTo(r.runAt||r.at);
 if(r.status==="running"&&age>=1)return `<div class="rs5 err"><div><b>La recherche s'est interrompue</b><span>${esc(r.ask||"")}</span><small>Commencée le ${esc(dDay(r.runAt||r.at))} sans se terminer : l'ordinateur s'est peut-être éteint. Les fiches déjà créées sont gardées.</small></div><button class="btn sm" id="rsre">Relancer</button></div>`;
 if(r.status==="running")return `<div class="rs5"><span class="lo"><i></i><i></i><i></i></span><div><b>Claude fait la recherche en ce moment</b><span>${esc(r.ask||"")}</span><small>Les fiches arrivent au fil de l'eau.</small></div></div>`;
 if(r.status==="pending")return `<div class="rs5${age>=2?" err":""}"><div><b>${age>=2?`La recherche attend depuis le ${esc(dDay(r.at))}`:"Recherche prête à lancer"}</b><span>${esc(r.ask||"")}</span><small>Elle ne part pas toute seule : copiez la demande et collez-la dans une conversation avec Claude, ordinateur allumé et appli Claude ouverte.</small></div><button class="btn pri sm" id="rscp">Copier la demande</button><button class="btn ghost sm" id="rsx">Annuler</button></div>`;
 return `<div class="rs5 ${r.status==="done"?"ok":"err"}"><div><b>${r.status==="done"?"Recherche terminée":"La recherche n'a pas abouti"}</b><span>${esc(r.note||"")}</span></div>${r.status==="done"?"":`<button class="btn sm" id="rsre">Relancer</button>`}<button class="btn ${r.status==="done"?"":"ghost "}sm" id="rsok">OK</button></div>`;
}
function researchDlg(t,preset){setTimeout(()=>{if(dlg.open)DLGCTX={k:"rs"}},0);
 const base=preset||(t.notes?`Trouver 6 à 8 destinations qui correspondent à : ${t.notes}`:"Trouver 6 à 8 destinations qui nous correspondent");
 openDlg(`<form id="rsf"><div class="dh"><h2>Recherche avec les vrais prix</h2>${xBtn}</div><div class="dbody">
 <label class="fld"><span>Ce que vous cherchez</span><textarea name="ask" rows="4" required>${esc(base)}</textarea></label>
 <div class="how"><b>Ce que Claude fera</b><ul><li>Relever les vrais prix des vols depuis ${esc(t.origins.map(o=>o.label).join(", "))}, pour chacune de vos dates.</li><li>Chercher des loueurs notés 8/10 ou plus, le climat et la température de l'eau.</li><li>Créer les fiches dans Rêver, marquées « nouveau ».</li></ul>
 <p class="note">La recherche se lance depuis une conversation avec Claude, ordinateur allumé et appli Claude ouverte. Le carnet prépare la demande, vous n'avez plus qu'à la coller.</p></div>
 </div><div class="df"><button type="button" class="btn" data-close>Annuler</button><button class="btn pri">Préparer la demande</button></div></form>`,dl=>{
  dl.querySelector("#rsf").onsubmit=e=>{e.preventDefault();const ask=str(new FormData(e.target).get("ask"),600).trim();if(!ask)return;const rs={status:"pending",ask,at:today(),by:me||"",runAt:"",note:""};saving(e.target,()=>patch("trips/"+t.id,{research:rs}),f=>{if(f)closeDlg();askResearch({...t,research:rs})})}});
}
/* on a phone, the first eight cards then the rest on demand */
const MORE={};
function vDreamV5(t){
 const m=$("#main"),cf=cfg(),{list,cnt,miss,cap}=dreamList(t,cf),dv=lsGet("carnet.dv","cards"),B=badgesOf(t,list,cap);
 const many=innerWidth<=640&&!MORE[t.id]&&list.length>10,shown=many?list.slice(0,8):list;
 const under=list.filter(r=>!r.miss.length&&r.cost<=cap&&myPick(r.d)>=0).length;
 m.innerHTML=`<div class="ph dh5"><span class="eye">${esc(t.name)}</span><h1>Rêver</h1>
 <p>${list.length?`${list.length} destination${list.length>1?"s":""}, ${under} dans le budget${cnt.love?`, ${cnt.love} coup${cnt.love>1?"s":""} de cœur`:""}.`:"Commencez par une ambiance, une destination, ou laissez Claude chercher pour vous."} Budget en plus de vos dépenses habituelles, pour ${+t.travellers||2} voyageurs.</p>
 <div class="ph-a">${cnt.todo?`<button class="btn pri" id="stack">${ic("heart")}Trier ${cnt.todo} destination${cnt.todo>1?"s":""}</button>`:""}<button class="btn" id="add">${ic("plus")}Destination</button></div></div>
 ${researchBanner(t)}
 ${moodStrip(t)}
 ${list.length?`<details class="ctlw" ${innerWidth>640||window._ctlOpen?"open":""}><summary><span><b>${cf.combo==="best"?"Dates les moins chères":esc(cLabel(t.combos.find(c=>c.id===cf.combo)))}</b> · ${cf.origin==="best"?"départ le moins cher":esc(t.origins.find(o=>o.id===cf.origin)?.label)} · ${cf.tent} nuit${cf.tent>1?"s":""} de tente</span><span class="mut">Modifier</span></summary><div class="ctl">${t.combos.length>1?`<div><span class="lab">Dates</span>${SEGS("combo",[["best","Les moins chères"],...t.combos.map(c=>[c.id,cLabel(c)])],cf.combo)}</div>`:""}
  <div><span class="lab">Départ</span>${SEGS("origin",[["best","Le moins cher"],...t.origins.map(o=>[o.id,o.label])],cf.origin)}</div>
  <div><span class="lab">Nuits sous tente</span><span class="stepnum"><button data-tent="-1" aria-label="Moins">−</button><span>${cf.tent}</span><button data-tent="1" aria-label="Plus">+</button></span></div>
  <div class="grow"></div><div><span class="shared">Réglages partagés à deux</span><button class="btn sm" id="more" style="margin-top:4px">Voiture, logement, restos…</button></div></div></details>
 <div class="filters"><div class="seg" data-dvseg role="group" aria-label="Affichage"><button type="button" data-dv="cards" aria-pressed="${dv!=="map"}">${ic("cards")}Cartes</button><button type="button" data-dv="map" aria-pressed="${dv==="map"}">${ic("map")}Carte</button></div>
  ${SEGS("filter",[["all",`Toutes ${cnt.all}`],["love",`Coups de cœur ${cnt.love}`],["todo",`À trier ${cnt.todo}`],["out",`Écartées ${cnt.out}`]],cf.filter)}
  <label class="srt">Trier par<select class="in" id="sort">${[["t","budget total"],["n","prix par nuit"],["s","match"]].map(o=>`<option value="${o[0]}"${cf.sort===o[0]?" selected":""}>${o[1]}</option>`).join("")}</select></label></div>
 ${dv==="map"?dreamMap(t,list,cap):`<div class="grid5">${shown.map(r=>cardV5(t,r,cap,B[r.d.id])).join("")}${many?`<button class="btn more5" id="more5">Voir les ${list.length-8} autres</button>`:""}<button class="addc" id="add2">${ic("plus").replace("<svg",'<svg style="width:26px;height:26px"')}<b>Ajouter une destination</b><span style="font-size:13.5px">${"Un nom suffit : Claude prépare la fiche."}</span></button></div>`}`:`<div class="empty5"><button class="btn pri" id="add2">${ic("plus")}Ajouter une destination</button></div>`}
 ${miss.length?`<div class="miss"><b>${miss.length} destination${miss.length>1?"s":""} sans prix de vol pour ${cf.combo==="best"&&cf.origin==="best"?"ces réglages":"ces dates ou ce départ"}</b>${miss.map(d=>`<button class="btn sm" data-miss="${esc(d.id)}">${esc(d.name)}</button>`).join("")}</div>`:""}`;
 m.querySelectorAll("[data-miss]").forEach(b=>b.onclick=()=>{const d=S.dests.find(x=>x.id===b.dataset.miss);d&&editDest(t,d,null,"f")});
 m.querySelectorAll("[data-dv]").forEach(b=>b.onclick=()=>{lsSet("carnet.dv",b.dataset.dv);render()});
 const dvs=m.querySelector("[data-dvseg]");dvs&&dvs.removeAttribute("data-seg");
 if(list.length)bindDream(t);else{[$("#add"),$("#add2")].forEach(b=>b&&(b.onclick=()=>addDest(t)));const st=$("#stack");st&&(st.onclick=()=>swipeDeck(t))}
 const st=$("#stack");st&&(st.onclick=()=>swipeDeck(t));
 m.querySelectorAll("[data-pin]").forEach(g=>{const d=S.dests.find(x=>x.id===g.dataset.pin);if(!d)return;g.onclick=()=>openDest(t,d);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openDest(t,d)}}});
 m.querySelectorAll("[data-geod]").forEach(b=>b.onclick=()=>geocodeDests(t));
 m.querySelectorAll("[data-mood]").forEach(b=>b.onclick=()=>moodIdeas(t,b.dataset.mood));
 const I=IDEAS[t.id];
 m.querySelectorAll("[data-ia]").forEach(b=>b.onclick=async()=>{const x=I.list[+b.dataset.ia];const d=await claudeDest(t,x.name);if(d){d.tag=1;editDest(t,null,d);I.list=I.list.filter(y=>y!==x)}});
 m.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>{const x=I.list[+b.dataset.ir];researchDlg(t,`Étudier ${x.name} (${x.country}) avec les vrais prix, et proposer 2 ou 3 destinations proches du même esprit.`)});
 m.querySelectorAll("[data-ix]").forEach(b=>b.onclick=()=>{I.list.splice(+b.dataset.ix,1);render()});
 const m5=$("#more5");m5&&(m5.onclick=()=>{MORE[t.id]=1;render();m.querySelectorAll(".dc5")[8]?.querySelector("[data-open]")?.focus({preventScroll:true})});
 const rcp=$("#rscp");rcp&&(rcp.onclick=()=>askResearch(t));
 const rq=$("#rsq");rq&&(rq.onclick=()=>researchDlg(t));
 const rx=$("#rsx");rx&&(rx.onclick=()=>patch("trips/"+t.id,{research:{status:"seen"}}));
 const rr=$("#rsre");rr&&(rr.onclick=()=>{patch("trips/"+t.id,{research:{status:"pending",at:today(),runAt:""}}).then(r=>r&&askResearch(t))});
 const ro=$("#rsok");ro&&(ro.onclick=()=>patch("trips/"+t.id,{research:{status:"seen"}}));
}

/* ---------- swipe deck ---------- */
function swipeDeck(t){
 const queue=S.dests.filter(d=>!myPick(d)).map(d=>d.id),hist=[],later=new Set();let i=0,kept=0,out=0;
 const cur=()=>S.dests.find(d=>d.id===queue[i]);
 const finish=()=>openDlg(`<div class="dh"><h2>C'est trié</h2>${xBtn}</div><div class="dbody"><div class="dk-end"><b>${kept}</b> gardée${kept>1?"s":""} · <b>${out}</b> écartée${out>1?"s":""}</div><p style="margin:0">${partner(t)?"Vos coups de cœur vous attendent dans Choisir.":"Vos coups de cœur vous attendent dans Choisir. Partagez le carnet pour que votre partenaire trie aussi."}</p></div><div class="df"><button class="btn" data-close id="dk-love">Voir mes coups de cœur</button><a class="btn pri" href="#choisir" data-close>Choisir</a></div>`,dl=>{dl.querySelector("#dk-love").onclick=()=>{setView({filter:"love"});closeDlg()}});
 const draw=()=>{const d=cur();if(!d)return finish();const r=evalAll(t).find(x=>x.d.id===d.id)||null;
  openDlg(`<div class="dk"><div class="dk-top"><button class="btn ghost sm" id="dk-undo"${hist.length?"":" disabled"} aria-label="Revenir à la précédente">${ic("undo")}</button><span class="dk-n">${i+1} / ${queue.length}</span>${xBtn}</div>
  <div class="dk-stage"><article class="dk-card" id="dkc" tabindex="0" aria-label="${esc(d.name)}"><span class="stamp s-keep">Garder</span><span class="stamp s-drop">Écarter</span>
   <span class="art">${art(d.kind||guessKind(d.name,d.country),d.name)}</span>
   <div class="dk-b"><div class="dk-h"><h2>${esc(d.name)}</h2><span class="m5">${r?pctH(r):"à compléter"}</span></div><span class="ct">${esc(d.country||"")}</span>
   ${r?`<div class="p5"><b>${costT(r)}</b><span>${r.miss.length?`il manque : ${esc(r.miss.join(", "))} · `:""}${r.N} nuits · depuis ${esc(t.origins.find(o=>o.id===r.o)?.label||"")}${r.split||r.mode==="ow"?" · "+esc(routeTxt(r)):""}</span></div>`:`<p class="note">Prix à compléter</p>`}
   ${climRow(d)}${d.route?`<p class="dk-r">${esc(d.route)}</p>`:""}</div></article></div>
  <div class="dk-btns"><button class="dk-x" data-s="-1" aria-label="Écarter">${ic("x")}</button><button class="dk-l" data-s="0">Plus tard</button><button class="dk-h2" data-s="1" aria-label="Garder">${ic("heart")}</button></div>
  <p class="note" style="text-align:center;margin:0">Glissez à droite pour garder, à gauche pour écarter.</p></div>`,dl=>{
   dl.classList.add("dkd");const c=dl.querySelector("#dkc");let x0=null,dx=0,id=null,gone=false;
   const set=v=>{c.style.transform=`translateX(${v}px) rotate(${v/18}deg)`;c.style.setProperty("--k",Math.max(0,Math.min(1,v/110)));c.style.setProperty("--d",Math.max(0,Math.min(1,-v/110)))};
   /* one card, one answer: a second tap or key does nothing */
   const fly=v=>{if(gone)return;gone=true;c.style.transition="transform .28s ease, opacity .28s ease";c.style.opacity="0";set(v*480);setTimeout(()=>act(v),200)};
   c.onpointerdown=e=>{if(gone)return;x0=e.clientX;dx=0;id=e.pointerId;c.setPointerCapture(id);c.style.transition="none"};
   c.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;set(dx)};
   c.onpointerup=c.onpointercancel=()=>{if(x0===null)return;x0=null;if(Math.abs(dx)>110)fly(dx>0?1:-1);else{c.style.transition="transform .2s ease";set(0)}};
   dl.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{const v=+b.dataset.s;if(v)fly(v);else if(!gone){gone=true;act(0)}});
   dl.querySelector("#dk-undo").onclick=()=>{const h=hist.pop();if(!h)return;i--;setVote(t,h.id,0);h.v>0?kept--:out--;draw()};
   /* on the deck itself, so the keys stop working when it closes */
   dl.querySelector(".dk").onkeydown=e=>{if(e.key==="ArrowLeft")fly(-1);if(e.key==="ArrowRight")fly(1)};c.focus({preventScroll:true})},"Trier les destinations");
 };
 const act=v=>{const d=cur();if(!d)return;
  if(!v){if(later.has(d.id))i++;else{later.add(d.id);queue.push(queue.splice(i,1)[0])}draw();return}
  const open=!!dlg.querySelector(".dk");hist.push({id:d.id,v});i++;setVote(t,d.id,v);if(!open)return;v>0?kept++:out++;
  if(v>0&&theirPick(t,d)>0){openDlg(`<div class="match5"><span>${ic("heart")}</span><h2>C'est un match</h2><p>${esc(who(partner(t)))} a aussi gardé ${esc(d.name)}.</p></div>`);setTimeout(()=>{if(dlg.open&&dlg.querySelector(".match5"))draw()},1300)}else draw()};
 if(!S.got.votes){whenReady("votes",()=>swipeDeck(t));return}
 if(!queue.length){toast("Tout est déjà trié");return}
 draw();
}

/* ---------- new trip, in three steps ---------- */
function newTrip(W0){
 /* start from the habits of the latest trip: same departure cities, same criteria */
 const lastT=[...S.trips].sort((a,b)=>(b.created||0)-(a.created||0))[0],d0=addD(today(),60),W=W0&&W0.step?W0:{step:1,name:"",start:d0,end:addD(d0,7),flex:false,trav:2,cap:+lastT?.cap||1200,orig:lastT?.origins?.length?lastT.origins.map(o=>o.label):["Paris"],moods:[],crit:lastT?.criteria?.length?lastT.criteria.map(c=>c.id):["calme","road","bain"],notes:"",research:true};
 const draw=()=>{const st=W.step;setTimeout(()=>{if(dlg.open)DLGCTX={k:"nw",W}},0);openDlg(`<form id="nw"><div class="dh"><h2>Nouveau voyage</h2><span class="nw-st" aria-label="Étape ${st} sur 3">${[1,2,3].map(n=>`<i class="${n<=st?"on":""}"></i>`).join("")}</span>${xBtn}</div><div class="dbody">
 ${st===1?`<h3 class="nw-q">Quand ?</h3><label class="fld"><span>Un nom pour ce voyage</span><input name="name" required autofocus value="${esc(W.name)}" placeholder="Ex. Grèce en septembre"></label>
  <div class="cols"><label class="fld"><span>Départ au plus tôt</span><input type="date" name="start" value="${W.start}" required></label><label class="fld"><span>Retour au plus tard</span><input type="date" name="end" value="${W.end}" required></label></div>
  <label class="chk"><input type="checkbox" name="flex"${W.flex?" checked":""}> Dates souples : comparer aussi un jour plus tard au départ et un jour plus tôt au retour</label>`:""}
 ${st===2?`<h3 class="nw-q">D'où, et pour combien ?</h3><div><span class="lab">Villes de départ</span><div class="chips" id="org">${W.orig.map((o,i)=>`<button type="button" class="chip on" data-ro="${i}">${esc(o)} ${ic("x")}</button>`).join("")}<span class="addo"><input id="newo" placeholder="Ajouter une ville" aria-label="Ajouter une ville de départ"><button type="button" class="btn sm" id="addo">Ajouter</button></span></div></div>
  <div class="cols"><div><span class="lab">Voyageurs</span><span class="stepnum"><button type="button" data-tr="-1" aria-label="Moins">−</button><span>${W.trav}</span><button type="button" data-tr="1" aria-label="Plus">+</button></span></div>
  <label class="fld"><span>Budget maximum, en plus de vos dépenses habituelles : <b id="capv">${eur(W.cap)}</b></span><input type="range" name="cap" min="300" max="6000" step="50" value="${W.cap}"></label></div>`:""}
 ${st===3?`<h3 class="nw-q">Quelles envies ?</h3><div class="moods sm">${MOODS.map(([k,l])=>`<button type="button" class="mood${W.moods.includes(k)?" on":""}" data-wm="${k}" aria-pressed="${W.moods.includes(k)}">${ic(k)}<span>${esc(l)}</span></button>`).join("")}</div>
  <div><span class="lab">Ce qui compte pour vous</span><div class="chips">${CRIT_PRESET.map(c=>`<button type="button" class="chip${W.crit.includes(c[0])?" on":""}" data-wc="${c[0]}" aria-pressed="${W.crit.includes(c[0])}">${esc(c[1])}</button>`).join("")}${(lastT?.criteria||[]).filter(c=>!CRIT_PRESET.some(p=>p[0]===c.id)).map(c=>`<button type="button" class="chip${W.crit.includes(c.id)?" on":""}" data-wc="${esc(c.id)}" aria-pressed="${W.crit.includes(c.id)}">${esc(c.label)}</button>`).join("")}</div></div>
  <label class="fld"><span>En une phrase</span><input name="notes" value="${esc(W.notes)}" placeholder="Ex. nature, calme, un peu de camping, tout en cabine"></label>
  ${`<label class="chk big"><input type="checkbox" name="research"${W.research?" checked":""}><span><b>Préparer une recherche avec les vrais prix</b><small>Le carnet écrit la demande, vous la collez dans une conversation avec Claude. Les fiches arrivent dans Rêver.</small></span></label>`}`:""}
 </div><div class="df">${st>1?`<button type="button" class="btn" id="nwb">Retour</button>`:`<button type="button" class="btn" data-close>Annuler</button>`}<span style="flex:1"></span><button class="btn pri">${st<3?"Continuer":"Créer le voyage"}</button></div></form>`,dl=>{
  const f=dl.querySelector("#nw"),keep=()=>{const F=new FormData(f);if(st===1){W.name=str(F.get("name"),80).trim();W.start=F.get("start");W.end=F.get("end");W.flex=!!F.get("flex")}if(st===2){W.cap=+F.get("cap")||W.cap}if(st===3){W.notes=str(F.get("notes"),600);W.research=!!F.get("research")}};
  const b=dl.querySelector("#nwb");b&&(b.onclick=()=>{keep();W.step--;draw()});
  dl.querySelectorAll("[data-ro]").forEach(x=>x.onclick=()=>{W.orig.splice(+x.dataset.ro,1);keep();draw()});
  const ao=dl.querySelector("#addo");ao&&(ao.onclick=()=>{const v=dl.querySelector("#newo").value.trim();if(v&&!W.orig.includes(v))W.orig.push(str(v,40));keep();draw()});
  const no=dl.querySelector("#newo");no&&(no.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();ao.click()}});
  dl.querySelectorAll("[data-tr]").forEach(x=>x.onclick=()=>{W.trav=Math.max(1,Math.min(12,W.trav+ +x.dataset.tr));keep();draw()});
  const rg=dl.querySelector("[name=cap]");rg&&(rg.oninput=()=>{dl.querySelector("#capv").textContent=eur(rg.value)});
  dl.querySelectorAll("[data-wm]").forEach(x=>x.onclick=()=>{keep();const k=x.dataset.wm,on=!W.moods.includes(k);W.moods=on?[...W.moods,k]:W.moods.filter(y=>y!==k);if(on)for(const c of MOODS.find(m=>m[0]===k)[3])if(!W.crit.includes(c))W.crit.push(c);draw()});
  dl.querySelectorAll("[data-wc]").forEach(x=>x.onclick=()=>{keep();const k=x.dataset.wc;W.crit=W.crit.includes(k)?W.crit.filter(y=>y!==k):[...W.crit,k];draw()});
  f.onsubmit=e=>{e.preventDefault();keep();
   if(st===1){if(!W.name){toast("Donnez un nom au voyage");return}if(!(W.start<W.end)){toast("Le retour doit suivre le départ");return}}
   if(st===2&&!W.orig.length){toast("Ajoutez au moins une ville de départ");return}
   if(st<3){W.step++;draw();return}
   const id=W.id=W.id||nid(),combos=[];const deps=W.flex?[W.start,addD(W.start,1)]:[W.start],rets=W.flex?[addD(W.end,-1),W.end]:[W.end];
   for(const a of deps)for(const r of rets)if(a<r)combos.push({id:"c"+a.slice(5).replace("-","")+r.slice(5).replace("-",""),dep:a,ret:r});
   const moodTxt=W.moods.map(k=>MOODS.find(m=>m[0]===k)[2]).join(" ; "),notes=[W.notes,moodTxt].filter(Boolean).join(". ");
   const doc={id,name:W.name,status:"idee",start:W.start,end:W.end,travellers:W.trav,cap:W.cap,notes:str(notes,600),combos,origins:W.orig.map((l,i)=>({id:"o"+(i+1)+nid().slice(0,4),label:l})),airports:{},
    criteria:[...CRIT_PRESET.filter(c=>W.crit.includes(c[0])).map(c=>({id:c[0],label:c[1],w:c[2]})),...(lastT?.criteria||[]).filter(c=>W.crit.includes(c.id)&&!CRIT_PRESET.some(p=>p[0]===c.id)).map(c=>({id:c.id,label:c.label,w:c.w}))],budgetW:1.3,settings:{...DEF,tent:W.moods.includes("road")?2:0},members:me?[me]:[],created:Date.now()};
   if(W.research)doc.research={status:"pending",ask:`Trouver 6 à 8 destinations pour « ${W.name} » : ${notes||"selon nos critères"}.`,at:today(),by:me||""};
   saving(f,()=>put("trips/"+id,doc),()=>{S.tid=id;lsSet("carnet.tid",id);if(!S.trips.some(x=>x.id===id))S.trips.push(normTrip(doc));watchTrip();closeDlg();go("rever");toast(W.research?"Voyage créé. Copiez la demande pour lancer la recherche.":"Voyage créé. Ajoutez vos premières destinations.",4500)})};
 })};
 draw();
}

/* ---------- price watch ---------- */
function pxHist(destId,c,o){return S.px.filter(x=>x.dest===destId&&(!c||x.combo===c)&&(!o||x.origin===o)).sort((a,b)=>String(a.at).localeCompare(String(b.at)))}
function spark(vals,w=132,h=34){const v=vals.filter(x=>x!=null&&isFinite(x));if(!v.length)return"";const mn=Math.min(...v),mx=Math.max(...v),dx=v.length>1?w/(v.length-1):0,Y=x=>mx===mn?h/2:h-3-(x-mn)/(mx-mn)*(h-6);
 const pts=v.map((x,i)=>`${(v.length>1?i*dx:w/2).toFixed(1)},${Y(x).toFixed(1)}`);return `<svg class="spk" viewBox="-3 0 ${w+6} ${h}" aria-hidden="true">${v.length>1?`<polyline points="${pts.join(" ")}"/>`:""}<circle cx="${pts[pts.length-1].split(",")[0]}" cy="${pts[pts.length-1].split(",")[1]}" r="3"/></svg>`}
function trendTxt(v){const x=v.filter(y=>y!=null&&isFinite(y));if(!x.length)return"";const l=x[x.length-1],p=x.length>1?x[x.length-2]:null,mn=Math.min(...x);
 return `${p!=null&&p!==l?`<span class="${l<p?"dn":"up"}">${l<p?"−":"+"}${eur(Math.abs(l-p))} depuis le relevé précédent</span>`:x.length>1?"stable depuis le relevé précédent":"premier relevé"}${x.length>1?(l<=mn?" · <b>au plus bas relevé</b>":` · plus bas relevé ${eur(mn)}`):""}`}
function priceWatchHTML(t,Pl){
 if(!Pl?.d)return"";const H=pxHist(Pl.d.id,Pl.c.id,Pl.o),age=priceAge(t,Pl),ASK='<button class="btn sm" data-askp style="justify-self:start">Demander un relevé à Claude</button>';
 if(!H.length)return `<section class="pw"><div class="pw-h"><b>Suivi des prix</b><span class="note">Pas encore de relevé pour ces dates.</span></div>${ASK}</section>`;
 const fl=H.map(x=>x.fl==null?null:+x.fl),car=H.map(x=>x.car==null?null:+x.car),last=H[H.length-1];
 const row=(l,v,u)=>{const x=v.filter(y=>y!=null);if(!x.length)return"";return `<div class="pw-r"><div><span class="lab">${l}</span><b>${eur(x[x.length-1])}</b>${u?`<small>${u}</small>`:""}</div>${spark(v)}<p>${trendTxt(v)}</p></div>`};
 return `<section class="pw"><div class="pw-h"><b>Suivi des prix</b><span class="note">${H.length} relevé${H.length>1?"s":""} · dernier le ${esc(dDay(last.at))}${last.src?" · "+esc(last.src):""}</span></div>
 <div class="pw-g">${row("Vols",fl,"par personne, aller et retour")}${row("Voiture",car,last.carNote?esc(last.carNote):"")}</div>
 ${(last.legs||[]).length?`<p class="note">${last.legs.map(l=>`${esc(l.l)} : ${eur(l.p)}${l.dir===0?" (avec escale)":""}`).join(" · ")}</p>`:""}
 <p class="note">${age>14?`<b>Ce prix a ${age} jours</b> : il a pu bouger. `:""}Les relevés se font à la demande, dans une conversation avec Claude.</p>${ASK}</section>`;
}

/* ---------- attachments on bookings ---------- */
const fileIcon=f=>/pdf/.test(f.type||"")?"doc":"clip";
function attList(files){return (files||[]).map(f=>`<span class="att-i"><a data-asset-href="${esc(f.id)}" href="#" target="_blank" rel="noopener">${ic(fileIcon(f))}${esc(f.name||"Confirmation")}</a><button type="button" class="btn ghost sm" data-att-rm="${esc(f.id)}" aria-label="Retirer ${esc(f.name||"")}">${ic("x")}</button></span>`).join("")}
function hydrateLinks(root){root.querySelectorAll("[data-asset-href]").forEach(async a=>{const id=a.dataset.assetHref;a.href="/_blob/"+encodeURIComponent(id)})}
function bindAtt(t,p,dl){
 const box=dl.querySelector("#attl");if(!box)return;const path=`trips/${t.id}/bk/${p.key}`;
 const curDoc=()=>S.bk.find(b=>b.id===p.key)||{id:p.key,status:"",amount:"",label:p.label,date:p.date,n:p.n||""};
 const paint=files=>{box.innerHTML=attList(files);hydrateLinks(box);box.querySelectorAll("[data-att-rm]").forEach(b=>b.onclick=async()=>{const id=b.dataset.attRm,doc=curDoc(),rest=(doc.files||[]).filter(f=>f.id!==id);if(!await put(path,{...doc,files:rest}))return;paint(rest);assets?.delete(id).catch(()=>{});toast("Confirmation retirée")})};
 paint(curDoc().files);
 const inp=dl.querySelector("#attf");inp&&(inp.onchange=async()=>{const f=inp.files?.[0];inp.value="";if(!f)return;
  if(f.size>15e6){toast("Fichier trop lourd (15 Mo au plus)");return}
  if(!/^(application\/pdf|image\/)/.test(f.type)){toast("Un PDF ou une image, s'il vous plaît");return}
  toast("Envoi de la confirmation…",8000);
  try{const a=await assets.upload(f),doc=curDoc(),files=[...(doc.files||[]),{id:a.id,name:str(f.name,80),type:f.type,size:f.size}];if(!await put(path,{...doc,files})){assets.delete(a.id).catch(()=>{});return}paint(files);toast("Confirmation jointe")}
  catch(e){toast(e?.code==="unsupported_type"?e.message:"La confirmation n'a pas pu être envoyée")}});
}
function confLinks(b){return (b?.files||[]).map(f=>`<a class="conf" data-asset-href="${esc(f.id)}" href="#" target="_blank" rel="noopener">${ic(fileIcon(f))}${esc(f.name||"Confirmation")}</a>`).join("")}

/* ---------- route book (PDF) ---------- */
const CP1252=new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");
function pdfT(s){return String(s??"").replace(/[\u202f\u00a0\u2009]/g," ").replace(/[→↔⇄]/g,"–").replace(/≈/g,"env. ").replace(/[“”]/g,'"').split("").filter(c=>{const k=c.charCodeAt(0);return c==="\n"||(k>=32&&k<127)||(k>=160&&k<=255)||CP1252.has(c)}).join("")}
async function routeBook(t){
 const J=await loadPDF();if(!J)return;
 const Pl=planEst(t);if(!Pl||Pl.noFlight){toast("Choisissez d'abord une destination et ses dates");return}
 const B=budget(t,Pl),r=Pl.base,d=Pl.d,c=Pl.c,doc=new J({unit:"pt",format:"a4"}),Wp=595.3,Hp=841.9,M=46,CW=Wp-2*M;let y=M;
 const INK=[29,28,26],MUT=[111,106,98],ACC=[131,99,63],LINE=[226,221,212];
 const col=a=>doc.setTextColor(...a),font=(f,s,sz)=>{doc.setFont(f,s);doc.setFontSize(sz)};
 const need=h=>{if(y+h>Hp-M-14){doc.addPage();y=M}};
 const para=(txt,sz=10,f="helvetica",s="normal",color=INK,lh=1.4,ind=0)=>{font(f,s,sz);col(color);for(const l of doc.splitTextToSize(pdfT(txt),CW-ind)){need(sz*lh);doc.text(l,M+ind,y+sz);y+=sz*lh}};
 const h2=txt=>{y+=12;need(40);font("times","normal",19);col(INK);doc.text(pdfT(txt),M,y+18);y+=26;doc.setDrawColor(...LINE);doc.setLineWidth(.6);doc.line(M,y,M+CW,y);y+=10};
 /* cover */
 font("helvetica","bold",8.5);col(ACC);doc.text("CARNET DE ROUTE",M,y+8,{charSpace:1.4});y+=22;
 font("times","normal",34);col(INK);for(const l of doc.splitTextToSize(pdfT(d.name),CW)){doc.text(l,M,y+30);y+=36}y+=4;
 para(`${dLong(c.dep)} – ${dLong(c.ret)} ${pd(c.ret).getFullYear()} · ${Pl.N} nuits · ${+t.travellers||2} voyageurs`,11.5,"helvetica","normal",MUT);
 para(`${r.mode==="ow"?"Aller simple "+routeTxt(r):"Boucle depuis "+cityA(d)} · ${flTxt(r)} · depuis ${t.origins.find(o=>o.id===Pl.o)?.label||""}`,10.5,"helvetica","normal",MUT);
 para(`Budget prévu ${B.miss.length?"(incomplet) ":""}${eur(B.total)}${B.sure?` · ${eur(B.sure)} réservés`:""}${t.cap?` · plafond ${eur(t.cap)}`:""}`,10.5,"helvetica","bold",INK);y+=10;
 /* map */
 const pts=mapPts(Pl).filter(p=>p.ok),kmD=(a,b)=>{const q=Math.PI/180;return 6371*Math.hypot((b.lng-a.lng)*q*Math.cos((a.lat+b.lat)/2*q),(b.lat-a.lat)*q)};
 for(let k=pts.length-1;k>0;k--)if(kmD(pts[k],pts[k-1])<25){if(pts[k].last)pts[k-1].end=1;pts[k-1].n+=pts[k].n;pts.splice(k,1)}
 if(pts.length>=2){const mw=CW,mh=300,pr=fitProj(pts,mw,mh,40,1.4),ox=M,oy=y;need(mh);
  doc.setFillColor(236,241,242);doc.rect(ox,oy,mw,mh,"F");
  doc.saveGraphicsState();doc.rect(ox,oy,mw,mh,null);doc.clip();doc.discardPath();
  doc.setFillColor(250,249,246);doc.setDrawColor(201,195,184);doc.setLineWidth(.5);
  const v=pr.view;for(const ring of land()){if(ring.b[2]<v[0]||ring.b[0]>v[2]||ring.b[3]<v[1]||ring.b[1]>v[3])continue;const P2=[];let lx=null,ly=null;for(const[lo,la]of ring.pts){const x=ox+pr.X(lo),yy=oy+pr.Y(la);if(lx!==null&&Math.abs(x-lx)<.8&&Math.abs(yy-ly)<.8)continue;P2.push([x,yy]);lx=x;ly=yy}if(P2.length<3)continue;doc.lines(P2.slice(1).map((p,i)=>[p[0]-P2[i][0],p[1]-P2[i][1]]),P2[0][0],P2[0][1],[1,1],"FD",true)}
  doc.restoreGraphicsState();
  doc.setDrawColor(...INK);doc.setLineWidth(1.3);for(let i=1;i<pts.length;i++)doc.line(ox+pr.X(pts[i-1].lng),oy+pr.Y(pts[i-1].lat),ox+pr.X(pts[i].lng),oy+pr.Y(pts[i].lat));
  for(const p of pts){const x=ox+pr.X(p.lng),yy=oy+pr.Y(p.lat);if(p.night==="tente"){doc.setFillColor(...ACC);doc.triangle(x-5,yy+4,x,yy-5,x+5,yy+4,"F")}else{doc.setFillColor(...INK);doc.circle(x,yy,3.6,"F")}
   font("times","bold",12);col(INK);const right=x<ox+mw*.62;doc.text(pdfT(shortPlace(p.place)),right?x+8:x-8,yy-1,{align:right?"left":"right"});font("helvetica","normal",8);col(MUT);doc.text(pdfT(p.last?"vol retour":[p.first&&"arrivée",p.n&&nn(p.n)+(p.night==="tente"?" sous tente":""),p.end&&"vol retour"].filter(Boolean).join(" · ")),right?x+8:x-8,yy+9,{align:right?"left":"right"})}
  doc.setDrawColor(...LINE);doc.setLineWidth(.6);doc.rect(ox,oy,mw,mh,"S");y+=mh+6;
  if(Pl.km)para(`Environ ${Math.round(Pl.km)} km de route`,9,"helvetica","normal",MUT)}
 /* days */
 h2("Jour par jour");
 const cd=carDates(Pl),vb=B.posts.find(p=>p.key==="vols")?.bk,cbk=B.posts.find(p=>p.key==="voiture")?.bk;
 for(let i=0;i<=Pl.N;i++){const date=addD(c.dep,i),x=S.days.find(q=>q.date===date)||{},last=i===Pl.N,stay=B.posts.find(p=>p.cat==="nuit"&&p.date<=date&&date<p.date2),sb=stay?.bk;
  need(60);font("helvetica","bold",8.5);col(ACC);doc.text(pdfT(`JOUR ${i+1} · ${dLong(date).toUpperCase()}`),M,y+9,{charSpace:.6});y+=14;
  font("times","normal",16);col(INK);doc.text(pdfT(shortPlace(x.place)||(last?"Retour":"Étape à définir")),M,y+14);y+=20;
  const ev=[];if(i===0)ev.push(`Vol aller : ${flTxt(r)}${vb?.time?" · "+vb.time:""}${vb?.ref?" · n° "+vb.ref:""}`);if(last)ev.push(`Vol retour${vb?.time?" · "+vb.time:""}${vb?.ref?" · n° "+vb.ref:""}`);
  if(cd&&cd.pick===date)ev.push(`Retrait de la voiture à ${cd.from}${cbk?.time?" · "+cbk.time:""}${cbk?.ref?" · n° "+cbk.ref:""}${cbk?.addr?" · "+cbk.addr:""}`);if(cd&&cd.drop===date)ev.push(`Retour de la voiture à ${cd.to}`);
  for(const e of ev)para("• "+e,10,"helvetica","bold",INK);
  if(!last)para(`Nuit : ${NIGHT[x.night]||"à décider"}${x.km?` · ${x.km} km`:""}${sb?.addr?` · ${sb.addr}`:""}${sb?.time?` · arrivée ${sb.time}`:""}${sb?.ref?` · n° ${sb.ref}`:""}`,10,"helvetica","normal",MUT);
  if(x.notes)para(x.notes,10,"helvetica","normal",INK);y+=8}
 /* bookings */
 h2("Réservations");
 for(const p of B.posts){need(30);const b=p.bk;font("helvetica","bold",10.5);col(INK);doc.text(pdfT(p.label),M,y+11);font("helvetica","normal",10.5);doc.text(pdfT(`${p.booked?"":"env. "}${eur(p.val)}`),M+CW,y+11,{align:"right"});y+=15;
  para([`${dShort(p.date)}${p.date2&&p.date2!==p.date?" – "+dShort(p.date2):""}`,p.booked?(BKST[b.status]||""):"à réserver",b?.ref&&"n° "+b.ref,b?.addr,b?.note].filter(Boolean).join(" · "),9,"helvetica","normal",MUT);y+=4}
 para(`Total prévu ${eur(B.total)}, restos compris (${eur(Pl.restos)}).`,10,"helvetica","bold",INK);
 /* good to know */
 const tips=[d.warn,S.items.filter(i=>!i.done&&i.cat==="Sur place").map(i=>i.text).join(" · ")].filter(Boolean);
 const EU=/portugal|espagne|italie|grèce|croatie|france|malte|chypre|canaries|majorque|sicile|sardaigne|andalousie|madère|açores|corse|baléares/i;
 if(tips.length||EU.test(d.country||"")){h2("À savoir");for(const s of tips)para(s,10);if(EU.test(d.country||""))para("Urgences : 112, numéro d'urgence européen.",10,"helvetica","bold")}
 const n=doc.getNumberOfPages();for(let k=1;k<=n;k++){doc.setPage(k);font("helvetica","normal",8);col(MUT);doc.text(pdfT(`${t.name} · carnet de route · ${k}/${n}`),Wp/2,Hp-24,{align:"center"})}
 const data=doc.output("arraybuffer"),fn=pdfT(`Carnet de route ${d.name.replace(/[^\p{L}\p{N} -]/gu," ")}`).replace(/\s+/g," ").trim()+".pdf";
 if(!downloads){toast("Le téléchargement n'est pas disponible ici");return}
 try{await downloads.save({filename:fn,data})}catch(e){if(e?.code==="declined")return;toast(e?.code==="host_unavailable"?"Ouvrez le carnet sur un ordinateur ou dans un navigateur pour enregistrer le PDF":"Le PDF n'a pas pu être enregistré")}
}

/* the PDF library is a separate file, loaded only when a PDF is asked for */
let _pdfP=null;
function loadPDF(){if(window.jspdf?.jsPDF)return Promise.resolve(window.jspdf.jsPDF);
 toast("Préparation du PDF…",4000);
 _pdfP=_pdfP||new Promise(res=>{const s=document.createElement("script");s.src="jspdf.umd.min.js";s.onload=()=>res(window.jspdf?.jsPDF||null);s.onerror=()=>{_pdfP=null;res(null)};document.head.append(s)});
 return _pdfP.then(J=>{if(!J)toast("Le générateur de PDF n'a pas pu se charger : réessayez");return J})}
const blobData=id=>fetch("/_blob/"+encodeURIComponent(id)).then(r=>r.ok?r.blob():null).then(b=>b&&new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=()=>res(null);f.readAsDataURL(b)})).catch(()=>null);
const imgSize=src=>new Promise(res=>{const i=new Image();i.onload=()=>res([i.naturalWidth,i.naturalHeight]);i.onerror=()=>res(null);i.src=src});
/* memory book: one page per day with its photo and sentence */
async function memoryBook(t){
 const J=await loadPDF();if(!J)return;const c=planCombo(t);if(!c){toast("Choisissez d'abord la destination et les dates");return}
 const d=S.dests.find(x=>x.id===t.chosen),doc=new J({unit:"pt",format:"a4"}),Wp=595.3,Hp=841.9,M=56,N=nightsOf(c);
 const INK=[29,28,26],MUT=[111,106,98],ACC=[131,99,63];
 doc.setFont("helvetica","bold");doc.setFontSize(9);doc.setTextColor(...ACC);doc.text("CARNET SOUVENIR",M,Hp/2-60,{charSpace:1.4});
 doc.setFont("times","normal");doc.setFontSize(40);doc.setTextColor(...INK);doc.text(doc.splitTextToSize(pdfT(d?.name||t.name),Wp-2*M),M,Hp/2-14);
 doc.setFont("helvetica","normal");doc.setFontSize(12);doc.setTextColor(...MUT);doc.text(pdfT(`${dLong(c.dep)} – ${dLong(c.ret)} ${pd(c.ret).getFullYear()}`),M,Hp/2+30);
 let n=0;
 for(let i=0;i<=N;i++){const date=addD(c.dep,i),m=S.mem.find(x=>x.date===date),dy=S.days.find(x=>x.date===date)||{};if(!m||(!m.photo&&!m.text))continue;n++;
  doc.addPage();let y=M;doc.setFont("helvetica","bold");doc.setFontSize(9);doc.setTextColor(...ACC);doc.text(pdfT(`JOUR ${i+1} · ${dLong(date).toUpperCase()}`),M,y,{charSpace:.6});y+=26;
  doc.setFont("times","normal");doc.setFontSize(26);doc.setTextColor(...INK);doc.text(pdfT(shortPlace(dy.place)||""),M,y);y+=22;
  if(m.photo){const src=await blobData(m.photo),sz=src&&await imgSize(src);if(sz){const w=Wp-2*M,h=Math.min(w*sz[1]/sz[0],Hp-y-200);const ww=h*sz[0]/sz[1];try{doc.addImage(src,/png/.test(src.slice(5,20))?"PNG":"JPEG",M+(w-ww)/2,y,ww,h);y+=h+26}catch(e){}}}
  if(m.text){doc.setFont("times","italic");doc.setFontSize(17);doc.setTextColor(...INK);for(const l of doc.splitTextToSize(pdfT(m.text),Wp-2*M)){doc.text(l,M,y);y+=24}}}
 if(!n){toast("Ajoutez d'abord une photo ou une phrase à un jour");return}
 try{await downloads.save({filename:pdfT(`Carnet souvenir ${(d?.name||t.name).replace(/[^\p{L}\p{N} -]/gu," ")}`).replace(/\s+/g," ").trim()+".pdf",data:doc.output("arraybuffer")})}catch(e){if(e?.code!=="declined")toast("Le PDF n'a pas pu être enregistré")}
}

/* ---------- keep typing across a new version of the carnet ---------- */
let DLGCTX=null,HOTD=null,hotDone=false;
function hotState(){const f=dlg.open?dlg.querySelector("form"):null,vals={};
 if(f)for(const e of f.elements){if(!e.name||/^(file|hidden|submit|button)$/.test(e.type))continue;vals[e.name]=e.type==="checkbox"?e.checked:e.value}
 return{tid:S.tid,hash:location.hash,ctx:dlg.open&&DLGCTX?JSON.parse(JSON.stringify(DLGCTX)):null,vals}}
function hotRestore(){
 if(hotDone||!HOTD||!S.ready)return;const t=trip();if(!t||t.id!==HOTD.tid)return;const c=HOTD.ctx;
 const ready=c.k==="dest"?S.dests.some(d=>d.id===c.id):c.k==="bk"?S.dests.length>0:true;if(!ready)return;
 hotDone=true;const V=HOTD.vals||{};HOTD=null;
 try{if(c.k==="dest"){const d=S.dests.find(x=>x.id===c.id);d&&editDest(t,d,null,c.tab)}
  else if(c.k==="bk"){const Pl=planEst(t),p=Pl&&budget(t,Pl).posts.find(x=>x.key===c.key);p&&bkDialog(t,p)}
  else if(c.k==="rs")researchDlg(t,V.ask);
  else if(c.k==="nw"){newTrip(c.W);return}
  else return;
  for(const[n,v]of Object.entries(V)){const e=dlg.querySelector(`[name="${String(n).replace(/["\\]/g,"")}"]`);if(!e)continue;if(e.type==="checkbox")e.checked=!!v;else e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}
  if(c.k==="bk"&&c.st!=null)dlg.querySelector(`[data-seg="bst"] [data-v="${c.st}"]`)?.click();
  toast("Votre saisie en cours a été gardée",4000)}catch(e){}
}
