
/* ---------- settings ---------- */
let ADV=false;
function vSet(t){
 const m=$("#main"),s=t.settings||{},aps=Object.entries(t.airports||{});
 m.innerHTML=`<div class="ph"><span class="eye">${esc(t.name)}</span><h1>Réglages</h1><p>Période, budget, dates et critères. Le reste est rangé dans les réglages avancés.</p></div><div class="setg">
 <form class="card" id="s1"><h2>Le voyage</h2><div class="cols">
  <label class="fld"><span>Nom</span><input name="name" value="${esc(t.name)}" required></label>
  <label class="fld"><span>Étape</span><select name="status">${STATUS_OPT.map(([k,l])=>`<option value="${k}"${(t.status==="compare"?"idee":t.status)===k?" selected":""}>${l}</option>`).join("")}</select></label>
  <label class="fld"><span>Départ au plus tôt</span><input type="date" name="start" value="${esc(t.start)}"></label>
  <label class="fld"><span>Retour au plus tard</span><input type="date" name="end" value="${esc(t.end)}"></label>
  <label class="fld"><span>Budget maximum (€)</span><input type="number" name="cap" min="0" step="50" value="${esc(t.cap||"")}"></label></div>
  <div style="margin-top:14px"><span class="lab">Qui part ?</span><div id="ptyS"></div></div>
  <label class="fld" style="margin-top:12px"><span>Vos envies et contraintes${", lues par Claude à chaque demande"}</span><textarea name="notes" placeholder="Ex. couple, aime la nature et le calme, tout en bagage cabine, accueil LGBT important">${esc(t.notes||"")}</textarea></label>
  <div class="acts" style="margin-top:12px;justify-content:flex-end"><button class="btn pri">Enregistrer</button></div></form>

 <form class="card" id="s2"><h2>Dates possibles</h2><p class="note" style="margin-bottom:10px">Chaque combinaison aller-retour est comparée séparément. Les prix de vol se saisissent par combinaison.</p>
  <div id="cmb">${t.combos.map(c=>`<div class="addrow" data-c="${esc(c.id)}"><label class="fld" style="flex:1"><span>Aller</span><input type="date" name="dep" value="${esc(c.dep)}"></label><label class="fld" style="flex:1"><span>Retour</span><input type="date" name="ret" value="${esc(c.ret)}"></label><span class="mut" style="align-self:center;min-width:5em">${nightsOf(c)} nuits</span><button type="button" class="btn ghost sm danger" data-rmc aria-label="Retirer"${t.combos.length<2?" disabled":""}>✕</button></div>`).join("")}</div>
  <div class="acts" style="margin-top:12px"><button type="button" class="btn sm" id="addc">${ic("plus")}Une combinaison</button><button type="button" class="btn sm" id="genc">Toutes, à un jour près</button><span style="flex:1"></span><button class="btn pri">Enregistrer</button></div></form>

 <form class="card" id="s4"><h2>Critères et poids</h2><p class="note" style="margin-bottom:10px">La compatibilité d'une destination est la moyenne de ses notes, pondérée par ces poids. Le budget compte aussi, calculé automatiquement.</p>
  <div id="crt">${(t.criteria||[]).map(c=>`<div class="addrow" data-k="${esc(c.id)}"><input class="in" name="cl" value="${esc(c.label)}" aria-label="Critère"><label class="fld" style="flex:0 0 110px"><span>Poids</span><input type="number" name="cw" min="0" max="5" step="0.1" value="${esc(c.w)}"></label><button type="button" class="btn ghost sm danger" data-rmk aria-label="Retirer">✕</button></div>`).join("")}</div>
  <div class="acts" style="margin-top:8px;align-items:end"><button type="button" class="btn sm" id="addk">${ic("plus")}Critère</button><label class="fld" style="width:150px"><span>Poids du budget</span><input type="number" name="bw" min="0" max="5" step="0.1" value="${esc(t.budgetW??1.3)}"></label><span style="flex:1"></span><button class="btn pri">Enregistrer</button></div></form>

 <details class="adv6"${ADV?" open":""}><summary>Réglages avancés : départs, parkings, calculs, sauvegarde</summary><div class="setg">
 <form class="card" id="s3"><h2>Départs et parkings</h2><p class="note" style="margin-bottom:10px">Les villes de départ servent au comparateur. Chaque aéroport a son parking, avec un prix par combinaison de dates (laisser vide s'il n'y en a pas).</p>
  <div id="org">${t.origins.map(o=>`<div class="addrow" data-o="${esc(o.id)}"><input class="in" name="ol" value="${esc(o.label)}" aria-label="Ville de départ"><button type="button" class="btn ghost sm danger" data-rmo aria-label="Retirer"${t.origins.length<2?" disabled":""}>✕</button></div>`).join("")}</div>
  <button type="button" class="btn sm" id="addo" style="margin:8px 0 16px">${ic("plus")}Ville de départ</button>
  <div class="scroll"><table class="ftab"><thead><tr><th>Code</th><th>Aéroport</th><th>Parking retenu</th>${t.combos.map(c=>`<th>${esc(cLabel(c))}</th>`).join("")}<th>Indicatif</th><th></th></tr></thead><tbody id="apb">${aps.map(([k,a])=>`<tr data-a="${esc(k)}"><td style="width:80px"><input name="code" value="${esc(k)}" maxlength="4" aria-label="Code"></td><td><input name="name" value="${esc(a.name||"")}" aria-label="Nom"></td><td><input name="lot" value="${esc(a.lot||"")}" aria-label="Parking"></td>${t.combos.map(c=>`<td style="width:96px"><input type="number" min="0" name="p_${esc(c.id)}" value="${esc(a.park?.[c.id]??"")}" aria-label="Prix ${esc(cLabel(c))}"></td>`).join("")}<td><input type="checkbox" name="est" ${a.est?"checked":""} aria-label="Tarif indicatif"></td><td><button type="button" class="btn ghost sm danger" data-rma aria-label="Retirer">✕</button></td></tr>`).join("")}</tbody></table></div>
  <div class="acts" style="margin-top:12px"><button type="button" class="btn sm" id="adda">${ic("plus")}Aéroport</button><span style="flex:1"></span><button class="btn pri">Enregistrer</button></div></form>

 <form class="card" id="s5"><h2>Hypothèses de calcul</h2><div class="cols">
  <label class="fld"><span>Valise en soute A/R pour le groupe (€)</span><input type="number" name="bagPrice" min="0" value="${esc(s.bagPrice??80)}"></label>
  <label class="fld"><span>Rachat de franchise (€/jour)</span><input type="number" name="franchise" min="0" step="0.5" value="${esc(s.franchise??7)}"></label>
  <label class="fld"><span>Dégressivité de la voiture</span><input type="number" name="carExp" min="0.4" max="1" step="0.05" value="${esc(s.carExp??.75)}"></label>
  <label class="fld"><span>Carburant et péages (€ par jour de voiture)</span><input type="number" name="fuel" min="0" step="1" value="${esc(s.fuel??22)}"></label></div>
  <label class="chk"><input type="checkbox" name="fuelIn" ${s.fuelIn?"checked":""}>Compter le carburant et les péages dans le budget</label>
  <p class="note" style="margin-top:10px">Le prix de la voiture part du prix pour 5 jours : prix × (jours ÷ 5)<sup>dégressivité</sup>. À 1, le prix est proportionnel ; à 0,75, 3 jours coûtent 68 % et 7 jours 129 % du prix de 5 jours.</p>
  <div class="acts" style="margin-top:12px;justify-content:flex-end"><button class="btn pri">Enregistrer</button></div></form>

 <div class="card"><h2>Sauvegarde</h2><p class="note" style="margin-bottom:12px">${"Un fichier avec tous vos voyages, photos et confirmations comprises, à garder en lieu sûr."}</p><div class="acts2" style="margin-top:0">${downloads?'<button class="btn" id="bkx">Exporter tous les voyages</button>':""}<label class="btn">Importer un fichier<input type="file" id="bki" accept=".json,application/json" hidden></label></div></div>
 </div></details>
 <div class="card"><h2>Supprimer le voyage</h2><p class="note" style="margin-bottom:12px">Efface le voyage, ses destinations, son itinéraire, sa liste et ses dépenses. Irréversible.</p><button class="btn danger" id="delt">Supprimer « ${esc(t.name)} »</button></div>
 </div>`;
 const P="trips/"+t.id,save=(e,data,then)=>saving(e.target,()=>patch(P,data),()=>{toast("Enregistré");render();then&&then()});
 partyBox($("#ptyS"),partyOf(t),()=>{$("#s1").dataset.dirty=1});
 $("#s1").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);save(e,{name:str(f.get("name"),80).trim()||t.name,status:f.get("status"),start:f.get("start"),end:f.get("end"),...(q=>({party:q,travellers:pHeads(q)}))(normParty(JSON.parse(f.get("party")||"null"),t.travellers)),cap:num(f.get("cap")),notes:str(f.get("notes"),1200)},()=>{const out=t.combos.filter(c=>c.dep<f.get("start")||c.ret>f.get("end"));if(out.length)toast("Enregistré. Pensez aux dates possibles : "+out.map(cLabel).join(", ")+" (hors de cette période).",7000)})};
 m.querySelector(".adv6").ontoggle=e=>{ADV=e.target.open};
 const cmb=$("#cmb");
 const cRow=(dep,ret)=>{const r=document.createElement("div");r.className="addrow";r.dataset.c=nid().slice(0,6);r.innerHTML=`<label class="fld" style="flex:1"><span>Aller</span><input type="date" name="dep" value="${esc(dep)}"></label><label class="fld" style="flex:1"><span>Retour</span><input type="date" name="ret" value="${esc(ret)}"></label><span class="mut" style="align-self:center;min-width:5em">nouvelle</span><button type="button" class="btn ghost sm danger" data-rmc aria-label="Retirer">✕</button>`;cmb.append(r)};
 $("#addc").onclick=()=>cRow(t.start,t.end);
 $("#genc").onclick=()=>{const have=new Set([...cmb.querySelectorAll(".addrow")].map(r=>r.querySelector("[name=dep]").value+r.querySelector("[name=ret]").value));for(const a of[t.start,addD(t.start,1)])for(const b of[addD(t.end,-1),t.end])if(!have.has(a+b)&&a<b)cRow(a,b)};
 cmb.onclick=e=>{const b=e.target.closest("[data-rmc]");if(b&&cmb.children.length>1)b.closest(".addrow").remove()};
 $("#s2").onsubmit=e=>{e.preventDefault();const L=[...cmb.querySelectorAll(".addrow")].map(r=>({id:r.dataset.c,dep:r.querySelector("[name=dep]").value,ret:r.querySelector("[name=ret]").value})).filter(c=>c.dep&&c.ret&&c.dep<c.ret);if(!L.length){toast("Il faut au moins une combinaison valide");return}
  /* prices belong to exact dates: a combination whose dates change becomes a new one, with its own prices to fill in */
  const was=planCombo(t);let now=null,n=0;for(const c of L){const o=t.combos.find(x=>x.id===c.id);if(o&&(o.dep!==c.dep||o.ret!==c.ret)){const back=t.combos.find(x=>x.dep===c.dep&&x.ret===c.ret);c.id=back&&!L.some(x=>x!==c&&x.id===back.id)?back.id:"c"+nid().slice(0,8);if(o.id===was?.id)now=c;n++}}
  save(e,{combos:L,...(now?{plan:{combo:now.id}}:{})},()=>{if(n)toast("Enregistré. Les prix des vols et du parking sont à compléter pour les nouvelles dates.",7000);if(now)offerShift(t,was,now)})};
 const org=$("#org");
 $("#addo").onclick=()=>{const r=document.createElement("div");r.className="addrow";r.dataset.o=nid().slice(0,6);r.innerHTML=`<input class="in" name="ol" placeholder="Ville de départ" aria-label="Ville de départ"><button type="button" class="btn ghost sm danger" data-rmo aria-label="Retirer">✕</button>`;org.append(r)};
 org.onclick=e=>{const b=e.target.closest("[data-rmo]");if(b&&org.children.length>1)b.closest(".addrow").remove()};
 const apb=$("#apb");
 $("#adda").onclick=()=>{const r=document.createElement("tr");r.innerHTML=`<td style="width:80px"><input name="code" maxlength="4" aria-label="Code"></td><td><input name="name" aria-label="Nom"></td><td><input name="lot" aria-label="Parking"></td>${t.combos.map(c=>`<td style="width:96px"><input type="number" min="0" name="p_${esc(c.id)}" aria-label="Prix"></td>`).join("")}<td><input type="checkbox" name="est" aria-label="Tarif indicatif"></td><td><button type="button" class="btn ghost sm danger" data-rma aria-label="Retirer">✕</button></td>`;apb.append(r)};
 apb.onclick=e=>{const b=e.target.closest("[data-rma]");b&&b.closest("tr").remove()};
 $("#s3").onsubmit=e=>{e.preventDefault();const origins=[...org.querySelectorAll(".addrow")].map(r=>({id:r.dataset.o,label:r.querySelector("[name=ol]").value.trim()})).filter(o=>o.label);
  const airports={};for(const r of apb.querySelectorAll("tr")){const code=r.querySelector("[name=code]").value.trim().toUpperCase();if(!code)continue;const park={};for(const c of t.combos){const v=r.querySelector(`[name="p_${c.id}"]`)?.value;if(v!==""&&v!=null)park[c.id]=num(v)}airports[code]={name:r.querySelector("[name=name]").value.trim(),lot:r.querySelector("[name=lot]").value.trim(),est:r.querySelector("[name=est]").checked,park}}
  if(!origins.length){toast("Gardez au moins une ville de départ");return}save(e,{origins,airports:diff(t.airports,airports)})};
 const crt=$("#crt");
 $("#addk").onclick=()=>{const r=document.createElement("div");r.className="addrow";r.dataset.k="c"+nid().slice(0,6);r.innerHTML=`<input class="in" name="cl" placeholder="Ex. Plongée, vie nocturne…" aria-label="Critère"><label class="fld" style="flex:0 0 110px"><span>Poids</span><input type="number" name="cw" min="0" max="5" step="0.1" value="1"></label><button type="button" class="btn ghost sm danger" data-rmk aria-label="Retirer">✕</button>`;crt.append(r)};
 crt.onclick=e=>{const b=e.target.closest("[data-rmk]");b&&b.closest(".addrow").remove()};
 $("#s4").onsubmit=e=>{e.preventDefault();const criteria=[...crt.querySelectorAll(".addrow")].map(r=>({id:r.dataset.k,label:r.querySelector("[name=cl]").value.trim(),w:num(r.querySelector("[name=cw]").value)})).filter(c=>c.label);save(e,{criteria,budgetW:num(new FormData(e.target).get("bw"))})};
 $("#s5").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);save(e,{settings:{bagPrice:num(f.get("bagPrice")),franchise:num(f.get("franchise")),fuel:Math.max(0,num(f.get("fuel"))),fuelIn:!!f.get("fuelIn"),carExp:Math.min(1,Math.max(.4,num(f.get("carExp"))||.75))}})};
 const bx=$("#bkx");bx&&(bx.onclick=exportAll);$("#bki").onchange=e=>{const f=e.target.files?.[0];e.target.value="";f&&importFile(f)};
 $("#delt").onclick=()=>confirmDlg("Supprimer « "+t.name+" » ?","Toutes les données de ce voyage seront effacées. Cette action est irréversible.","Supprimer définitivement",async()=>{
  /* files first (photos, confirmations): they hold personal data and must not outlive the trip */
  const files=[...S.bk.flatMap(b=>(b.files||[]).map(f=>f.id)),...S.mem.map(m=>m.photo),...S.dests.map(d=>d.photo)].filter(Boolean);
  for(const id of new Set(files))await assets?.delete(id).catch(()=>{});
  if(!await allOk(SUBC.flatMap(k=>S[k].map(x=>del(`trips/${t.id}/${k}/${x.id}`))))){toast("Suppression incomplète : réessayez, le voyage est toujours là.",7000);return}
  if(!await del(P))return;S.tid=null;try{localStorage.removeItem("carnet.tid")}catch(e){}go("voyages");toast("Voyage supprimé")});
}

/* ---------- backup: every trip in one file ---------- */
/* read a collection from the store itself; a failed read stops the backup rather than leaving a hole in it */
const readCol=c=>db.collection(c).get().then(s=>{if(s.metadata?.fromCache)throw{code:"unavailable"};return rows(s)});
async function exportAll(){
 const docs={};try{for(const t of S.trips){docs["trips/"+t.id]=t;for(const c of SUBC)for(const x of await readCol(`trips/${t.id}/${c}`))docs[`trips/${t.id}/${c}/${x.id}`]=x}for(const c of["wish","atlas"])for(const x of await readCol(c))docs[c+"/"+x.id]=x}
 catch(e){toast("Sauvegarde annulée : tout n'a pas pu être lu. Réessayez avec une bonne connexion.",7000);return}
 /* photos and confirmations travel in the file too */
 const ids=new Set();for(const[p,x]of Object.entries(docs)){if(/\/bk\//.test(p))for(const f of x.files||[])ids.add(f.id);if(/\/(mem|dests)\//.test(p)&&x.photo)ids.add(x.photo)}
 const files={};let miss=0;for(const id of ids){const d=await blobData(id);if(d)files[id]=d;else miss++}
 if(Object.keys(files).length)docs.__files=files;
 const data=JSON.stringify({app:"carnet",v:2,exported:new Date().toISOString(),docs});if(miss)toast(miss+" fichier"+(miss>1?"s":"")+" n'ont pas pu être ajoutés à la sauvegarde",5000);
 try{await downloads.save({filename:"carnet-voyages-"+today()+".json",data});}catch(e){if(e?.code!=="declined")toast("Le fichier n'a pas pu être enregistré")}
}
function importFile(f){const r=new FileReader();r.onload=()=>{let j=null;try{j=JSON.parse(r.result)}catch(e){}
 if(!j||j.app!=="carnet"||!j.docs){toast("Ce fichier n'est pas une sauvegarde du carnet");return}
 const paths=Object.keys(j.docs).filter(p=>/^(wish|atlas)\/[^/]+$|^trips\/[^/]+(\/(dests|days|items|exp|bk|mem|px|votes)\/[^/]+)?$/.test(p)),trips=paths.filter(p=>/^trips\/[^/]+$/.test(p)).map(p=>j.docs[p]);
 confirmDlg(`Importer ${trips.length} voyage${trips.length>1?"s":""} ?`,`${trips.map(t=>t.name).join(", ")}. Un voyage déjà présent ici est remplacé par la version du fichier.`,"Importer",async()=>{
  const ids=new Set(trips.map(t=>t.id)),filesOf=(p,x)=>/\/bk\//.test(p)?(x.files||[]).map(y=>y.id):/\/(mem|dests)\//.test(p)&&x.photo?[x.photo]:[],gone=[],oldF=new Set();
  try{for(const t of S.trips.filter(x=>ids.has(x.id)))for(const c of SUBC)for(const x of await readCol(`trips/${t.id}/${c}`)){const p=`trips/${t.id}/${c}/${x.id}`;filesOf(p,x).forEach(i=>oldF.add(i));if(!j.docs[p])gone.push(p)}}
  catch(e){toast("Import annulé : le carnet actuel n'a pas pu être lu. Rien n'a changé.",7000);return}
  /* files from the backup are uploaded again; their new ids replace the old ones */
  const map={},keepF=new Set(),W=[];let lost=0;if(j.docs.__files&&assets){for(const[old,du]of Object.entries(j.docs.__files)){try{const m=/^data:([^;,]+);base64,(.*)$/.exec(String(du));if(!m||!/^(image\/|application\/pdf)/.test(m[1]))continue;const bin=atob(m[2]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const a=await assets.upload(new Blob([u],{type:m[1]}));map[old]=a.id}catch(e){lost++}}}
  for(const p of paths){const d={...j.docs[p]};if(d.files)d.files=d.files.filter(f=>!j.docs.__files||map[f.id]||!j.docs.__files[f.id]).map(f=>({...f,id:map[f.id]||f.id}));if(d.photo&&map[d.photo])d.photo=map[d.photo];if(/^trips\/[^/]+$/.test(p)&&me&&!(d.members||[]).includes(me))d.members=[...(d.members||[]),me];filesOf(p,d).forEach(i=>keepF.add(i));W.push(put(p,d))}
  if(!await allOk(W)){toast("Import incomplet : une partie n'a pas pu être enregistrée. Rien n'a été effacé, réessayez.",8000);return}
  /* what the backup does not contain goes last, once everything else is safe */
  await allOk(gone.map(del));for(const i of oldF)if(!keepF.has(i))assets?.delete(i).catch(()=>{});
  if(trips[0]){S.tid=trips[0].id;try{localStorage.setItem("carnet.tid",S.tid)}catch(e){}}toast(trips.length+" voyage"+(trips.length>1?"s":"")+" importé"+(trips.length>1?"s":"")+(lost?`, mais ${lost} fichier${lost>1?"s":""} n'ont pas pu être repris`:""),lost?7000:2600);go("voyage")})};r.readAsText(f)}
