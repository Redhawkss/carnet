/* Parcours principaux du carnet. Lancer : npm test (dans app/), après python3 tools/build.py */
const {open}=require("./harness");
let failed=0,passed=0;
const ok=(cond,msg)=>{if(cond){passed++;console.log("  ✓ "+msg)}else{failed++;console.log("  ✗ "+msg)}};
async function t(name,fn){console.log(name);try{await fn()}catch(e){failed++;console.log("  ✗ exception : "+e.message)}}

(async()=>{
await t("Rêver : cartes, badges, carte des envies",async()=>{
 const A=open({hash:"rever"});await A.sleep(250);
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
 const d=[...A.store.entries()].find(([k,v])=>k.startsWith("trips/mai2027/dests/")&&v.name===id)?.[1];ok(d&&d.votes.u1===-1,"écarter enregistre le choix");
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
console.log(`\n${passed} réussis, ${failed} en échec`);process.exit(failed?1:0);
})();
