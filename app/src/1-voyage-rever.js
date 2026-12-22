
/* ---------- Claude ---------- */
let busy=null;
async function askJSON(prompt,label){
 if(!sample){toast("Claude n'est pas disponible ici");return null}
 busy={label,ctl:new AbortController()};document.activeElement?.blur?.();render();if(dlg.open)paintBusy();
 try{let v;
  if(typeof sample.json==="function")v=await sample.json(prompt,{signal:busy.ctl.signal,modelTier:"complex"});
  else{const r=await sample(prompt,{signal:busy.ctl.signal,modelTier:"complex"});const m=String(r.text||"").match(/\{[\s\S]*\}/);v=m?JSON.parse(m[0]):null}
  if(typeof v==="string"){const m=v.match(/\{[\s\S]*\}/);v=m?JSON.parse(m[0]):null}
  return v&&typeof v==="object"?v:null;
 }catch(e){if(e?.code==="not_granted"){sample=null;toast("Accès à Claude refusé pour cette page")}else if(e?.code==="rate_limited")toast("Claude est très sollicité, réessayez dans une minute");else if(e?.name!=="AbortError")toast("Claude n'a pas pu répondre");return null}
 finally{busy=null;render();if(dlg.open)paintBusy()}
}
const busyHTML=()=>busy?`<div class="ai" role="status"><div class="row"><span class="load"></span><span>${esc(busy.label)}</span><span class="mut" style="font-size:13px">20 à 60 secondes</span><button class="btn sm" data-abort style="margin-left:auto">Annuler</button></div></div>`:"";
function paintBusy(){const b=dlg.querySelector("[data-busy]");if(b){b.innerHTML=busyHTML();bindAbort(b)}}
const bindAbort=root=>{const a=(root||document).querySelector("[data-abort]");a&&(a.onclick=()=>busy?.ctl.abort())};
function tripCtx(t){return `Voyage « ${t.name} » pour ${pHeads(partyOf(t))} personne(s), ${pTxt(partyOf(t))}, départ au plus tôt le ${t.start}, retour au plus tard le ${t.end}. Budget maximum ${t.cap||"non fixé"} € en plus des dépenses habituelles (courses et essence non comptées).
Villes de départ (id : nom) : ${t.origins.map(o=>`${o.id} : ${o.label}`).join(" ; ")}.
Combinaisons de dates (id : aller → retour) : ${t.combos.map(c=>`${c.id} : ${c.dep} → ${c.ret}`).join(" ; ")}.
Critères notés de 1 à 5 (id : libellé) : ${(t.criteria||[]).map(c=>`${c.id} : ${c.label}`).join(" ; ")||"aucun"}.
${t.notes?"Préférences des voyageurs : "+t.notes:""}`}
const clampN=(v,a,b)=>Math.max(a,Math.min(b,num(v)));
function cleanDest(t,v){
 const d={name:str(v.name,80),country:str(v.country,60),kind:KINDS[v.kind]?v.kind:guessKind(str(v.name),str(v.country)),route:str(v.route),warn:str(v.warn),notes:str(v.notes),iata:/^[A-Za-z]{3}$/.test(v.iata||"")?v.iata.toUpperCase():"",climNote:str(v.climNote,80),cp:str(v.cp,80),renter:str(v.renter,60),rating:"",lat:Math.abs(num(v.lat))<=90&&num(v.lat)?Math.round(num(v.lat)*1e3)/1e3:"",lng:Math.abs(num(v.lng))<=180&&num(v.lng)?Math.round(num(v.lng)*1e3)/1e3:"",A:str(v.A,60),B:str(v.B,60),ca:clampN(v.ca,0,30)||"",cb:clampN(v.cb,0,30)||"",pk:clampN(v.pk,0,200)||"",back:clampN(v.back,0,500)||"",
  air:clampN(v.air,-30,50)||"",sun:clampN(v.sun,0,16)||"",sea:clampN(v.sea,0,35)||"",car5:clampN(v.car5,0,5000)||"",camp:clampN(v.camp,0,500)||"",bnb:clampN(v.bnb,0,2000)||"",men:clampN(v.men,0,300),hot:clampN(v.hot,0,2000)||"",resto:clampN(v.resto,0,1000)||"",sc:{},fl:{},est:{fl:true,car:true},flAt:today(),votes:{}};
 for(const c of t.criteria||[]){const x=Math.round(num(v.sc?.[c.id]));if(x>=1&&x<=5)d.sc[c.id]=x}
 for(const c of t.combos){d.fl[c.id]={};for(const o of t.origins){const f=v.fl?.[c.id]?.[o.id];if(Array.isArray(f)&&num(f[0])>0)d.fl[c.id][o.id]=[Math.round(num(f[0])),f[1]?1:0,str(f[2],4).toUpperCase()]}}
 return d;
}
async function claudeDest(t,name){
 const v=await askJSON(`${tripCtx(t)}

Estime de façon réaliste et prudente le coût et l'intérêt de la destination « ${name} » pour ce voyage, en roadtrip avec voiture de location, quelques nuits en tente dans des campings autorisés et le reste en logement. Prix pour 2 personnes. Vols : prix aller-retour par personne en euros, bagage cabine seul, réservé quelques mois à l'avance, pour chaque combinaison de dates et chaque ville de départ, et si un vol direct existe habituellement ces jours-là.
Réponds uniquement par un objet JSON, sans texte autour :
{"name":"nom court","country":"pays ou région","kind":"ile|cote|montagne|ville|desert|volcan","route":"itinéraire roadtrip conseillé, 1 à 2 phrases","warn":"points d'attention concrets, 1 à 2 phrases","notes":"accueil, usages, ambiance, 1 phrase","cp":"règle de camping en 5 mots","climNote":"lieu de référence du climat","air":maximale moyenne en °C,"sun":heures de soleil par jour,"sea":température de la mer en °C ou 0,"car5":prix total d'une petite voiture manuelle 5 jours chez un loueur bien noté,"renter":"type de loueur conseillé","camp":nuit de camping pour 2 avec tente et voiture,"bnb":nuit en logement entier Airbnb pour 2 hors frais de ménage,"men":frais de ménage par réservation,"hot":nuit en hôtel simple ou pension pour 2,"resto":repas simple au restaurant pour 2,"iata":"code IATA de l'aéroport d'arrivée","lat":latitude du centre de la zone visitée,"lng":longitude,"sc":{"idCritère":note 1 à 5},"fl":{"idCombinaison":{"idDépart":[prix,1 si direct sinon 0,"code IATA de l'aéroport de départ"]}}}
Si le voyage relie naturellement deux villes avec quelques nuits en ville sans voiture, ajoute aussi "A":"ville d'arrivée","B":"autre ville","ca":nuits à A sans voiture,"cb":nuits à B sans voiture,"pk":parking par nuit à B,"back":péages du retour B vers A. Sinon, omets ces champs.`,"Claude prépare la fiche de "+name+"…");
 return v?cleanDest(t,v):null;
}

/* ---------- home ---------- */
const CRIT_PRESET=[["calme","Calme, hors des foules",1.5],["road","Roadtrip",1.5],["bain","Baignade",1.2],["camp","Camping",1],["lgbt","Accueil LGBT",2],["hz","Sans marchandage",1.2],["cult","Culture, visites",1],["gastro","Gastronomie",1],["rando","Randonnée",1],["chaleur","Chaleur",1]];
function tripArt(t){const d=S.dests.find(x=>x.id===t.chosen);if(d&&t.id===S.tid)return pic(d);return art(d?.kind||t.kind||"ile",t.chosenName||t.name)}
function vHome(){
 const m=$("#main");
 if(!db){m.innerHTML=`<div class="empty"><h2>Connexion nécessaire</h2><p>Le carnet garde vos voyages sur claude.ai, rien que pour vous. Ouvrez-le connecté à votre compte.</p></div>`;return}
 const L=[...S.trips].sort((a,b)=>String(a.start).localeCompare(String(b.start)));
 m.innerHTML=`<div class="ph"><h1>Vos voyages</h1><button class="btn pri" id="newt">${ic("plus")}Nouveau voyage</button></div>
 <a class="xban" href="#explorer"><span class="art">${art("lac","explorer")}</span><span><b>Où aller, et comment ?</b><small>${xAll().length} idées rangées par durée, mode et but de voyage.</small></span><span class="btn sm">Explorer</span></a>
 ${L.length?`<div class="trips">${L.map(t=>{const dd=daysTo(t.plan?.combo?t.combos.find(c=>c.id===t.plan.combo)?.dep:t.start);return `<button class="trip" data-t="${esc(t.id)}"><span class="art">${tripArt(t)}</span><span class="tb"><span class="meta"><span class="pill ink">${esc(STATUS[t.status]||"Rêver")}</span>${dd!=null&&dd>=0?`<span class="pill">dans ${dd} jour${dd>1?"s":""}</span>`:""}</span><h2>${esc(t.name)}</h2><span class="mut" style="font-size:14px">${t.chosenName?esc(t.chosenName)+" · ":""}${esc(dDay(t.start))} → ${esc(dDay(t.end))} · ${esc(pTxt(partyOf(t)))}</span></span></button>`}).join("")}</div>`
 :`<div class="empty"><h2>Votre premier voyage</h2><p>Une période, vos aéroports de départ, un budget : le carnet s'occupe du reste, de l'idée au retour.</p><div class="acts2" style="justify-content:center"><button class="btn pri" id="newt2">${ic("plus")}Créer un voyage</button>${""}</div></div>`}`;
 const bi=$("#bki0");bi&&(bi.onchange=e=>{const f=e.target.files?.[0];e.target.value="";f&&importFile(f)});
 m.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{S.tid=b.dataset.t;try{localStorage.setItem("carnet.tid",S.tid)}catch(e){}watchTrip();joinTrip();go("voyage")});
 [$("#newt"),$("#newt2")].forEach(b=>b&&(b.onclick=()=>newTrip()));
}
/* ---------- trip overview ---------- */
function vTrip(t){
 const m=$("#main"),R=evalAll(t).filter(r=>!r.miss.length),cap=+t.cap||Infinity;
 const loves=S.dests.filter(d=>isLove(t,d)),todo=S.dests.filter(d=>!myPick(d)),P=planEst(t);
 const dep=P?P.c.dep:t.start,dd=daysTo(dep),items=S.items,done=items.filter(i=>i.done).length,spent=S.exp.filter(e=>!e.out).reduce((s,e)=>s+num(e.amount),0);
 const stage=t.status==="encours"||t.status==="fini"||(dd!=null&&dd<=2)?3:t.chosen?2:loves.length>=2?1:0;
 const st=[["rever","Rêver",S.dests.length?`${S.dests.length} destinations${todo.length?` · ${todo.length} à trier`:""}`:"aucune destination"],["choisir","Choisir",t.chosenName?esc(t.chosenName):`${loves.length} coup${loves.length>1?"s":""} de cœur`],["preparer","Préparer",items.length?`${done} sur ${items.length} prêts`:"à commencer"],["partir","Partir",spent?eur(spent)+" dépensés":"le jour venu"]].filter(x=>x[0]!=="partir"||goOn(t));
 const T=[];
 if(!S.dests.length)T.push(["rever","Ajouter des destinations","À la main ou avec Claude, qui prépare une fiche complète."]);
 if(todo.length&&!t.chosen)T.push(["rever",`Trier ${todo.length} destination${todo.length>1?"s":""}`,"Ensemble, sur le même écran : on garde, on écarte, ou on en reparle."]);
 if(!t.chosen&&loves.length>=2)T.push(["choisir",`Départager vos ${loves.length} coups de cœur`,"Mettez deux finalistes face à face."]);
 const old=S.dests.filter(d=>d.flAt&&daysTo(d.flAt)<-21);if(old.length&&!t.chosen)T.push(["rever","Revérifier les prix des vols",`Relevés le ${dDay(old[0].flAt)} : ils ont pu bouger.`]);
 if(t.chosen&&!S.days.some(x=>x.place||x.night))T.push(["preparer","Esquisser l'itinéraire","Étape par étape, avec l'aide de Claude si vous voulez."]);
 if(t.chosen&&!items.length)T.push(["preparer","Créer la liste de préparation","Papiers, réservations, bagage cabine, camping."]);
const BG=P&&!P.noFlight?budget(t,P):{total:0,sure:0,miss:[],posts:[]};
 const age=P&&!P.noFlight?priceAge(t,P):null;if(age>14&&!BG.posts.find(p=>p.key==="vols")?.booked)T.unshift(["preparer","Rafraîchir le prix des vols",`Dernier relevé il y a ${age} jours : il a pu bouger.`,1]);
 if(BG.miss.length)T.unshift(["preparer","Compléter le budget",`Il manque : ${BG.miss.join(", ")}.`]);
 const DL=deadlines(t,P&&!P.noFlight?P:null).slice(0,2);DL.reverse().forEach(x=>T.unshift([x.href,x.title,`${x.sub}${x.sub?" · ":""}${daysTo(x.due)<0?"en retard, prévu avant le ":"avant le "}${dDay(x.due)}`,x.resa]));
 const cheapest=R.length?R.reduce((a,b)=>b.cost<a.cost?b:a):null,under=R.filter(r=>r.cost<=cap).length;
 m.innerHTML=`<section class="hero"><span class="art">${tripArt(t)}</span><div class="hb"><span class="pill ink" style="justify-self:start">${esc(STATUS[t.status]||"Rêver")}</span><h1>${esc(t.name)}</h1>
  ${dd!=null&&dd>=0?`<div class="count">${dd===0?"Aujourd'hui":"J−"+dd}<small>${P?`départ ${esc(dLong(dep))} pour ${esc(P.d.name)}`:`départ possible dès le ${esc(dLong(t.start))}`}</small></div>`:""}
  <span class="mut" style="font-size:14px">${esc(dDay(t.start))} → ${esc(dDay(t.end))} · ${esc(pTxt(partyOf(t)))}${isFinite(cap)?" · budget "+eur(cap):""}</span>${P?.d?`<span class="hero5">${climRow(P.d)}${(()=>{const H=P.c?pxHist(P.d.id,P.c.id,P.o).map(x=>+x.fl):[];return H.length?`<span class="hp5">${H.length>1?spark(H,64,18):""}Vols ${eur(H[H.length-1])} par personne${H.length>1?` · ${trendTxt(H)}`:""}</span>`:""})()}</span>`:""}${P&&!P.noFlight?`<a class="btn sm" href="#jour" style="justify-self:start;margin-top:6px">${ongoing(t)?"Aujourd'hui":"Le voyage jour par jour"}</a>`:""}</div></section>
 <nav class="stepper n${st.length}" aria-label="Avancement">${st.map(([h,l,s],i)=>`<a href="#${h}" class="${i<stage?"done":""}${i===stage?" now":""}"><b>${l}</b><span>${s}</span></a>`).join("")}</nav>
 <div class="two"><section class="card"><h2 style="font-size:26px;margin-bottom:4px">Prochaines étapes</h2>${T.length?`<ol class="todo">${T.slice(0,4).map((x,i)=>`<li><span class="n">${i+1}</span><span class="t">${esc(x[1])}<small>${esc(x[2])}</small></span><a class="btn sm" href="#${x[0]}"${x[3]?" data-resa":""}>Ouvrir</a></li>`).join("")}</ol>`:`<p class="mut">Tout est prêt. Bon voyage.</p>`}</section>
 <section class="card"><h2 style="font-size:26px;margin-bottom:10px">Budget</h2>${P?`<div class="big">${P.noFlight?"–":(BG.miss.length?"≥ ":"")+eur(BG.total)}</div><div class="meter"><span class="${BG.total>cap?"ov":""}" style="width:${isFinite(cap)?Math.min(100,BG.total/cap*100):0}%"></span>${BG.sure?`<span class="sure2" style="width:${isFinite(cap)?Math.min(100,BG.sure/cap*100):0}%"></span>`:""}</div><p class="note">${P.noFlight?"Prix des vols à compléter pour ces dates. ":""}${BG.miss.length?`Incomplet, il manque : ${esc(BG.miss.join(", "))}. `:""}Prévu pour ${esc(P.d.name)}${isFinite(cap)?`, sur ${eur(cap)}`:""}. ${BG.sure?eur(BG.sure)+" déjà réservés. ":""}${spent?eur(spent)+" dépensés.":""}</p>`
  :cheapest?`<div class="big">${eur(cheapest.cost)}</div><p class="note" style="margin-top:10px">L'option la moins chère : ${esc(cheapest.d.name)}, ${esc(cLabel(cheapest.combo))}. ${isFinite(cap)?`${under} destination${under>1?"s":""} sur ${R.length} sous ${eur(cap)}.`:""}</p>`:`<p class="mut">Ajoutez des destinations pour voir le budget.</p>`}</section></div>
 ${P&&!P.noFlight&&mapPts(P).filter(p=>p.ok).length>=2?`<section class="sec"><h2>L'itinéraire</h2>${mapHTML(t,P,1)}</section>`:""}`;
 m.querySelectorAll("[data-resa]").forEach(a=>a.onclick=()=>{try{localStorage.setItem("carnet.prep","resa")}catch(e){}});
}

/* ---------- dream ---------- */
const SEGS=(k,opts,val,fn)=>`<div class="seg" data-seg="${k}">${opts.map(o=>`<button type="button" data-v="${esc(o[0])}" aria-pressed="${String(val)===String(o[0])}">${esc(o[1])}</button>`).join("")}</div>`;
const rpdT=v=>v===0?"aucun":v===.5?"un jour sur deux":v===1?"un par jour":v===1.5?"trois pour deux jours":"deux par jour";
const climate=d=>d.air?`${esc(d.air)}° · ${esc(d.sun||"?")} h de soleil${d.sea?" · mer "+esc(d.sea)+"°":""}`:"";
function dreamList(t,cf){
 const cap=+t.cap||Infinity;let R=evalAll(t,cf);
 const have=new Set(R.map(r=>r.d.id)),miss=S.dests.filter(d=>!have.has(d.id));
 const cnt={all:R.length,love:R.filter(r=>isLove(t,r.d)).length,todo:R.filter(r=>!myPick(r.d)).length,out:R.filter(r=>myPick(r.d)<0).length};
 if(cf.filter==="love")R=R.filter(r=>isLove(t,r.d));else if(cf.filter==="todo")R=R.filter(r=>!myPick(r.d));else if(cf.filter==="out")R=R.filter(r=>myPick(r.d)<0);else R=R.filter(r=>myPick(r.d)>=0).concat(cf.filter==="all"?R.filter(r=>myPick(r.d)<0):[]);
 const kf={t:r=>r.cost,n:r=>r.pn,s:r=>-(r.sc||0)}[cf.sort]||(r=>r.cost),by=(a,b)=>(a.miss.length?1:0)-(b.miss.length?1:0)||kf(a)-kf(b);
 const act=R.filter(r=>myPick(r.d)>=0).sort(by),outs=R.filter(r=>myPick(r.d)<0).sort(by);
 return{list:[...act,...outs],cnt,miss,cap};
}
function setPick(t,d,v){if(!me){toast("Connectez-vous pour trier");return Promise.resolve()}return setVote(t,d.id,myPick(d)===v?0:v)}
/* write one pick in my own document, and only once my earlier picks are known. The screen follows at once, and steps back if the store refuses. */
function setVote(t,destId,v){if(!me)return Promise.resolve(false);
 return whenReady("votes",()=>{const i=S.votes.findIndex(x=>x.id===me),old=i>=0?S.votes[i]:null,path=`trips/${t.id}/votes/${me}`;let p,doc;
  if(old){doc={...old,picks:{...(old.picks||{}),[destId]:v}};S.votes[i]=doc;p=patch(path,{picks:{[destId]:v}})}
  else{const picks={};for(const d of S.dests){const q=pickOf(me,d);if(q)picks[d.id]=q}picks[destId]=v;doc={id:me,picks};S.votes.push(doc);p=put(path,doc)}
  render();return p.then(r=>{if(r===false){const j=S.votes.indexOf(doc);if(j>=0){if(old)S.votes[j]=old;else S.votes.splice(j,1);render()}}return r})})}
function bindCards(t,root){
 root.querySelectorAll(".dcard,.dc5").forEach(c=>{const d=S.dests.find(x=>x.id===c.dataset.d);if(!d)return;
  c.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openDest(t,d));
  c.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>setPick(t,d,+b.dataset.pick))});
}
function bindDream(t){
 const m=$("#main");
 m.querySelectorAll("[data-seg]").forEach(s=>s.onclick=e=>{const b=e.target.closest("button");if(b)setView({[s.dataset.seg]:b.dataset.v})});
 m.querySelectorAll("[data-tent]").forEach(b=>b.onclick=()=>setShared({tent:Math.max(0,Math.min(14,cfg().tent+ +b.dataset.tent))}));
 $("#sort").onchange=e=>setView({sort:e.target.value});
 const cw=m.querySelector(".ctlw");cw&&cw.addEventListener("toggle",()=>{if(innerWidth<=640)window._ctlOpen=cw.open});
 $("#more").onclick=()=>moreSettings(t);
 [$("#add"),$("#add2")].forEach(b=>b&&(b.onclick=()=>addDest(t)));
 const st=$("#stack");st&&(st.onclick=()=>swipeDeck(t));
 bindCards(t,m);
}
function moreSettings(t){
 const draw=()=>{const cf=cfg();return `<div class="dh"><h2>Hypothèses de budget</h2>${xBtn}</div><div class="dbody">
 <p class="note">Elles s'appliquent à toutes les destinations du voyage.</p>
 <div><label class="lab" for="h-cd">Voiture : <b>${cf.cd?cf.cd+" jours":"sans voiture"}</b> <span class="mut">(pour les boucles simples ; avec des jours en ville, la fiche le calcule)</span></label><input type="range" id="h-cd" min="0" max="14" value="${cf.cd}" style="width:100%"></div>
 <div><span class="lab">Les nuits sans tente</span>${SEGS("lod",[["best","Au moins cher"],["bnb","Airbnb"],["hot","Hôtel, pension"]],cf.lod)}</div>
 <div><label class="lab" for="h-npe">Nuits par étape : <b>${cf.npe}</b> <span class="mut">(chaque Airbnb ajoute ses frais de ménage)</span></label><input type="range" id="h-npe" min="1" max="7" value="${cf.npe}" style="width:100%"></div>
 <div><label class="lab" for="h-rpd">Restos : <b>${rpdT(cf.rpd)}</b></label><input type="range" id="h-rpd" min="0" max="2" step=".5" value="${cf.rpd}" style="width:100%"></div>
 <div><span class="lab">Niveau de prix sur place</span>${SEGS("fk",[[0,"Bas −20 %"],[1,"Moyen"],[2,"Haut +25 %"]],cf.fk)}</div>
 <label class="chk"><input type="checkbox" id="h-bag" ${cf.bag?"checked":""}>Une valise en soute pour la tente (${eur(cf.bagPrice)} aller-retour)</label>
 </div><div class="df"><button class="btn pri" data-close>Fermer</button></div>`};
 const bind=d=>{d.querySelector("#h-cd").oninput=e=>upd({cd:+e.target.value});d.querySelector("#h-npe").oninput=e=>upd({npe:+e.target.value});d.querySelector("#h-rpd").oninput=e=>upd({rpd:+e.target.value});d.querySelector("#h-bag").onchange=e=>upd({bag:e.target.checked});
  d.querySelectorAll("[data-seg]").forEach(s=>s.onclick=e=>{const b=e.target.closest("button");if(b)upd({[s.dataset.seg]:s.dataset.seg==="fk"?+b.dataset.v:b.dataset.v},true)})};
 const upd=(p,redraw)=>{setShared(p);const lab=dlg.querySelectorAll(".lab b");const cf=cfg();if(redraw){openDlg(draw(),bind);return}if(lab.length){lab[0].textContent=cf.cd?cf.cd+" jours":"sans voiture";lab[1].textContent=cf.npe;lab[2].textContent=rpdT(cf.rpd)}};
 openDlg(draw(),bind);
}
function formulaHTML(t,r){
 if(!r)return"";const d=r.d,A=cityA(d),B=cityB(d);
 const nights=r.split?`${r.ca?`${r.ca} nuit${r.ca>1?"s":""} à ${esc(A)}`:""}${r.ca&&r.cb?", ":""}${r.cb?`${r.cb} à ${esc(B||"l'autre ville")}`:""} sans voiture, ${r.R} nuit${r.R>1?"s":""} de route${r.tent?` dont ${r.tent} sous tente`:""}.`:"";
 if(!hasOW(d))return nights?`<div class="fm"><span>${nights}</span></div>`:"";
 const lp=calc(t,d,r.c,r.o,cfg(),undefined,undefined,"loop"),op=calc(t,d,r.c,r.o,cfg(),undefined,undefined,"ow");
 const gap=lp&&op?Math.abs(lp.t-op.t):0,cheap=lp&&op?(lp.t<=op.t?"loop":"ow"):null;
 const lab=x=>x.mode==="ow"?`Aller simple ${esc(routeTxt(x))}`:`Boucle, voiture rendue à ${esc(A)}`;
 return `<div class="fm"><span><b>${esc(r.mode==="ow"?"Aller simple "+routeTxt(r):"Boucle depuis "+A)}</b>${r.auto&&gap?` · ${eur(gap)} de moins que l'autre formule`:!r.auto?" · formule imposée dans la fiche":""}</span>${nights?`<span>${nights}</span>`:""}
 <span class="vs2">${[lp,op].filter(Boolean).map(x=>`<span class="${x.mode===r.mode?"on":""}">${lab(x)} : ${eur(x.t)}</span>`).join("")}</span></div>`;
}
function openDest(t,d){
 const cf=cfg(),r=evalAll(t,cf).find(x=>x.d.id===d.id)||null;
 const ln=(c,l,s,v)=>`<tr><td><i style="background:${c}"></i>${l}${s?`<small>${s}</small>`:""}</td><td>${eur(v)}</td></tr>`;
 const lo=r?calc(t,d,r.c,r.o,cf,0,undefined,r.mode).t:0,hi=r?calc(t,d,r.c,r.o,cf,2,undefined,r.mode).t:0,ap=r?t.airports?.[r.ap]:null;
 const alt=t.combos.length>1?t.combos.map(c=>{const x=best(t,d,{...cf,origin:"best"},c.id);return x?`<tr><td>${esc(cLabel(c))}<small>${x.N} nuits · ${x.mode==="ow"?esc(routeTxt(x))+" · ":""}${esc(x.ap)}${x.mix?"/"+esc(x.ap2):""} ${eur(x.p)}${x.dir||d.est?.fl?"":" avec escale"}</small></td><td>${costT(x)}</td></tr>`:""}).join(""):"";
 const carTxt=r?(r.mode==="ow"?`${r.cd} jour${r.cd>1?"s":""}, prise à ${esc(r.sens==="ba"?cityB(d):cityA(d))}, rendue à ${esc(r.sens==="ba"?cityA(d):cityB(d))}`:`${r.cd} jour${r.cd>1?"s":""}${r.split&&r.cb?`, gardée à ${esc(cityB(d)||"l'étape")}`:""}`)+`${d.renter?" chez "+esc(d.renter):""}${d.rating?" ("+esc(d.rating)+"/10)":""} · location ${eur(r.carR)}${r.fee?` dont ${eur(r.fee)} d'aller simple${d.ow?.feeEst?" (supplément estimé)":""}`:""} + franchise ${eur(r.fr)}${r.keep?` + parking ${eur(r.keep)}`:""}${r.back?` + retour ${eur(r.back)} (péages)`:""}${d.est?.car?" · estimé":""}`:"";
 openDlg(`<div class="sheetart art">${pic(d)}${assets?`<label class="btn sm ph6b">${d.photo?"Changer la photo":"Ajouter une photo"}<input type="file" id="phf" accept="image/*" hidden></label>`:""}</div><div class="dh"><h2>${esc(d.name)}</h2><span class="mut" style="font-size:13px">${esc(d.country||"")}</span>${xBtn}</div><div class="dbody">
 ${linksHTML([["Voir des photos",photosQ(d)],...(r?flightLinks(t,r):[]),["Voir la carte",mapsQ(plain(cityA(d))+" "+(d.country||""))]])}
 ${r?.miss.length?`<div class="gapb"><p><b>Fiche incomplète.</b> Il manque : ${esc(r.miss.join(", "))}. Le total est donc un minimum, et la destination n'est pas classée.</p><button type="button" class="btn sm" id="fillg">Compléter</button></div>`:""}
 ${r&&r.pct!=null?`<p class="note mx5"><b>${r.pct} % de match</b> : moyenne de vos critères (pondérés dans Réglages), notés de 1 à 5 pour cette destination, et du budget comparé aux autres destinations.</p>`:""}${formulaHTML(t,r)}${(()=>{const H=r?pxHist(d.id,r.c,r.o):[];return H.length>1?`<div class="pw mini"><span class="lab">Vols relevés (par personne)</span>${spark(H.map(x=>+x.fl))}<p>${trendTxt(H.map(x=>+x.fl))}</p></div>`:""})()}
 ${r?`<table class="bk"><tbody>`+
 ln("var(--sea)","Vols",`${eur(r.p)} × ${r.trav} voyageurs, ${esc(flTxt(r))}, ${d.est?.fl?"prix estimé":r.dir?"direct":"avec escale"}${r.ap?" depuis "+esc(ap?.name||r.ap):""}${r.mix?` (retour à ${esc(t.airports?.[r.ap2]?.name||r.ap2)})`:""}, ${esc(cLabel(r.combo))}${cf.bag?", valise en soute":""}${d.flAt?` · relevé le ${esc(dDay(d.flAt))}`:""}${d.est?.fl?" · estimé":""}`,r.fl)+
 (r.park||r.mix?ln("var(--olive)","Parking",`${esc(ap?.lot||r.ap)}${ap?.est?" · tarif indicatif":""}${r.mix?` · retour par ${esc(t.airports?.[r.ap2]?.name||r.ap2)} : trajet jusqu'à la voiture à prévoir`:""}`,r.park):"")+
 (r.cd?ln("var(--bronze)","Voiture",carTxt,r.car):"")+
 (r.fuIn?ln("var(--bronze)","Carburant et péages",`${r.cd} jour${r.cd>1?"s":""} × ${eur(cf.fuel)}`,r.fuIn):"")+
 (r.tent?ln("var(--sand)","Camping",`${r.tent} nuit${r.tent>1?"s":""} × ${eur(d.camp*r.k*r.uT)}`,r.cmp):"")+
 (r.rest?ln("var(--sand)",r.lk==="bnb"?"Airbnb":"Hôtel ou pension",r.lk==="bnb"?`${r.rest} nuits × ${eur(d.bnb*r.k*r.uB)} + ménage × ${r.stays}`:`${r.rest} nuits × ${eur(d.hot*r.k*r.units)}`,r.lv):"")+
 (r.food?ln("var(--stone)","Restos",`${String(cf.rpd*r.N).replace(".",",")} repas × ${eur(d.resto*r.k*r.eat)}`,r.food):"")+
 `<tr class="tt"><td>${r.plan?"Estimation de la fiche":"Total"}, ${r.N} nuits</td><td>${r.miss.length?"≥ ":""}${eur(r.t)}</td></tr></tbody></table>${r.plan&&Math.round(r.cost)!==Math.round(r.t)?`<p class="note mx5"><b>Votre plan : ${eur(r.cost)}</b>, avec vos étapes et vos prix réels. C'est ce montant qui compte dans le carnet.</p>`:""}${r.fuel&&!r.fuIn?`<p class="note"><b>Carburant et péages en plus : environ ${eur(r.fuel)}</b>, hors total. Pour les compter, ouvrez Réglages, Hypothèses de calcul.</p>`:""}${r.nopark?`<p class="note">Parking de l'aéroport non renseigné, donc non compté : ajoutez-le dans Réglages.</p>`:""}<p class="note">Entre ${eur(lo)} et ${eur(hi)} selon les prix sur place, qui sont des estimations.</p>`:`<p class="mut">Pas de prix de vol pour ces réglages : complétez la fiche.</p>`}
 ${alt?`<details><summary style="cursor:pointer;min-height:40px;display:flex;align-items:center;font-weight:500">Selon les dates</summary><table class="bk"><tbody>${alt}</tbody></table></details>`:""}
 <div class="kv">${d.route?`<p><b>Itinéraire.</b> ${esc(d.route)}</p>`:""}${d.warn?`<p><b>À savoir.</b> ${esc(d.warn)}</p>`:""}${d.notes?`<p class="mut">${esc(d.notes)}</p>`:""}${climate(d)?`<p class="mut">${climate(d)}${d.climNote?" ("+esc(d.climNote)+")":""} · ${esc(d.cp||"")}</p>`:""}
 ${(t.criteria||[]).length?`<p class="mut" style="font-size:13px">${t.criteria.map(c=>`${esc(c.label)} ${"●".repeat(+d.sc?.[c.id]||0)}${"○".repeat(5-(+d.sc?.[c.id]||0))}`).join(" · ")}</p>`:""}</div>
 </div><div class="df"><button class="btn ghost danger" id="rm">Supprimer</button><span style="flex:1"></span><button class="btn" id="ed">Modifier</button>${t.chosen===d.id?'<span class="pill ok">destination choisie</span>':`<button class="btn pri" id="ch">Choisir ${esc(d.name)}</button>`}</div>`,dl=>{
  const phf=dl.querySelector("#phf");phf&&(phf.onchange=()=>setPhoto(t,d,phf));
  dl.querySelector("#ed").onclick=()=>editDest(t,d);
  dl.querySelector("#rm").onclick=()=>confirmDlg(`Supprimer ${d.name} ?`,"La fiche et vos choix sur elle seront effacés.","Supprimer",async()=>{const p=`trips/${t.id}/dests/${d.id}`,was=t.chosen===d.id?{chosen:t.chosen,chosenName:t.chosenName||"",status:t.status||"choisi"}:null;
   if(await del(p)===false)return;if(was)await patch("trips/"+t.id,{chosen:"",chosenName:"",status:"idee"});if(d.photo)setTimeout(()=>{if(S.tid===t.id&&!S.dests.some(x=>x.photo===d.photo))assets?.delete(d.photo).catch(()=>{})},15000);toast(d.name+" supprimée",0,()=>{put(p,d);if(was)patch("trips/"+t.id,was)})});
  const fg=dl.querySelector("#fillg");fg&&(fg.onclick=()=>editDest(t,d,null,"c"));
  const ch=dl.querySelector("#ch");ch&&(ch.onclick=()=>chooseDest(t,d))});
}
async function setPhoto(t,d,inp){const f=inp.files?.[0];inp.value="";if(!f)return;toast("Envoi de la photo…",15000);
 try{const a=await assets.upload(await photoBlob(f,1200));if(await patch(`trips/${t.id}/dests/${d.id}`,{photo:a.id})===false){assets.delete(a.id).catch(()=>{});return}
  if(d.photo&&d.photo!==a.id)assets.delete(d.photo).catch(()=>{});toast("Photo ajoutée");if(dlg.open)openDest(t,{...(S.dests.find(x=>x.id===d.id)||d),photo:a.id})}
 catch(e){toast(e?.heic?"Photo au format HEIC : choisissez-la en JPEG.":e?.code==="unsupported_type"?e.message:"La photo n'a pas pu être envoyée",6000)}}
function chooseDest(t,d){const r=best(t,d,cfg());patch("trips/"+t.id,{chosen:d.id,chosenName:d.name,status:"choisi",plan:{combo:r?.c||t.combos[0].id,origin:r?.o||t.origins[0].id,mode:"auto",cd:""}}).then(r=>{if(r===false)return;closeDlg();toast(d.name+" est votre destination.");go("preparer")})}
let ideas=[];
function addDest(t){
 const draw=()=>`<div class="dh"><h2>Ajouter une destination</h2>${xBtn}</div><div class="dbody"><div data-busy>${busyHTML()}</div>
 ${sample?`<form id="aif" class="fld"><span>Un nom suffit : Claude prépare la fiche (prix estimés, à vérifier)</span><div class="addrow" style="margin:0"><input class="in" id="ain" placeholder="Ex. Sardaigne, Olbia" autofocus><button class="btn pri"${busy?" disabled":""}>Préparer la fiche</button></div></form>
 <form id="idf" class="fld"><span>Ou laissez Claude proposer des idées</span><div class="addrow" style="margin:0"><input class="in" id="idn" placeholder="Une envie ? Ex. moins de 4 h de vol, peu connu"><button class="btn"${busy?" disabled":""}>6 idées</button></div></form>
 ${ideas.length?`<div class="sug">${ideas.map((x,i)=>`<div><strong style="font-family:var(--serif);font-size:19px">${esc(x.name)}</strong><span class="mut">${esc(x.why)}</span><button class="btn sm" data-idea="${i}"${busy?" disabled":""}>Préparer la fiche</button></div>`).join("")}</div>`:""}`:`<p class="note">${"Claude n'est pas disponible ici : ajoutez la destination à la main."}</p>`}
 </div><div class="df"><button class="btn" id="man">Remplir à la main</button></div>`;
 const bind=dl=>{bindAbort(dl);dl.querySelector("#man").onclick=()=>editDest(t,null);
  const aif=dl.querySelector("#aif");aif&&(aif.onsubmit=async e=>{e.preventDefault();const n=dl.querySelector("#ain").value.trim();if(!n)return;const d=await claudeDest(t,n);if(d)editDest(t,null,d)});
  const idf=dl.querySelector("#idf");idf&&(idf.onsubmit=async e=>{e.preventDefault();const w=dl.querySelector("#idn").value.trim();
   const v=await askJSON(`${tripCtx(t)}
Destinations déjà étudiées : ${S.dests.map(d=>d.name).join(", ")||"aucune"}.
${w?"Envie particulière : "+w:""}
Propose 6 destinations auxquelles ces voyageurs n'auraient pas forcément pensé, réalistes pour ce budget et ces dates, différentes de celles déjà étudiées. Réponds uniquement en JSON : {"ideas":[{"name":"nom court avec l'aéroport d'arrivée","why":"pourquoi elle leur plairait, en une phrase"}]}`,"Claude cherche des idées…");
   if(v&&Array.isArray(v.ideas)){ideas=v.ideas.slice(0,8).map(x=>({name:str(x.name,80),why:str(x.why,240)}));openDlg(draw(),bind)}});
  dl.querySelectorAll("[data-idea]").forEach(b=>b.onclick=async()=>{const x=ideas[+b.dataset.idea];const d=await claudeDest(t,x.name);if(d){d.tag=1;editDest(t,null,d)}})};
 openDlg(draw(),bind);
}
function editDest(t,d,pre,tab0){setTimeout(()=>{if(dlg.open&&d)DLGCTX={k:"dest",id:d.id,tab:dlg.querySelector("[data-tab].pri")?.dataset.tab||tab0}},0);
 const x={...(d||{}),...(pre||{})},isNew=!d,v=k=>esc(x[k]??"");
 const same=t.origins.every(o=>{const a=t.combos.map(c=>JSON.stringify(x.fl?.[c.id]?.[o.id]||null));return a.every(y=>y===a[0])});
 const inp=(k,l)=>`<label class="fld"><span>${l}</span><input name="${k}" type="number" step="any" min="0" value="${v(k)}"></label>`;
 const tab=(id,l,on)=>`<button type="button" class="btn sm${on?" pri":""}" data-tab="${id}">${l}</button>`;
 openDlg(`<form id="def"><div class="dh"><h2>${isNew?"Nouvelle destination":esc(x.name)}</h2>${pre&&isNew?'<span class="pill est">proposée par Claude</span>':""}${xBtn}</div>
 <div style="display:flex;gap:6px;flex-wrap:wrap;padding:14px 22px 0">${tab("g","Général",!tab0||tab0==="g")}${tab("r","Trajet",tab0==="r")}${tab("f","Vols",tab0==="f")}${tab("c","Sur place",tab0==="c")}${tab("s","Critères",tab0==="s")}</div>
 <div class="dbody" data-pane="g"${tab0&&tab0!=="g"?" hidden":""}><div class="cols"><label class="fld"><span>Nom</span><input name="name" required value="${v("name")}"></label><label class="fld"><span>Aéroport d'arrivée (code)</span><input name="iata" maxlength="4" value="${v("iata")}" placeholder="Ex. FCO"></label><label class="fld"><span>Pays ou région</span><input name="country" value="${v("country")}"></label><label class="fld"><span>Paysage</span><select name="kind">${Object.entries(KINDS).map(([k,l])=>`<option value="${k}"${(x.kind||guessKind(x.name||"",x.country||""))===k?" selected":""}>${l}</option>`).join("")}</select></label></div>
  <label class="fld"><span>Itinéraire conseillé</span><textarea name="route">${v("route")}</textarea></label>
  <label class="fld"><span>À savoir</span><textarea name="warn">${v("warn")}</textarea></label>
  <label class="fld"><span>Ambiance, accueil, usages</span><textarea name="notes">${v("notes")}</textarea></label>
  <div class="cols">${inp("air","Max l'après-midi (°C)")}${inp("sun","Soleil (h/jour)")}${inp("sea","Mer (°C)")}<label class="fld"><span>Camping, en quelques mots</span><input name="cp" value="${v("cp")}"></label></div>
  <label class="chk"><input type="checkbox" name="tag" ${x.tag?"checked":""}>Nouvelle idée</label></div>
 <div class="dbody" data-pane="r"${tab0==="r"?"":" hidden"}><p class="note">Pour un voyage entre deux villes, avec des jours en ville sans voiture. Laissez à 0 pour une simple boucle en voiture.</p>
  <div class="cols"><label class="fld"><span>Ville A (aéroport de la boucle)</span><input name="A" value="${v("A")}" placeholder="${esc(x.name||"")}"></label><label class="fld"><span>Nuits à A sans voiture</span><input name="ca" type="number" min="0" max="30" value="${v("ca")}"></label><label class="fld"><span>Ville B</span><input name="B" value="${v("B")}" placeholder="Ex. Séville"></label><label class="fld"><span>Aéroport de B (code)</span><input name="iataB" maxlength="4" value="${v("iataB")}"></label><label class="fld"><span>Nuits à B sans voiture</span><input name="cb" type="number" min="0" max="30" value="${v("cb")}"></label></div>
  <p class="note" style="margin-top:4px"><b>Boucle</b> : vol aller-retour vers A, la voiture reste garée à B puis revient à A.</p>
  <div class="cols">${inp("pk","Parking à B (€ par nuit)")}${inp("back","Retour B → A en voiture (péages, €)")}</div>
  <p class="note" style="margin-top:4px"><b>Aller simple</b> : on arrive dans une ville et on repart de l'autre, la voiture est rendue à l'arrivée de la route.</p>
  <div class="cols"><label class="fld"><span>Supplément aller simple du loueur (€)</span><input name="owfee" type="number" min="0" step="any" value="${esc(x.ow?.fee??"")}"></label><label class="chk"><input type="checkbox" name="feeest" ${x.ow?.feeEst?"checked":""}>Supplément estimé</label><label class="fld"><span>Formule retenue</span><select name="tm">${[["auto","La moins chère des deux"],["loop","Toujours la boucle"],["ow","Toujours l'aller simple"]].map(([k,l])=>`<option value="${k}"${(x.tm||"auto")===k?" selected":""}>${l}</option>`).join("")}</select></label></div>
  <span class="lab" style="margin-top:8px">Vols aller simple : total des deux vols par personne</span>
  <div class="scroll"><table class="ftab"><thead><tr><th>Dates</th><th>Départ</th><th>Prix (€)</th><th>Direct</th><th>Aller</th><th>Retour</th><th>Sens</th></tr></thead><tbody>${t.combos.map(c=>t.origins.map((o,j)=>{const f=x.ow?.fl?.[c.id]?.[o.id]||[],k=`ow|${c.id}|${o.id}`;return `<tr><td>${j?"":`<b>${esc(cLabel(c))}</b>`}</td><td>${esc(o.label)}</td><td style="width:92px"><input name="${k}|p" type="number" min="0" value="${esc(f[0]||"")}" aria-label="Prix"></td><td><input name="${k}|d" type="checkbox" ${f[1]?"checked":""} aria-label="Direct"></td><td style="width:74px"><input name="${k}|a" value="${esc(f[2]||"")}" maxlength="4" aria-label="Aéroport aller"></td><td style="width:74px"><input name="${k}|b" value="${esc(f[3]||"")}" maxlength="4" aria-label="Aéroport retour"></td><td><select name="${k}|s" aria-label="Sens"><option value="ab"${f[4]!=="ba"?" selected":""}>A → B</option><option value="ba"${f[4]==="ba"?" selected":""}>B → A</option></select></td></tr>`}).join("")).join("")}</tbody></table></div></div>
 <div class="dbody" data-pane="f"${tab0==="f"?"":" hidden"}><p class="note">Prix aller-retour par personne vers ${esc(x.A||x.name||"la destination")}, bagage cabine seul. Laissez vide s'il n'y a pas de vol raisonnable.</p>
  <label class="chk"><input type="checkbox" id="refine" ${same?"":"checked"}>Prix différents selon les dates</label>
  <div id="flq" ${same?"":"hidden"}><table class="ftab"><thead><tr><th>Départ</th><th>Prix (€)</th><th>Direct</th><th>Aéroport</th></tr></thead><tbody>${t.origins.map(o=>{const f=x.fl?.[t.combos[0].id]?.[o.id]||[];return `<tr><td>${esc(o.label)}</td><td style="width:110px"><input name="q|${o.id}|p" type="number" min="0" value="${esc(f[0]||"")}" aria-label="Prix ${esc(o.label)}"></td><td><input name="q|${o.id}|d" type="checkbox" ${f[1]?"checked":""} aria-label="Direct"></td><td style="width:90px"><input name="q|${o.id}|a" value="${esc(f[2]||"")}" maxlength="4" aria-label="Code aéroport"></td></tr>`}).join("")}</tbody></table></div>
  <div id="flg" class="scroll" ${same?"hidden":""}><table class="ftab"><thead><tr><th>Dates</th><th>Départ</th><th>Prix (€)</th><th>Direct</th><th>Aéroport</th></tr></thead><tbody>${t.combos.map(c=>t.origins.map((o,j)=>{const f=x.fl?.[c.id]?.[o.id]||[],k=`fl|${c.id}|${o.id}`;return `<tr><td>${j?"":`<b>${esc(cLabel(c))}</b>`}</td><td>${esc(o.label)}</td><td style="width:100px"><input name="${k}|p" type="number" min="0" value="${esc(f[0]||"")}" aria-label="Prix"></td><td><input name="${k}|d" type="checkbox" ${f[1]?"checked":""} aria-label="Direct"></td><td style="width:84px"><input name="${k}|a" value="${esc(f[2]||"")}" maxlength="4" aria-label="Aéroport"></td></tr>`}).join("")).join("")}</tbody></table></div>
  <div class="cols"><label class="fld"><span>Prix relevés le</span><input type="date" name="flAt" value="${v("flAt")||today()}"></label><label class="chk"><input type="checkbox" name="estfl" ${x.est?.fl?"checked":""}>Estimations, pas des relevés</label></div></div>
 <div class="dbody" data-pane="c"${tab0==="c"?"":" hidden"}><p class="note">Prix pour 2 personnes, niveau moyen. Le carnet les adapte au nombre de voyageurs et au niveau de prix choisi.</p>
  <div class="cols">${inp("car5","Voiture 5 jours (€)")}<label class="fld"><span>Loueur</span><input name="renter" value="${v("renter")}"></label><label class="fld"><span>Note du loueur /10</span><input name="rating" value="${v("rating")}"></label></div>
  <div class="cols">${inp("camp","Nuit de camping (€)")}${inp("bnb","Nuit Airbnb (€)")}${inp("men","Ménage par séjour (€)")}${inp("hot","Nuit hôtel, pension (€)")}${inp("resto","Repas au resto (€)")}</div>
  <label class="chk"><input type="checkbox" name="estcar" ${x.est?.car?"checked":""}>Prix de voiture estimé</label></div>
 <div class="dbody" data-pane="s" hidden>${(t.criteria||[]).map(c=>`<label class="fld"><span>${esc(c.label)}</span><select name="sc|${esc(c.id)}"><option value="">Non noté</option>${[1,2,3,4,5].map(n=>`<option value="${n}"${+x.sc?.[c.id]===n?" selected":""}>${"●".repeat(n)}${"○".repeat(5-n)}  ${["","très faible","faible","moyen","bon","excellent"][n]}</option>`).join("")}</select></label>`).join("")||'<p class="note">Ajoutez des critères dans les réglages du voyage.</p>'}</div>
 <div class="df">${!isNew&&sample?'<button type="button" class="btn ghost" id="re">Réestimer avec Claude</button>':""}<span style="flex:1"></span><button type="button" class="btn" data-close>Annuler</button><button class="btn pri">${isNew?"Ajouter":"Enregistrer"}</button></div></form>`,dl=>{
  dl.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{dl.querySelectorAll("[data-tab]").forEach(o=>o.classList.toggle("pri",o===b));dl.querySelectorAll("[data-pane]").forEach(p=>p.hidden=p.dataset.pane!==b.dataset.tab)});
  dl.querySelector("#refine").onchange=e=>{dl.querySelector("#flq").hidden=e.target.checked;dl.querySelector("#flg").hidden=!e.target.checked};
  const re=dl.querySelector("#re");re&&(re.onclick=async()=>{closeDlg();const n=await claudeDest(t,x.name+(x.country?", "+x.country:""));if(n)editDest(t,d,{...n,name:x.name,route:x.route||n.route,warn:x.warn||n.warn,votes:x.votes})});
  dl.querySelector("#def").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),o={...(d||{})};
   for(const k of["iata","iataB"])o[k]=str(f.get(k),4).trim().toUpperCase();
   for(const k of["name","country","kind","route","warn","notes","cp","renter","rating","flAt","A","B","tm"])o[k]=str(f.get(k)).trim();
   for(const k of["air","sun","sea","car5","camp","bnb","men","hot","resto","ca","cb","pk","back"]){const s=String(f.get(k)??"").trim();o[k]=s===""?"":num(s)}
   o.tag=f.get("tag")?1:0;o.sc={};for(const c of t.criteria||[]){const s=f.get("sc|"+c.id);if(s)o.sc[c.id]=+s}
   const ref=dl.querySelector("#refine").checked;o.fl={};
   for(const c of t.combos){o.fl[c.id]={};for(const r of t.origins){const k=ref?`fl|${c.id}|${r.id}`:`q|${r.id}`,p=num(f.get(k+"|p"));if(p>0)o.fl[c.id][r.id]=[Math.round(p),f.get(k+"|d")?1:0,str(f.get(k+"|a"),4).toUpperCase().trim()]}}
   o.ow={fee:num(f.get("owfee")),feeEst:f.get("feeest")?1:0,fl:{}};
   for(const c of t.combos){o.ow.fl[c.id]={};for(const r of t.origins){const k=`ow|${c.id}|${r.id}`,p=num(f.get(k+"|p"));if(p>0)o.ow.fl[c.id][r.id]=[Math.round(p),f.get(k+"|d")?1:0,str(f.get(k+"|a"),4).toUpperCase().trim(),str(f.get(k+"|b"),4).toUpperCase().trim(),f.get(k+"|s")==="ba"?"ba":"ab"]}}
   o.est={...(o.est||{}),fl:!!f.get("estfl"),car:!!f.get("estcar")};
   const id=o.id||nid();o.id=id;o.votes=o.votes||x.votes||{};if(!o.created)o.created=Date.now();
   /* an existing fiche: write only the fields changed in this form, so a price updated meanwhile (or anything else) is kept */
   let chK=[];const w=()=>{if(isNew||!d)return put(`trips/${t.id}/dests/${id}`,o);const n={...o};delete n.votes;delete n.created;const ch=diff(d,n);delete ch.votes;delete ch.created;chK=Object.keys(ch);return Object.keys(ch).length?patch(`trips/${t.id}/dests/${id}`,ch):true};
   saving(e.target,w,f=>{if(!f)return;if(isNew){closeDlg();toast(o.name+" ajoutée")}else{openDest(t,{...(S.dests.find(y=>y.id===id)||d),...Object.fromEntries(chK.map(k=>[k,o[k]]))});toast("Fiche enregistrée")}})}});
}
