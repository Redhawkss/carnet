
/* ---------- bookings: from estimate to booked ---------- */
const BKCAT={vols:"vols",parking:"parking",voiture:"voiture",nuit:"hebergement"};
const BKST={reserve:"Réservé",paye:"Payé"};
const shortPlace=p=>String(p||"").split(/[,(]/)[0].trim();
const nn=n=>`${n} nuit${n>1?"s":""}`;
function carDates(Pl){const r=Pl.base;if(!r||!r.cd)return null;const first=r.split?(r.mode==="ow"&&r.sens==="ba"?r.cb:r.ca):0,pick=addD(Pl.c.dep,first);const end=addD(pick,r.cd);return{pick,drop:end>Pl.c.ret?Pl.c.ret:end,from:r.mode==="ow"?(r.sens==="ba"?cityB(r.d):cityA(r.d)):cityA(r.d),to:r.mode==="ow"?(r.sens==="ba"?cityA(r.d):cityB(r.d)):cityA(r.d)}}
function posts(t,Pl){
 const L=[],r=Pl?.base;if(!r)return L;const c=Pl.c,dep=c.dep,ret=c.ret,o=t.origins.find(x=>x.id===Pl.o)?.label||"";
 L.push({key:"vols",cat:"vols",label:"Vols",sub:`${flTxt(r)} · depuis ${o}${r.ap?` (${r.ap}${r.mix?" / "+r.ap2:""})`:""}`,est:Pl.vols,date:dep,date2:ret,due:addD(dep,-120)});
 if(Pl.parking||r.mix)L.push({key:"parking",cat:"parking",label:"Parking",sub:t.airports?.[r.ap]?.lot||r.ap,est:Pl.parking,date:dep,date2:ret,due:addD(dep,-21)});
 const cd=carDates(Pl);if(cd)L.push({key:"voiture",cat:"voiture",label:"Voiture",sub:`${r.cd} jour${r.cd>1?"s":""}, ${cd.from===cd.to?"prise et rendue à "+cd.from:cd.from+" → "+cd.to}${r.d.renter?" · "+r.d.renter:""}${r.fee&&r.d.ow?.feeEst?` · dont ${eur(r.fee)} de supplément aller simple, estimé`:""}`,est:Pl.voiture,date:cd.pick,date2:cd.drop,due:addD(dep,-60)});
 if(!Pl.defined){L.push({key:"heb",cat:"nuit",label:"Hébergement",sub:`${nn(Pl.N)}, itinéraire à préciser`,est:Pl.hebergement,date:dep,date2:ret,due:addD(dep,-60)});return L}
 let cur=null;
 for(const x of Pl.nights){if(x.night==="ami"){cur=null;continue}
  if(cur&&x.place&&x.place===cur.place&&x.night===cur.night){cur.n++;cur.est+=x.v;cur.date2=addD(x.date,1);continue}
  cur={key:"s"+x.date.replace(/-/g,""),cat:"nuit",place:x.place,night:x.night,n:1,est:x.v,date:x.date,date2:addD(x.date,1),due:addD(dep,x.night==="tente"?-30:-60)};L.push(cur)}
 L.forEach(p=>{if(p.cat==="nuit"&&p.key!=="heb"){p.label=shortPlace(p.place)||"Nuit à définir";p.sub=`${nn(p.n)} · ${(NIGHT[p.night]||"à décider").toLowerCase()}`}});
 return L;
}
function budget(t,Pl){
 const P=posts(t,Pl),bm=Pl?.base?.miss||[],miss=new Set(),field={tente:["camp","camping"],airbnb:["bnb","logement"],hotel:["hot","logement"]};let total=0,sure=0,open=0;
 for(const p of P){p.bk=S.bk.find(b=>b.id===p.key)||null;const has=p.bk&&String(p.bk.amount??"")!=="";p.val=has?num(p.bk.amount):p.est;
  if(!has){if(p.cat==="voiture"&&bm.includes("voiture"))miss.add("voiture");if(p.cat==="nuit"&&!(p.est>0)&&p.night!=="transport"){const q=field[p.night];if(q){if(blank(Pl.d[q[0]]))miss.add(q[1])}else bm.filter(x=>x==="logement"||x==="camping").forEach(x=>miss.add(x))}}
  p.mine=has&&!BKST[p.bk.status];if(p.bk?.due)p.due=p.bk.due;p.stale=!!(p.cat==="nuit"&&p.bk&&(has||BKST[p.bk.status])&&((p.bk.label&&p.bk.label!==p.label)||(p.bk.n&&p.bk.n!==p.n)));p.booked=!!(p.bk&&BKST[p.bk.status]);total+=p.val;if(p.booked)sure+=p.val;else open++}
 if(bm.includes("restos"))miss.add("restos");total+=(Pl?.restos||0)+(Pl?.fuIn||0);const keys=new Set(P.map(p=>p.key)),orph=S.bk.filter(b=>!keys.has(b.id)&&(BKST[b.status]||String(b.amount??"")!==""||(b.files||[]).length));return{posts:P,total,sure,open,orph,miss:[...miss]};
}
function dueChip(due,done){if(done||!due)return"";const n=daysTo(due);if(n==null)return"";return n<0?`<span class="due late">en retard</span>`:`<span class="due${n<=21?" soon":""}">avant le ${esc(dDay(due))}</span>`}
function deadlines(t,Pl){
 const D=[];if(Pl)for(const p of budget(t,Pl).posts)if(!p.booked&&p.due&&p.est>0)D.push({due:p.due,title:"Réserver : "+p.label,sub:p.sub,href:"preparer",resa:1});
 for(const i of S.items)if(!i.done&&i.due)D.push({due:i.due,title:i.text,sub:i.cat,href:"preparer"});
 return D.sort((a,b)=>a.due.localeCompare(b.due));
}
function prepResa(t,m,head){
 const ch=S.dests.find(d=>d.id===t.chosen),Pl=ch&&planEst(t);
 if(Pl?.noFlight){m.innerHTML=head+`<div class="empty"><h2>Prix des vols à compléter</h2><p>Il n'y a pas encore de prix de vol pour ${esc(ch.name)} à ces dates. Les réservations se calculent dès qu'il est renseigné.</p><button class="btn pri" id="fillf">Compléter la fiche</button></div>`;bindSub(m);$("#fillf").onclick=()=>editDest(t,ch,null,"f");return}
 if(!Pl){m.innerHTML=head+`<div class="empty"><h2>D'abord, la destination</h2><p>Les réservations se calculent à partir de la destination choisie, de ses dates et de votre itinéraire.</p></div>`;bindSub(m);return}
 const B=budget(t,Pl),cap=+t.cap||0;
 const row=p=>`<div class="bkr${p.booked?" ok":""}" data-k="${esc(p.key)}"><span class="st" aria-hidden="true"></span><div class="tx"><b>${esc(p.label)}</b><small>${esc(p.sub)} · ${esc(dShort(p.date))}${p.date2&&p.date2!==p.date?" → "+esc(dShort(p.date2)):""}${p.bk?.ref?" · n° "+esc(p.bk.ref):""}${p.stale?` · réservé pour ${esc(p.bk.label)}${p.bk.n?", "+nn(p.bk.n):""}`:""}</small>${p.booked?"":linksHTML(postLinks(t,Pl,p))}</div>${p.stale?`<span class="due late" title="Réservé pour : ${esc(p.bk.label)}${p.bk.n?", "+nn(p.bk.n):""}">à vérifier</span>`:p.booked?`<span class="due ok">${BKST[p.bk.status]}</span>`:dueChip(p.due)}<span class="am"${p.mine?' title="Votre estimation"':""}>${p.booked?"":"≈ "}${eur(p.val)}${p.mine?"*":""}</span><button class="btn sm">${p.booked?"Modifier":"Noter"}</button></div>`;
 m.innerHTML=head+priceWatchHTML(t,Pl)+`<div class="kpis"><div class="kpi"><b>${eur(B.sure)}</b><span>réservés sur ${B.miss.length?"au moins ":""}${eur(B.total)}</span></div><div class="kpi"><b>${B.open}</b><span>${B.open>1?"postes encore estimés":"poste encore estimé"}</span></div><div class="kpi"><b>${eur(Pl.restos)}</b><span>restos, selon vos hypothèses</span></div>${cap?`<div class="kpi"><b style="color:${B.total>cap?"var(--bad)":"inherit"}">${eur(Math.abs(cap-B.total))}</b><span>${B.total>cap?"au-dessus du budget":"de marge sur "+eur(cap)}</span></div>`:""}</div>
 <div class="meter sure" style="margin:4px 0 22px"><span style="width:${B.total?B.sure/B.total*100:0}%"></span></div>
 <div class="bkl">${B.posts.map(row).join("")}</div>
 ${B.orph.length?`<section class="orph"><h3>À rattacher</h3><p class="note">Ces réservations ne correspondent plus à une étape de l'itinéraire : elles ne comptent plus dans le budget. Rattachez-les au bon séjour.</p>${B.orph.map(b=>`<div class="bkr" data-o="${esc(b.id)}"><span class="st" aria-hidden="true"></span><div class="tx"><b>${esc(b.label||"Réservation")}</b><small>${esc(dShort(b.date))}${b.ref?" · n° "+esc(b.ref):""} · ${esc(BKST[b.status]||"estimé")}</small></div><select class="in" aria-label="Rattacher à"><option value="">Rattacher à…</option>${B.posts.filter(p=>!p.bk).map(p=>`<option value="${esc(p.key)}">${esc(p.label)} · ${esc(dShort(p.date))}</option>`).join("")}</select><span class="am">${b.amount!==""&&b.amount!=null?eur(b.amount):(b.files||[]).length+" fichier"+((b.files||[]).length>1?"s":"")}</span><button class="btn ghost sm danger" aria-label="Supprimer">${ic("x")}</button></div>`).join("")}</section>`:""}
 <p class="note" style="margin-top:14px">Les liens ouvrent la recherche dans un autre onglet. Une fois réservé, touchez « Noter » et saisissez le vrai prix : il remplace l'estimation dans tout le carnet. DiscoverCars s'ouvre sur sa page d'accueil : reprenez les villes et les dates de la ligne.</p>
 <div class="acts2">${downloads?`<button class="btn sm" id="pdf">${ic("down")}Carnet de route (PDF)</button><button class="btn sm" id="ics">Ajouter à mon agenda (.ics)</button>`:""}</div>`;
 bindSub(m);m.querySelectorAll("[data-askp]").forEach(b=>b.onclick=()=>askPrices(t));
 m.querySelectorAll(".bkr[data-k]").forEach(el=>el.querySelector("button").onclick=()=>bkDialog(t,B.posts.find(p=>p.key===el.dataset.k)));
 m.querySelectorAll(".bkr[data-o]").forEach(el=>{const b=S.bk.find(x=>x.id===el.dataset.o),op=`trips/${t.id}/bk/${b.id}`,ox=S.exp.find(x=>x.id==="bk-"+b.id);
  el.querySelector("select").onchange=e=>{const k=e.target.value,p=B.posts.find(x=>x.key===k);if(!p)return;(async()=>{/* copy first, remove the original only once the copy is saved */
   if(!await allOk([put(`trips/${t.id}/bk/${k}`,{...b,id:k,label:p.label,date:p.date,n:p.n||""}),...(ox?[put(`trips/${t.id}/exp/bk-${k}`,{...ox,id:"bk-"+k})]:[])]))return;
   await allOk([del(op),...(ox?[del(`trips/${t.id}/exp/${ox.id}`)]:[])]);toast("Rattachée à "+p.label)})()};
  el.querySelector("button").onclick=()=>confirmDlg("Supprimer cette réservation ?",`${b.label||"Réservation"}${(b.files||[]).length?", avec ses confirmations jointes":""}${ox?", et la dépense liée":""}. C'est définitif.`,"Supprimer",async()=>{if(!await del(op))return;if(ox)del(`trips/${t.id}/exp/${ox.id}`);for(const f of b.files||[])assets?.delete(f.id).catch(()=>{});toast("Réservation supprimée")})});
 const ic2=$("#ics");ic2&&(ic2.onclick=()=>saveIcs(t,Pl));const pf=$("#pdf");pf&&(pf.onclick=()=>routeBook(t));
}
function bkDialog(t,p){setTimeout(()=>{if(dlg.open)DLGCTX={k:"bk",key:p.key,st:p.bk?.status||""}},0);
 const b=p.bk||{},st=b.status||"";const tl={vols:"Heures des vols",parking:"Entrée et sortie",voiture:"Heure de retrait",nuit:"Heure d'arrivée"}[p.cat];
 openDlg(`<form id="bkf"><div class="dh"><h2>${esc(p.label)}</h2><span class="mut" style="font-size:13px">${esc(dShort(p.date))}${p.date2!==p.date?" → "+esc(dShort(p.date2)):""}</span>${xBtn}</div><div class="dbody">
 <p class="note">${esc(p.sub)} · estimé par le carnet ${eur(p.est)}. En « Estimé », un prix saisi devient votre propre estimation.</p>
 <div><span class="lab">Où en est-on ?</span>${SEGS("bst",[["","Estimé"],["reserve","Réservé"],["paye","Payé"]],st)}</div>
 <div class="cols"><label class="fld"><span>Prix réel (€)</span><input name="amount" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(b.amount??"")}" placeholder="${Math.round(p.est)}"></label><label class="fld"><span>N° de réservation</span><input name="ref" value="${esc(b.ref||"")}"></label><label class="fld"><span>${tl}</span><input name="time" value="${esc(b.time||"")}" placeholder="Ex. 10 h 35 / 18 h 50"></label><label class="fld"><span>À réserver avant le</span><input type="date" name="due" value="${esc(b.due||"")}" placeholder="${esc(p.due)}"></label></div>
 <label class="fld"><span>${p.cat==="vols"?"Compagnie, terminal":"Adresse"}</span><input name="addr" value="${esc(b.addr||"")}"></label>
 <p class="err5" id="bke" role="alert" hidden>Indiquez le prix payé : il sera ajouté aux dépenses.</p>
 <label class="fld"><span>Note</span><input name="note" value="${esc(b.note||"")}" placeholder="Code d'accès, contact, annulation gratuite jusqu'au…"></label>
 <div class="att"><span class="lab">Confirmations</span><div id="attl"></div>${assets?`<label class="btn sm">${ic("clip")}Joindre un PDF ou une capture<input type="file" id="attf" accept="application/pdf,image/*" hidden></label>`:""}<p class="note">Uniquement des confirmations de réservation : ni pièce d'identité, ni carte bancaire. </p></div>
 </div><div class="df"><button type="button" class="btn" data-close>Annuler</button><button class="btn pri">Enregistrer</button></div></form>`,dl=>{
  let s=st;dl.querySelectorAll('[data-seg="bst"] button').forEach(x=>x.onclick=()=>{s=x.dataset.v;dl.querySelectorAll('[data-seg="bst"] button').forEach(y=>y.setAttribute("aria-pressed",String(y===x)))});
  bindAtt(t,p,dl);dl.querySelector("#bkf").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(s==="paye"&&String(f.get("amount")).trim()===""){const am=dl.querySelector("[name=amount]");dl.querySelector("#bke").hidden=false;am.setAttribute("aria-invalid","true");am.setAttribute("aria-describedby","bke");am.focus();return}
   const v={id:p.key,status:s,amount:String(f.get("amount")).trim()===""?"":Math.round(num(f.get("amount"))*100)/100,ref:str(f.get("ref"),60).trim(),time:str(f.get("time"),40).trim(),addr:str(f.get("addr"),200).trim(),note:str(f.get("note"),240).trim(),due:f.get("due")||"",label:p.label,date:p.date,n:p.n||"",files:(S.bk.find(b=>b.id===p.key)?.files)||[],updated:Date.now()};
   const bp=`trips/${t.id}/bk/${p.key}`,xp=`trips/${t.id}/exp/bk-${p.key}`;
   const save=()=>whenReady("bk",()=>whenReady("exp",()=>{const old=S.exp.find(x=>x.id==="bk-"+p.key),had=S.bk.find(b=>b.id===p.key),W=[];v.files=had?.files||[];
    if(!s&&v.amount===""&&!v.ref&&!v.addr&&!v.time&&!v.note&&!v.due&&!v.files.length){if(had)W.push(del(bp))}else W.push(put(bp,v));
    if(s==="paye")W.push(put(xp,{id:"bk-"+p.key,label:p.label+(p.cat==="nuit"&&p.key!=="heb"?" · "+nn(p.n):""),amount:v.amount,cat:BKCAT[p.cat],date:old?.date||today(),out:false,created:old?.created||Date.now(),bk:1}));
    else if(old)W.push(del(xp));return allOk(W)}));
   saving(e.target,save,f=>{if(f)closeDlg();toast(s==="paye"?"Payé : ajouté aux dépenses":s?"Réservation enregistrée":"Enregistré")})}});
}
/* ---------- calendar export ---------- */
function icsText(t,Pl){
 const B=budget(t,Pl),L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Carnet de voyages//FR","CALSCALE:GREGORIAN","X-WR-CALNAME:"+t.name],st=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
 const e=x=>String(x||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");
 const enc=new TextEncoder(),fold=l=>{const o=[];let cur="",n=0;for(const ch of l){const b=enc.encode(ch).length;if(n+b>73){o.push(cur);cur=" ";n=1}cur+=ch;n+=b}o.push(cur);return o.join("\r\n")};
 const ev=(id,a,b,sum,loc,desc)=>{L.push("BEGIN:VEVENT","UID:"+id+"-"+t.id+"@carnet","DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+a.replace(/-/g,""),"DTEND;VALUE=DATE:"+b.replace(/-/g,""),fold("SUMMARY:"+e(sum)));if(loc)L.push(fold("LOCATION:"+e(loc)));if(desc)L.push(fold("DESCRIPTION:"+e(desc)));L.push("END:VEVENT")};
 const info=b=>b?[b.time&&"Heure : "+b.time,b.ref&&"Réservation : "+b.ref,b.note].filter(Boolean).join("\n"):"";
 const r=Pl.base,v=B.posts.find(p=>p.key==="vols");
 if(v){ev("va",Pl.c.dep,addD(Pl.c.dep,1),"Vol aller · "+flTxt(r),v.bk?.addr,info(v.bk));ev("vr",Pl.c.ret,addD(Pl.c.ret,1),"Vol retour",v.bk?.addr,info(v.bk))}
 const car=B.posts.find(p=>p.key==="voiture"),cd=carDates(Pl);if(car&&cd){ev("cp",cd.pick,addD(cd.pick,1),"Retrait de la voiture · "+cd.from,car.bk?.addr,info(car.bk));ev("cr",cd.drop,addD(cd.drop,1),"Rendre la voiture · "+cd.to,"",info(car.bk))}
 for(const p of B.posts)if(p.cat==="nuit"&&p.key!=="heb")ev(p.key,p.date,p.date2,`${p.label} · ${(NIGHT[p.night]||"nuit").toLowerCase()}`,p.bk?.addr||p.place,info(p.bk));
 L.push("END:VCALENDAR");return L.join("\r\n");
}
async function saveIcs(t,Pl){if(!downloads)return;try{await downloads.save({filename:(t.name||"voyage").replace(/[^\p{L}\p{N} _-]/gu,"").trim()+".ics",data:icsText(t,Pl)})}catch(e){if(e?.code==="declined")return;if(e?.code==="host_unavailable")toast("Ouvrez le carnet sur un ordinateur pour enregistrer le fichier");else toast("Le fichier n'a pas pu être enregistré")}}

/* ---------- map ---------- */
function mapPts(Pl){const out=[];for(let i=0;i<=Pl.N;i++){const date=addD(Pl.c.dep,i),x=S.days.find(y=>y.date===date);if(!x||!x.place)continue;const last=out[out.length-1],ok=x.lat!==""&&x.lat!=null&&isFinite(+x.lat)&&isFinite(+x.lng)&&x.lng!==""&&x.lng!=null;
 if(last&&last.place===x.place){if(i<Pl.N)last.n++;continue}out.push({place:x.place,lat:+x.lat,lng:+x.lng,ok,night:i<Pl.N?x.night:"",n:i<Pl.N?1:0,last:i===Pl.N,first:!out.length})}return out}
function mapHTML(t,Pl,small){
 const all=mapPts(Pl),P=all.filter(p=>p.ok),miss=all.length-P.length;
 const km=(a,b)=>{const r=Math.PI/180,x=(b.lng-a.lng)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;return 6371*Math.hypot(x,y)};
 for(let i=P.length-1;i>0;i--)if(km(P[i],P[i-1])<25){const a=P[i-1],b=P[i];if(b.last)a.end=1;else if(a.first)b.start=1;a.n+=b.n;if(b.first)a.first=true;P.splice(i,1)}
 if(P.length<2)return all.length>=2?`<div class="mapc empty2"><p>${all.length} étapes à placer sur la carte.</p>${sample?`<button class="btn sm" data-geo>${ic("spark")}Placer les étapes</button>`:""}</div>`:"";
 const W=640,H=small?300:380,pad=56,pr=fitProj(P,W,H,pad,1.4),sc=pr.sc,X=p=>pr.X(p.lng),Y=p=>pr.Y(p.lat);
 let path=`M${X(P[0]).toFixed(1)} ${Y(P[0]).toFixed(1)}`;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],ax=X(a),ay=Y(a),bx=X(b),by=Y(b),dx=bx-ax,dy=by-ay;path+=` Q${((ax+bx)/2-dy*.12).toFixed(1)} ${((ay+by)/2+dx*.12).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`}
 const kmU=pr.kmPx,bar=[...[5,10,20,50,100,200,500]].reverse().find(k=>k/kmU<=150)||5,bw=bar/kmU;
 let grid="";for(let la=Math.ceil(pr.view[1]);la<=Math.floor(pr.view[3]);la++){const y=pr.Y(la);grid+=`<path d="M0 ${y.toFixed(1)}H${W}" class="gl"/><text x="6" y="${(y-4).toFixed(1)}" class="gt">${la}°</text>`}
 grid=`<rect width="${W}" height="${H}" class="sea"/><path d="${landPath(pr)}" class="land"/>`+grid;
 const boxes=[],mk=p=>{const x=X(p),y=Y(p),lbl=shortPlace(p.place),sub=p.last?"vol retour":[p.first&&"arrivée",p.n&&nn(p.n)+(p.night==="tente"?" sous tente":""),p.end&&"vol retour"].filter(Boolean).join(" · ");
  const w=Math.max(lbl.length*8.6,sub.length*6.2)+14,hit=bx=>boxes.some(o=>bx.x0<o.x1&&bx.x1>o.x0&&bx.y0<o.y1&&bx.y1>o.y0),bR={x0:x+8,x1:x+8+w,y0:y-18,y1:y+18},bL={x0:x-8-w,x1:x-8,y0:y-18,y1:y+18};
  let right=x<W*.62;if(hit(right?bR:bL)&&!hit(right?bL:bR))right=!right;boxes.push(right?bR:bL);
  const shape=p.night==="tente"?`<path d="M${x-6} ${y+5}L${x} ${y-6}L${x+6} ${y+5}Z" class="mt"/>`:p.last||!p.n?`<circle cx="${x}" cy="${y}" r="4.5" class="mo"/>`:`<circle cx="${x}" cy="${y}" r="5.5" class="mc"/>`;
  return `${shape}<text x="${right?x+12:x-12}" y="${y-2}" text-anchor="${right?"start":"end"}" class="ml">${esc(lbl)}</text><text x="${right?x+12:x-12}" y="${y+14}" text-anchor="${right?"start":"end"}" class="ms">${esc(sub)}</text>`};
 return `<figure class="mapc"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Carte de l'itinéraire : ${esc(P.map(p=>shortPlace(p.place)).join(", "))}">${grid}<path d="${path}" class="mr"/>${P.map(mk).join("")}
 <g transform="translate(${W-34} 30)"><path d="M0 -14L5 4L0 0L-5 4Z" class="mn"/><text y="18" text-anchor="middle" class="ms">N</text></g>
 <g transform="translate(${pad-30} ${H-22})"><path d="M0 0H${bw.toFixed(1)}M0 -4V4M${bw.toFixed(1)} -4V4" class="mb"/><text x="${(bw/2).toFixed(1)}" y="-8" text-anchor="middle" class="ms">${bar} km</text></g></svg>
 <figcaption>${Pl.km?`≈ ${Math.round(Pl.km)} km de route · `:""}${P.length} étapes${miss?` · ${miss} à placer`:""}${miss&&sample?` <button class="btn ghost sm" data-geo>Placer</button>`:""}</figcaption></figure>`;
}
async function geocode(t,Pl){
 const pts=[];for(let i=0;i<=Pl.N;i++){const date=addD(Pl.c.dep,i),x=S.days.find(y=>y.date===date);if(x&&x.place)pts.push({date,place:x.place})}
 const v=await askJSON(`Donne les coordonnées GPS approximatives (centre du lieu) de ces étapes d'un voyage ${Pl.d?.country?"au "+Pl.d.country:""} (${Pl.d?.name||""}) :
${pts.map(p=>`${p.date} : ${p.place}`).join("\n")}
Réponds uniquement en JSON : {"places":[{"date":"AAAA-MM-JJ","lat":nombre,"lng":nombre}]}`,"Claude place les étapes sur la carte…");
 if(!v||!Array.isArray(v.places))return;let n=0;for(const p of v.places){const x=S.days.find(y=>y.date===p.date),la=num(p.lat),lo=num(p.lng);if(!x||!la||!lo||Math.abs(la)>90||Math.abs(lo)>180)continue;patch(`trips/${t.id}/days/${x.id||dayId(x.date)}`,{lat:Math.round(la*1e4)/1e4,lng:Math.round(lo*1e4)/1e4});n++}
 toast(n?n+" étapes placées":"Claude n'a pas pu placer les étapes");
}
const bindGeo=(t,Pl,root)=>root.querySelectorAll("[data-geo]").forEach(b=>b.onclick=()=>geocode(t,Pl));

/* ---------- today ---------- */
let JD=null;
function vDay(t){
 const m=$("#main"),ch=S.dests.find(d=>d.id===t.chosen),Pl=ch&&planEst(t);
 if(!Pl){m.innerHTML=`<div class="empty"><h2>Pas encore de destination</h2><p>Le jour par jour apparaît quand la destination et les dates sont choisies.</p><a class="btn pri" href="#choisir">Choisir</a></div>`;return}
 const c=Pl.c,B=budget(t,Pl);let date=JD||(today()>=c.dep&&today()<=c.ret?today():c.dep);if(date<c.dep)date=c.dep;if(date>c.ret)date=c.ret;
 const i=Math.round((pd(date)-pd(c.dep))/864e5),x=S.days.find(y=>y.date===date)||{},nx=S.days.find(y=>y.date===addD(date,1)),last=date===c.ret,live=date===today();
 const stay=B.posts.find(p=>p.cat==="nuit"&&p.date<=date&&date<p.date2),sb=stay?.bk,cd=carDates(Pl),vb=B.posts.find(p=>p.key==="vols")?.bk,cb=B.posts.find(p=>p.key==="voiture")?.bk;
 const ev=[];if(date===c.dep)ev.push(["Vol aller",[flTxt(Pl.base),vb?.time,vb?.ref&&"n° "+vb.ref].filter(Boolean).join(" · "),confLinks(vb)]);if(last)ev.push(["Vol retour",[vb?.time,vb?.ref&&"n° "+vb.ref].filter(Boolean).join(" · ")||"bagage cabine",confLinks(vb)]);
 if(cd&&cd.pick===date)ev.push(["Retrait de la voiture",[cd.from,cb?.time,cb?.ref&&"n° "+cb.ref,"photos de la voiture au départ"].filter(Boolean).join(" · "),confLinks(cb)]);if(cd&&cd.drop===date)ev.push(["Rendre la voiture",[cd.to,"plein selon la politique carburant"].join(" · ")]);
 const where=sb?.addr||x.place||"",maps=where?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(where):"";
 const spent=S.exp.filter(e=>e.date===date&&!e.out).reduce((s,e)=>s+num(e.amount),0);
 m.innerHTML=`<div class="dayv"><div class="dnav"><button class="btn ghost sm" data-j="-1" aria-label="Jour précédent"${date===c.dep?" disabled":""}>‹</button><span><b>${live?"Aujourd'hui":"Jour "+(i+1)}</b> · ${esc(dLong(date))} · ${i+1} sur ${Pl.N+1}</span><button class="btn ghost sm" data-j="1" aria-label="Jour suivant"${last?" disabled":""}>›</button></div>
 <h1>${esc(shortPlace(x.place)||(last?"Retour":"Étape à définir"))}</h1>
 ${ev.length?`<div class="evs">${ev.map(([a,b,f])=>`<div class="ev"><b>${esc(a)}</b><span>${esc(b)}</span>${f?`<div class="confs">${f}</div>`:""}</div>`).join("")}</div>`:""}
 ${last?"":`<section class="card tn"><span class="lab">Ce soir</span><div class="tnr"><span class="big2">${esc((NIGHT[x.night]||"Nuit à décider"))}</span>${sb&&BKST[sb.status]?`<span class="due ok">${BKST[sb.status]}</span>`:stay?`<a class="due" href="#preparer" data-resa>à réserver</a>`:""}</div>
  ${where?`<a class="addr" href="${esc(maps)}" target="_blank" rel="noopener">${esc(where)}<span aria-hidden="true"> ↗</span></a>`:""}
  ${sb?.time||sb?.ref||sb?.note?`<p class="note">${[sb.time&&"Arrivée "+sb.time,sb.ref&&"n° "+sb.ref,sb.note].filter(Boolean).map(esc).join(" · ")}</p>`:""}${confLinks(sb)?`<div class="confs">${confLinks(sb)}</div>`:""}</section>`}
 ${x.km||x.notes?`<section class="card"><span class="lab">${x.km?`La route · ${esc(x.km)} km`:"Le programme"}</span><p style="margin:0">${esc(x.notes||"")}</p></section>`:""}
 ${goOn(t)?`<form class="card qx" id="qx"><span class="lab">Une dépense${spent?` · ${eur(spent)} aujourd'hui`:""}</span><div class="qxr"><input name="amount" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Montant €" aria-label="Montant" required><input name="label" placeholder="Quoi ?" aria-label="Libellé" required><select name="cat" aria-label="Catégorie">${XC.map(([k,l])=>`<option value="${k}"${k==="restos"?" selected":""}>${l}</option>`).join("")}</select><button class="btn pri">Ajouter</button></div></form>`:""}
 ${nx&&!last?`<p class="note tomorrow">Demain : <b>${esc(shortPlace(nx.place)||"à définir")}</b>${nx.km?` · ${esc(nx.km)} km`:""}${nx.night?" · "+esc((NIGHT[nx.night]||"").toLowerCase()):""}</p>`:""}</div>`;
 hydrateLinks(m);
 m.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{JD=addD(date,+b.dataset.j);render()});
 const rs=m.querySelector("[data-resa]");rs&&(rs.onclick=()=>{try{localStorage.setItem("carnet.prep","resa")}catch(e){}});
 const qx=$("#qx");qx&&(qx.onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),id=NEWID.qx=NEWID.qx||nid();saving(e.target,()=>put(`trips/${t.id}/exp/${id}`,{id,label:str(f.get("label"),120).trim(),amount:Math.round(num(f.get("amount"))*100)/100,cat:f.get("cat"),date,out:f.get("cat")==="courses",created:Date.now()}),g=>{NEWID.qx="";g&&g.reset();toast("Dépense ajoutée");render()})});
}

/* ---------- memories ---------- */
async function photoBlob(f,max){try{return await shrink(f,max)}catch(x){if(/hei[cf]/i.test(f.type+" "+f.name))throw{heic:1};return f}}
async function shrink(file,max=1600){const bm=await createImageBitmap(file),k=Math.min(1,max/Math.max(bm.width,bm.height)),cv=document.createElement("canvas");cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext("2d").drawImage(bm,0,0,cv.width,cv.height);return await new Promise(r=>cv.toBlob(r,"image/jpeg",.85))}
function vMem(t,m,head){
 const c=planCombo(t);if(!t.chosen||!c){m.innerHTML=head+`<div class="empty"><h2>Le carnet souvenir</h2><p>Une photo et une phrase par jour, une fois la destination et les dates choisies.</p></div>`;bindGoSub(m);return}
 const N=nightsOf(c),D=Array.from({length:N+1},(_,i)=>addD(c.dep,i));
 m.innerHTML=head+`<div class="acts2" style="margin:0 0 20px">${downloads?`<button class="btn sm" id="pmem">${ic("down")}Carnet souvenir (PDF)</button>`:""}${assets?"":'<span class="note">Les photos demandent le droit de modifier le carnet.</span>'}</div>
 <div class="mem">${D.map((date,i)=>{const x=S.mem.find(y=>y.date===date)||{},dy=S.days.find(y=>y.date===date)||{},src=x.photo||"";return `<article class="mc2" data-date="${date}"><label class="ph2${src?" has":""}">${src?`<img data-asset="${esc(src)}" alt="Jour ${i+1}, ${esc(shortPlace(dy.place))}" loading="lazy">`:`<span>${assets?"Ajouter une photo":"Pas de photo"}</span>`}${assets?'<input type="file" accept="image/*" hidden>':""}</label>
  <div class="mb2"><span class="note">Jour ${i+1} · ${esc(dLong(date))}</span><h3>${esc(shortPlace(dy.place)||"")}</h3><textarea placeholder="Le souvenir du jour, en une phrase" aria-label="Souvenir du jour ${i+1}">${esc(x.text||"")}</textarea><p class="ptxt">${esc(x.text||"")}</p></div></article>`}).join("")}</div>`;
 m.querySelectorAll("img[data-asset]").forEach(async im=>{const id=im.dataset.asset;im.src="/_blob/"+encodeURIComponent(id)});
 bindGoSub(m);const pm=$("#pmem");pm&&(pm.onclick=()=>memoryBook(t));
 m.querySelectorAll(".mc2").forEach(el=>{const date=el.dataset.date,id="m"+date.replace(/-/g,""),cur=()=>S.mem.find(y=>y.date===date)||{id,date};
  const put1=ch=>whenReady("mem",()=>S.mem.some(y=>y.date===date)?patch(`trips/${t.id}/mem/${id}`,ch):put(`trips/${t.id}/mem/${id}`,{id,date,...ch}));
  el.querySelector("textarea").onchange=e=>put1({text:str(e.target.value,400)});
  const fi=el.querySelector("input[type=file]");fi&&(fi.onchange=async()=>{const f=fi.files?.[0];if(!f)return;toast("Envoi de la photo…",8000);try{let blob;try{blob=await shrink(f)}catch(x){if(/hei[cf]/i.test(f.type+" "+f.name)){toast("Photo au format HEIC : choisissez-la en JPEG (réglage « Le plus compatible » sur iPhone)",8000);return}blob=f}const a=await assets.upload(blob),old=cur().photo;if(await put1({photo:a.id})===false){assets.delete(a.id).catch(()=>{});return}if(old&&old!==a.id)assets.delete(old).catch(()=>{});toast("Photo ajoutée")}catch(e){toast(e?.code==="unsupported_type"?e.message:"La photo n'a pas pu être envoyée")}})});
}
function bindGoSub(m){m.querySelectorAll('[data-seg="go"]').forEach(s=>s.onclick=e=>{const b=e.target.closest("button");if(b){try{localStorage.setItem("carnet.go",b.dataset.v)}catch(x){}render()}})}
