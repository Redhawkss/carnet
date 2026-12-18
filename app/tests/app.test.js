/* Parcours principaux du carnet. Lancer : npm test (dans app/), après python3 tools/build.py */
const {open}=require("./harness");
let failed=0,passed=0;
const ok=(cond,msg)=>{if(cond){passed++;console.log("  ✓ "+msg)}else{failed++;console.log("  ✗ "+msg)}};
async function t(name,fn){console.log(name);try{await fn()}catch(e){failed++;console.log("  ✗ exception : "+e.message)}}

(async()=>{
await t("Rêver : cartes, badges, carte des envies",async()=>{
 const A=open({hash:"rever"});await A.sleep(250);
 const pk=A.$$(".dc5").find(c=>c.dataset.d==="venise").querySelector('[data-pick="1"]');pk.click();await A.sleep(40);
 ok(A.store.get("trips/mai2027/votes/u1")?.picks?.venise===1,"« Garder » sur une carte enregistre le choix");
 A.$$(".dc5").find(c=>c.dataset.d==="rome").querySelector("[data-open]").click();await A.sleep(20);ok(A.$("#dlg").open,"toucher une carte ouvre sa fiche");A.$("#dlg [data-close]")?.click();await A.sleep(20);
 ok(A.$$(".dc5").length===20,"20 cartes de destination");
 const b=A.$$(".bdg").map(x=>x.textContent);ok(b.includes("Le moins cher")&&b.includes("Meilleur match"),"badges calculés");
 A.$('[data-dv="map"]').click();await A.sleep(60);
 ok(A.$$(".dm .pin").length===20,"20 épingles sur la carte");ok((A.$(".dm .land")?.getAttribute("d")||"").length>1000,"côtes dessinées");
 A.$('[data-dv="cards"]').click();await A.sleep(40);
 A.$('[data-mood="isle"]').click();await A.sleep(120);ok(A.$$(".idea").length===2,"idées par ambiance");
 ok(A.errors.length===0,"aucune erreur de script");
});
await t("Tri en glissant",async()=>{
 const A=open({hash:"rever"});await A.sleep(250);
 A.$("#stack").click();await A.sleep(30);const n0=A.text(A.$("#dlg .dk-n"));
 A.$('#dlg [data-s="1"]').click();await A.sleep(260);A.$('#dlg #dk-undo').click();await A.sleep(40);
 ok(A.text(A.$("#dlg .dk-n"))===n0,"« revenir » ramène à la même carte");
 const id=A.$("#dlg #dkc")?.getAttribute("aria-label");A.$('#dlg [data-s="-1"]').click();await A.sleep(300);
 const d=[...A.store.entries()].find(([k,v])=>k.startsWith("trips/mai2027/dests/")&&v.name===id)?.[1];ok(d&&A.store.get("trips/mai2027/votes/u1")?.picks?.[d.id]===-1,"écarter enregistre le choix dans le document de la personne");
});
await t("Recherche par Claude",async()=>{
 const A=open({hash:"rever"});await A.sleep(250);
 A.$("#rsq").click();await A.sleep(20);A.submit("#dlg #rsf");await A.sleep(60);
 ok(A.store.get("trips/mai2027").research?.status==="pending","demande enregistrée");
 const tr=A.store.get("trips/mai2027");A.set("trips/mai2027",{...tr,research:{status:"running",ask:"x",at:"2026-01-01",runAt:"2026-01-01"}});
 await A.go("voyage");await A.go("rever");await A.sleep(60);
 ok(/interrompue/.test(A.text(A.$(".rs5"))),"recherche bloquée signalée");A.$("#rsre").click();await A.sleep(60);
 ok(A.store.get("trips/mai2027").research.status==="pending","relance possible");
});
await t("Réservations : prix réel, confirmations, PDF",async()=>{
 const A=open({hash:"preparer",storage:{"carnet.prep":"resa"}});await A.sleep(250);
 ok(/Suivi des prix/.test(A.text(A.$(".pw"))),"suivi des prix affiché");
 A.$$(".bkr").find(r=>r.dataset.k==="vols").querySelector("button").click();await A.sleep(30);
 const fi=A.$("#dlg #attf");Object.defineProperty(fi,"files",{value:[new A.w.File(["%PDF"],"vols.pdf",{type:"application/pdf"})]});fi.dispatchEvent(new A.w.Event("change"));await A.sleep(80);
 A.$('#dlg [data-seg="bst"] [data-v="paye"]').click();A.$("#dlg [name=amount]").value="212";A.$("#dlg [name=ref]").value="ABC";A.submit("#dlg #bkf");await A.sleep(80);
 const bk=A.store.get("trips/mai2027/bk/vols");ok(bk?.amount===212&&bk.ref==="ABC","prix réel enregistré");
 ok((bk?.files||[]).length===1,"la confirmation jointe survit à l'enregistrement");
 ok(A.store.get("trips/mai2027/exp/bk-vols")?.amount===212,"« payé » crée la dépense");
});
await t("Réservations face aux changements d'itinéraire",async()=>{
 const A=open({hash:"preparer",storage:{"carnet.prep":"resa"}});await A.sleep(250);
 A.set("trips/mai2027/bk/s20270504",{id:"s20270504",status:"paye",amount:24,label:"São Martinho do Porto",date:"2027-05-04",n:1});
 const d4=A.store.get("trips/mai2027/days/d20270504");A.set("trips/mai2027/days/d20270504",{...d4,place:"Lisbonne",night:"airbnb"});
 await A.go("voyage");await A.go("preparer");await A.sleep(80);
 ok(!!A.$(".orph"),"réservation orpheline listée « À rattacher »");
});
await t("Nouveau voyage en trois étapes",async()=>{
 const A=open({hash:"voyages"});await A.sleep(250);(A.$("#newt")||A.$("#newt2")).click();await A.sleep(20);
 A.$("#dlg [name=name]").value="Test";A.submit("#dlg #nw");await A.sleep(20);A.submit("#dlg #nw");await A.sleep(20);
 A.$('#dlg [data-wm="sun"]').click();await A.sleep(20);A.submit("#dlg #nw");await A.sleep(100);
 const nt=[...A.store.values()].find(v=>v.name==="Test");ok(nt&&nt.research?.status==="pending","voyage créé avec recherche demandée");
 ok(nt&&nt.criteria.some(c=>c.id==="chaleur"),"l'ambiance coche ses critères");
});

await t("Deux personnes en même temps : rien ne s'efface",async()=>{
 const A=open({hash:"rever"});await A.sleep(250);
 const d0=A.store.get("trips/mai2027/dests/rome");A.$$(".dc5").find(c=>c.dataset.d==="rome").querySelector("[data-open]").click();await A.sleep(20);A.$("#dlg #ed").click();await A.sleep(20);
 A.set("trips/mai2027/votes/u2",{id:"u2",picks:{rome:1}});A.set("trips/mai2027/dests/rome",{...d0,fl:{...d0.fl,c0208:{...d0.fl.c0208,b:[77,1,"BOD"]}}});await A.sleep(30);
 A.$("#dlg [name=warn]").value="Note modifiée";A.submit("#dlg #def");await A.sleep(80);
 const d1=A.store.get("trips/mai2027/dests/rome");
 ok(d1.warn==="Note modifiée","la modification est enregistrée");ok(d1.fl.c0208.b[0]===77,"le prix mis à jour entre-temps est gardé");
 ok(A.store.get("trips/mai2027/votes/u2")?.picks?.rome===1,"le choix du partenaire est gardé");
});
await t("Un seul prix pour la destination choisie",async()=>{
 const A=open({hash:"voyage"});await A.sleep(250);const plan=A.text(A.$(".big")).replace(/\D/g,"");
 await A.go("choisir");await A.sleep(40);
 ok(plan&&A.text(A.$(".ch5")).replace(/\D/g,"").includes(plan),"Choisir affiche le budget du plan, comme l'Aperçu");
 ok(/Match/.test(A.text())&&!/Note globale/.test(A.text()),"le match remplace la note sur 5");
 await A.go("rever");await A.sleep(40);ok(/votre plan, tout compris/.test(A.text(A.$$(".dc5").find(c=>c.dataset.d==="porto"))),"Rêver affiche le même budget");
});
await t("Partir et Aujourd'hui",async()=>{
 const A=open({hash:"jour"});await A.sleep(250);ok(/Lisbonne/.test(A.text()),"la page du jour s'affiche");
 A.$("#qx [name=amount]").value="42";A.$("#qx [name=label]").value="Dîner";A.submit("#qx");await A.sleep(60);
 ok([...A.store.values()].some(v=>v.label==="Dîner"&&v.amount===42),"dépense rapide enregistrée");
 await A.go("partir");await A.sleep(40);ok(/Dîner/.test(A.text()),"la dépense apparaît dans Partir");
});
await t("Agenda et carnet de route",async()=>{
 const A=open({hash:"preparer",storage:{"carnet.prep":"resa"},pdf:true});await A.sleep(300);
 A.$("#ics").click();await A.sleep(60);const ics=A.saved.find(o=>/\.ics$/.test(o.filename));ok(ics&&/BEGIN:VEVENT/.test(ics.data)&&/END:VCALENDAR/.test(ics.data),"fichier agenda valide");
 A.$("#pdf").click();await A.sleep(1500);const p=A.saved.find(o=>/\.pdf$/.test(o.filename));
 ok(p&&Buffer.from(p.data).slice(0,5).toString()==="%PDF-","carnet de route PDF généré");
});
await t("Effacement et sauvegarde complets",async()=>{
 const A=open({hash:"reglages"});await A.sleep(250);
 A.set("trips/mai2027/bk/vols",{id:"vols",status:"paye",amount:200,files:[{id:"f1",name:"v.pdf",type:"application/pdf"}]});A.set("trips/mai2027/mem/m1",{id:"m1",date:"2027-05-02",photo:"ph1"});await A.sleep(40);
 A.$("#bkx").click();await A.sleep(200);const bk=A.saved.find(o=>/\.json$/.test(o.filename));const j=bk&&JSON.parse(bk.data);
 ok(j&&j.docs.__files&&j.docs.__files.f1&&j.docs.__files.ph1,"la sauvegarde contient photos et confirmations");
 A.$("#delt").click();await A.sleep(20);A.$("#dlg #cok").click();await A.sleep(150);
 ok(A.deleted.includes("f1")&&A.deleted.includes("ph1"),"supprimer le voyage efface ses fichiers");ok(!A.store.has("trips/mai2027"),"le voyage est supprimé");
 const B=open({hash:"voyages"});await B.sleep(250);const f=new B.w.File([bk.data],"s.json",{type:"application/json"});
 const inp=B.$("#bki")||B.$("#bki0");if(inp){Object.defineProperty(inp,"files",{value:[f]});inp.dispatchEvent(new B.w.Event("change"))}
 else{B.w.eval("importFile")(f)}await B.sleep(150);B.$("#dlg #cok")?.click();await B.sleep(300);
 const nb=B.store.get("trips/mai2027/bk/vols");ok(B.uploaded.length>=2&&nb&&nb.files[0].id!=="f1","l'import renvoie les fichiers et met à jour leurs liens");
});
await t("Saisie gardée lors d'une mise à jour",async()=>{
 let snap=null;const hot={snapshot:fn=>{snap=fn},ready:fn=>fn(null)};
 const A=open({hash:"preparer",storage:{"carnet.prep":"resa"},hot});await A.sleep(250);
 A.$$(".bkr").find(r=>r.dataset.k==="voiture").querySelector("button").click();await A.sleep(30);A.$("#dlg [name=ref]").value="REF-EN-COURS";
 const state=snap();ok(state.ctx?.k==="bk"&&state.vals.ref==="REF-EN-COURS","l'état du formulaire est capturé");
 const B=open({hash:"preparer",storage:{"carnet.prep":"resa"},hot:{snapshot:()=>{},ready:fn=>fn(state)}});await B.sleep(900);
 ok(B.$("#dlg")?.open&&B.$("#dlg [name=ref]")?.value==="REF-EN-COURS","le formulaire rouvre avec la saisie");
});
console.log(`\n${passed} réussis, ${failed} en échec`);process.exit(failed?1:0);
})();
