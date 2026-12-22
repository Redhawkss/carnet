/* Un test par défaut trouvé à l'audit du 22 décembre 2026 : aucun ne doit revenir. */
const {open}=require("./harness");
let failed=0,passed=0;
const ok=(cond,msg)=>{if(cond){passed++;console.log("  ✓ "+msg)}else{failed++;console.log("  ✗ "+msg)}};
async function t(name,fn){console.log(name);try{await fn()}catch(e){failed++;console.log("  ✗ exception : "+e.message)}}
const V="trips/demo/votes/u1",euros=s=>(String(s).match(/\d[\d\s\u202f\u00a0]*(?=\s*€)/)||[""])[0].replace(/\D/g,"");
const card=(A,id)=>A.$$(".dc5").find(c=>c.dataset.d===id);
const resa={hash:"preparer",storage:{"carnet.prep":"resa"}};
const deck=async A=>{A.$("#stack").click();await A.sleep(30)};
/* la V5.2 n'attendait rien : une promesse d'une demi-seconde suffit partout */
(async()=>{
await t("Tri fantôme au clavier",async()=>{
 const A=open({hash:"rever"});await A.sleep(300);await deck(A);A.$("#dlg [data-close]").click();await A.sleep(20);
 const n=JSON.stringify(A.store.get(V)||{});card(A,"forum").querySelector("[data-open]").click();await A.sleep(20);A.$("#dlg #ed").click();await A.sleep(20);
 A.$("#dlg [name=name]").value="Saisie";A.key(A.$("#dlg [name=name]"),"ArrowRight");await A.sleep(350);
 ok(A.$("#dlg [name=name]")?.value==="Saisie","une flèche dans un formulaire ne touche plus à la saisie");ok(JSON.stringify(A.store.get(V)||{})===n,"et ne vote pour rien");
 ok(!A.$("#dlg").classList.contains("dkd"),"la fenêtre retrouve sa largeur normale");
});
await t("Enregistrement refusé",async()=>{
 const A=open({hash:"rever"});await A.sleep(300);card(A,"forum").querySelector("[data-open]").click();await A.sleep(20);A.$("#dlg #ed").click();await A.sleep(20);
 A.refuse(p=>/dests/.test(p));A.$("#dlg [name=warn]").value="À garder";A.submit("#dlg #def");await A.sleep(80);
 ok(/Rien n'a été enregistré/.test(A.$(".toast")?.textContent||""),"l'échec est annoncé");ok(A.$("#dlg [name=warn]")?.value==="À garder","la saisie reste dans la fiche");
 const B=open({hash:"partir"});await B.sleep(300);B.refuse(p=>/exp/.test(p));B.$("#xf [name=label]").value="Taxi";B.$("#xf [name=amount]").value="30";B.$("#xf [name=label]").dispatchEvent(new B.w.Event("input",{bubbles:true}));B.submit("#xf");await B.sleep(80);
 ok(B.$("#xf [name=label]").value==="Taxi"&&!/ajoutée/.test(B.$(".toast")?.textContent||""),"une dépense refusée reste dans le formulaire");
 B.refuse(null);B.submit("#xf");await B.sleep(80);ok(B.$("#xf [name=label]").value===""&&[...B.store.values()].filter(v=>v.label==="Taxi").length===1,"elle s'enregistre une seule fois au second essai");
 const C=open({hash:"reglages"});await C.sleep(300);C.refuse(()=>true);C.$("#s1 [name=name]").value="Nouveau nom";C.$("#s1 [name=name]").dispatchEvent(new C.w.Event("input",{bubbles:true}));C.submit("#s1");await C.sleep(80);
 ok(!/^Enregistré/.test(C.$(".toast")?.textContent||"")&&C.$("#s1 [name=name]").value==="Nouveau nom","les réglages ne disent plus « Enregistré » à tort");
 C.set("trips/demo/votes/u2",{id:"u2",picks:{}});await C.sleep(40);ok(C.$("#s1 [name=name]").value==="Nouveau nom","et la saisie survit à une mise à jour venue d'ailleurs");
});
await t("Action avant la fin du chargement",async()=>{
 const A=open({hash:"rever",late:{votes:500},prep:s=>s.set(V,{id:"u1",picks:{medina:1,minos:-1}})});await A.sleep(250);
 const c=card(A,"forum");if(c)c.querySelector('[data-pick="1"]').click();else{A.w.eval("1")}await A.sleep(520);
 if(!c){card(A,"forum").querySelector('[data-pick="1"]').click();await A.sleep(60)}
 const p=A.store.get(V).picks;ok(p.forum===1&&p.medina===1&&p.minos===-1,"les choix précédents sont gardés");
 const B=open({hash:"preparer",storage:{"carnet.prep":"plan"},late:{days:500}});await B.sleep(250);const f=()=>B.$('.day[data-date="2028-09-13"] [data-f=km]');const e=f();
 if(e){e.value="99";e.dispatchEvent(new B.w.Event("change",{bubbles:true}))}await B.sleep(520);if(!e){f().value="99";f().dispatchEvent(new B.w.Event("change",{bubbles:true}));await B.sleep(60)}
 const d=B.store.get("trips/demo/days/d20280913");ok(d.km===99&&/Anse aux Pins/.test(d.place)&&d.night==="tente","l'étape garde son lieu et sa nuit");
 const C=open({hash:"preparer",late:{dests:600}});await C.sleep(250);ok(!/D'abord, la destination/.test(C.text()),"pendant le chargement, le carnet ne prétend pas que rien n'est choisi");
});
await t("Double appui dans le tri",async()=>{
 const A=open({hash:"rever"});await A.sleep(300);const n=()=>Object.keys(A.store.get(V)?.picks||{}).length;await deck(A);A.$('#dlg [data-s="1"]').click();await A.sleep(300);const n1=n();
 const b=A.$('#dlg [data-s="1"]');b.click();b.click();await A.sleep(500);ok(n()===n1+1,"un double appui ne compte que pour une destination");
});
await t("Fenêtre « C'est un match » fermée",async()=>{
 const A=open({hash:"rever",prep:s=>{const p={};for(const k of s.keys()){const m=/dests\/(.+)/.exec(k);if(m)p[m[1]]=1}s.set("trips/demo/votes/u2",{id:"u2",picks:p})}});await A.sleep(300);await deck(A);A.$('#dlg [data-s="1"]').click();await A.sleep(260);
 ok(!!A.$("#dlg .match5"),"le match s'affiche");A.$("#dlg").close();await A.sleep(1500);ok(!A.$("#dlg").open,"et ne rouvre pas le tri une fois fermé");
});
await t("Fiche incomplète",async()=>{
 const A=open({hash:"rever",prep:s=>{const k="trips/demo/dests/vallon",d={...s.get(k),bnb:"",hot:""};s.set(k,d)}});await A.sleep(300);const c=card(A,"vallon"),x=A.text(c);
 ok(/Il manque : logement/.test(x)&&/≥/.test(x),"ce qui manque est écrit, le prix est un minimum");ok(!/Le moins cher|Meilleur match|\d+ ?% match/.test(x),"elle n'est pas classée");
 const L=A.$$(".dc5").map(e=>e.dataset.d);ok(L.indexOf("vallon")===L.length-1,"elle passe après les fiches complètes");
});
await t("Un seul budget partout",async()=>{
 const A=open({hash:"voyage",prep:s=>{s.set("trips/demo/bk/vols",{id:"vols",status:"reserve",amount:345});s.set("trips/demo/votes/u2",{id:"u2",picks:{duo:1,forum:1,lagune:1}});s.set(V,{id:"u1",picks:{duo:1,forum:1,lagune:1}})}});await A.sleep(300);const n=euros(A.text(A.$(".big")));
 await A.go("preparer");await A.sleep(30);const k=euros(A.text(A.$(".kpi b"))+" ");let txt="";Object.defineProperty(A.w.navigator,"clipboard",{value:{writeText:async s=>{txt=s}},configurable:true});A.$("#copy").click();await A.sleep(20);
 ok(n&&k===n&&euros(txt.split("Budget prévu")[1])===n,"Aperçu, Préparer et « Copier le résumé » donnent "+n+" €");
 await A.go("choisir");await A.sleep(30);const fb=A.$('.love [data-f="duo"]');if(fb&&fb.getAttribute("aria-pressed")!=="true"){fb.click();await A.sleep(30)}const side=A.$$(".side").find(e=>/votre|choisie/.test(A.text(e))),rows=A.$$(".drow");const pn=rows.find(r=>/Par nuit/.test(A.text(r)));
 const i=A.$$(".side").indexOf(side),cell=pn&&A.text(pn.children[i?2:0]);ok(side&&Math.abs(+euros(cell)-Math.round(+n/6))<=1,"le prix par nuit est le budget divisé par les nuits");
 const pct=(/(\d+) ?% match/.exec(A.text(side))||[])[1];await A.go("rever");await A.sleep(30);ok(pct&&pct===(/(\d+) ?% match/.exec(A.text(card(A,"duo")))||[])[1],"même match dans Choisir et dans Rêver");
});
await t("Dates modifiées",async()=>{
 const A=open({hash:"reglages"});await A.sleep(300);const r=A.$('#cmb [data-c="k3"]');r.querySelector("[name=dep]").value="2028-09-12";r.querySelector("[name=ret]").value="2028-09-18";A.submit("#s2");await A.sleep(80);
 const t1=A.store.get("trips/demo"),c=t1.combos.find(x=>x.dep==="2028-09-12");ok(c&&c.id!=="k3","de nouvelles dates n'héritent pas des anciens prix");ok(t1.plan.combo===c.id,"le plan suit ses dates");
 ok(/Décaler l'itinéraire/.test(A.text(A.$("#dlg"))),"le carnet propose de décaler l'itinéraire");A.$("#dlg #shf")?.click();await A.sleep(80);
 ok(/Anse aux Pins/.test(A.store.get("trips/demo/days/d20280914")?.place||"")&&!A.store.has("trips/demo/days/d20280911"),"les étapes sont décalées d'un jour");
});
await t("Réservation payée sans montant",async()=>{
 const A=open(resa);await A.sleep(300);A.$$(".bkr").find(r=>r.dataset.k==="voiture").querySelector("button").click();await A.sleep(20);A.$('#dlg [data-seg="bst"] [data-v="paye"]').click();A.submit("#dlg #bkf");await A.sleep(60);
 ok(A.$("#dlg").open&&!A.store.has("trips/demo/bk/voiture"),"le prix payé est demandé avant d'enregistrer");
});
await t("Arrivée du partenaire",async()=>{
 const A=open({hash:"choisir",prep:s=>{for(const[k,v]of s)if(/dests\//.test(k))s.set(k,{...v,votes:{}});s.set(V,{id:"u1",picks:{duo:1,forum:1,minos:1}})}});await A.sleep(300);
 ok(A.$$(".love button").length===3,"mes coups de cœur restent tant que l'autre n'a rien écarté");A.set("trips/demo/votes/u2",{id:"u2",picks:{minos:-1}});await A.sleep(60);ok(A.$$(".love button").length===2,"une destination écartée par l'autre sort de la liste");
});
await t("Voiture et calendrier",async()=>{
 const A=open({...resa,trip:{chosen:"forum",chosenName:"Forum",settings:{tent:0,cd:9,lod:"best",npe:2,rpd:1,fk:1},plan:{combo:"k3",origin:"y",cd:"",mode:"auto"}}});await A.sleep(300);A.$("#ics").click();await A.sleep(40);
 const e=A.saved[0].data.split("BEGIN:VEVENT").find(x=>/Rendre la voiture/.test(x));ok(/DTSTART;VALUE=DATE:20280917/.test(e||""),"la voiture n'est jamais rendue après le vol retour");
 const D=A.w.Date,src=require("fs").readFileSync(require("path").join(process.env.CARNET_DIST||require("path").join(__dirname,"..","dist"),"index.html"),"utf8");
 const fn=/const daysTo=s=>\{[^\n]*\}/.exec(src)[0];const cp=require("child_process").execFileSync(process.execPath,["-e",`const pd=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)},today=()=>"2028-10-25";${fn};console.log(daysTo("2028-11-04"))`],{env:{...process.env,TZ:"Europe/Paris"}}).toString().trim();ok(cp==="10","le compte à rebours est juste au passage à l'heure d'hiver");
});
await t("Annuler la suppression de la destination choisie",async()=>{
 const A=open({hash:"rever"});await A.sleep(300);card(A,"duo").querySelector("[data-open]").click();await A.sleep(20);A.$("#dlg #rm").click();A.$("#dlg #cok").click();await A.sleep(80);ok(!A.store.get("trips/demo").chosen,"la destination est retirée");
 A.$(".toast button").click();await A.sleep(60);const t1=A.store.get("trips/demo");ok(A.store.has("trips/demo/dests/duo")&&t1.chosen==="duo"&&t1.status==="choisi","« Annuler » rend aussi le choix");
});
await t("Voyage sans dates possibles",async()=>{
 const A=open({hash:"voyage",prep:s=>s.set("trips/demo",{id:"demo",name:"Ancien",start:"2028-09-10",end:"2028-09-18"})});await A.sleep(300);ok(/Ancien/.test(A.text())&&!A.errors.length,"il s'ouvre quand même");
});
await t("Comptes à trois",async()=>{
 const A=open({hash:"partir",trip:{members:["u1","u2","u3"]},prep:s=>{s.set("trips/demo/exp/e1",{id:"e1",label:"Gîte",amount:300,cat:"hebergement",date:"2028-05-01",payer:"u1",created:1})}});await A.sleep(300);
 const x=A.text();ok((x.match(/doit 100/g)||[]).length===2,"chacun voit ce qu'il doit");
});
await t("Réglages changés à deux en même temps",async()=>{
 const A=open({hash:"rever"});await A.sleep(300);A.$('[data-tent="-1"]').click();const s0=A.store.get("trips/demo");A.store.set("trips/demo",{...s0,settings:{...s0.settings,rpd:2}});await A.sleep(700);const s=A.store.get("trips/demo").settings;ok(s.tent===2&&s.rpd===2,"les deux réglages sont gardés");
});
await t("Vider un prix, retirer un aéroport",async()=>{
 const A=open({hash:"rever"});await A.sleep(300);card(A,"forum").querySelector("[data-open]").click();await A.sleep(20);A.$("#dlg #ed").click();await A.sleep(20);A.$('#dlg [name="fl|k3|x|p"]').value="";A.submit("#dlg #def");await A.sleep(80);
 const d=A.store.get("trips/demo/dests/forum");ok(!d.fl.k3.x&&d.fl.k3.y,"un prix de vol vidé disparaît vraiment");
 const B=open({hash:"reglages"});await B.sleep(300);const n=B.$$("#apb tr").length;B.$("#apb [data-rma]").click();B.submit("#s3");await B.sleep(80);await B.go("voyage");await B.go("reglages");ok(B.$$("#apb tr").length===n-1,"un aéroport retiré ne revient pas");
});
await t("Clavier et noms des fenêtres",async()=>{
 const A=open({hash:"rever"});await A.sleep(300);const b=card(A,"forum").querySelector('[data-pick="1"]');b.focus();b.click();await A.sleep(80);const a=A.w.document.activeElement;
 ok(a?.dataset?.pick==="1"&&a.closest(".dc5")?.dataset.d==="forum","le clavier reste au même endroit après un choix");card(A,"forum").querySelector("[data-open]").click();await A.sleep(20);
 const id=A.$("#dlg").getAttribute("aria-labelledby");ok(id&&/Forum/.test(A.$("#"+id)?.textContent||""),"chaque fenêtre porte un nom");
});
await t("Aucune promesse que rien ne tient",async()=>{
 const A=open({hash:"rever",trip:{research:{status:"pending",ask:"x",at:"2026-01-01"}}});await A.sleep(300);ok(!!A.$("#rscp")&&!/21 h 17|le soir/.test(A.text()),"la recherche dit qu'elle se lance à la demande");
 const B=open(resa);await B.sleep(300);ok(!/lundi soir/.test(B.text())&&!!B.$("[data-askp]"),"le suivi des prix aussi");
 const html=require("fs").readFileSync(require("path").join(process.env.CARNET_DIST||require("path").join(__dirname,"..","dist"),"index.html"),"utf8");ok(!/googleapis|gstatic/.test(html),"aucune police chargée chez un tiers");
});
console.log(`\n${passed} réussis, ${failed} en échec`);process.exit(failed?1:0);
})();
