/* L'espace Explorer : qualité du catalogue, puis parcours complet. */
const fs=require("fs"),path=require("path"),{open}=require("./harness");
let failed=0,passed=0;const ok=(c,m)=>{if(c){passed++;console.log("  ✓ "+m)}else{failed++;console.log("  ✗ "+m)}};
async function t(n,fn){console.log(n);try{await fn()}catch(e){failed++;console.log("  ✗ exception : "+e.message)}}
const R=fs.readFileSync(path.join(__dirname,"../src/atlas.txt"),"utf8").split("\n").filter(l=>l&&l[0]!=="#").map(l=>l.split("|"));
const chip=(A,k,c)=>A.$(`.xchips [data-k="${k}"][data-c="${c}"]`),cnt=A=>+(/^(\d+) idée/.exec(A.text(A.$(".xres .note")))||[0,0])[1];
(async()=>{
await t("Catalogue",async()=>{
 const bad=R.filter(r=>r.length!==13||!r[0]||!r[1]||!/^(ile|cote|montagne|ville|desert|volcan|campagne|lac|nord|foret|savane)$/.test(r[2])||!/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(r[3])||Math.abs(r[3].split(",")[0])>90||Math.abs(r[3].split(",")[1])>180||!/^([A-Z]{3})?$/.test(r[4])||!/^[WS23MG](,[WS23MG])*$/.test(r[5])||!/^[trvpbfu](,[trvpbfu])*$/.test(r[6])||!/^[RVCUKMHNG](,[RVCUKMHNG])*$/.test(r[7])||!/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(r[8])||!/^[1-4]$/.test(r[9])||!/^\d+$/.test(r[10])||r[11].length>150);
 ok(!bad.length,`${R.length} idées bien formées `+bad.map(r=>r[0]).join(", "));ok(new Set(R.map(r=>r[0])).size===R.length,"aucun doublon");
 ok([..."WS23MG"].every(d=>[..."trvpbfu"].every(m=>R.some(r=>r[5].includes(d)&&r[6].split(",").includes(m)))),"chaque durée existe dans chaque mode");
 ok([..."WS23MG"].every(d=>[..."RVCUKMHNG"].every(g=>R.some(r=>r[5].includes(d)&&r[7].includes(g)))),"chaque durée existe pour chaque but");
 ok(R.every(r=>!(+r[10])||r[4]),"un aéroport pour chaque idée en avion");
});
await t("Ranger par type",async()=>{
 const A=open({hash:"explorer"});await A.sleep(300);ok(A.$$(".xs").length===11&&A.$$(".xc").length>60,"des rayons par type de voyage");
 chip(A,"dur","S").click();const n=cnt(A);chip(A,"mode","r").click();const n2=cnt(A);chip(A,"goals","M").click();const n3=cnt(A);
 const law=/Maroc|Tunisie|Égypte|Kenya|Tanzanie|Sénégal|Oman|Malaisie|Sri Lanka|Ouzbékistan/,want=R.filter(r=>r[5].includes("S")&&r[6].includes("r")&&r[7].includes("M")&&!law.test(r[1])).length;
 ok(n>n2&&n2>n3&&n3===want,`durée × mode × but : ${n} → ${n2} → ${n3}`);ok(/Une semaine en roadtrip, pour être au bord de la mer/.test(A.text()),"la recherche se lit comme une phrase");
 const c=chip(A,"goals","N"),k=+c.querySelector("small").textContent;c.click();ok(cnt(A)===k,"le nombre annoncé sur un filtre est le bon");
 ok(!A.$$(".xc small").some(e=>law.test(e.textContent)),"les pays où l'homosexualité est interdite sont masqués");A.$("#xclr").click();chip(A,"dur","2").click();const h=cnt(A);A.$('[data-xk="safe"]').checked=false;A.$('[data-xk="safe"]').dispatchEvent(new A.w.Event("change"));ok(cnt(A)>h,"et reviennent si on le demande");
 const B=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"G",mode:"v",goals:["U","H"]})}});await B.sleep(300);ok(!!B.$(".empty [data-drop]"),"sans résultat, il propose quel filtre retirer");B.$(".empty [data-drop]").click();ok(B.$$(".xc").length>0,"et l'élargissement fonctionne");
});
await t("Envies",async()=>{
 const A=open({hash:"explorer"});await A.sleep(300);const id=A.$(".xc").dataset.x;A.$(".xc .xh").click();await A.sleep(60);ok(A.store.has("wish/"+id),"un cœur garde l'idée");ok(A.$(`.xc[data-x="${id}"] .xh`).getAttribute("aria-pressed")==="true","le cœur reste allumé");
 A.$("#xfav").click();ok(cnt(A)===1,"Nos envies ne montre qu'elle");A.$(".xc .xh").click();await A.sleep(60);ok(!A.store.has("wish/"+id),"un second appui la retire");
});
await t("D'une idée à un voyage",async()=>{
 const A=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"S"})}});await A.sleep(300);A.$(".xc [data-xo]").click();ok(A.$$("#dlg .xst li").length>0&&/Conseils officiels/.test(A.$("#dlg").textContent),"fiche : itinéraire, saison, conseils officiels");
 const name=A.$("#dlg h2").textContent;A.$("#dlg #xadd").click();await A.sleep(80);const d=[...A.store].find(([k,v])=>/^trips\/demo\/dests\/x-/.test(k)&&v.name===name);ok(!!d&&!Object.keys(d[1].fl).length,"ajoutée au voyage en cours, sans prix inventé");
 A.$("#dlg [data-close]").click();A.$$(".xc [data-xo]")[1].click();A.$("#dlg #xnew").click();await A.sleep(20);ok(A.$("#dlg [name=name]").value.length>2,"nouveau voyage prérempli");const s=A.$("#dlg [name=start]").value,e=A.$("#dlg [name=end]").value;ok((new Date(e)-new Date(s))/864e5===7&&new Date(s).getDay()===6,"une semaine, départ un samedi");
 for(let i=0;i<3;i++){A.submit("#dlg #nw");await A.sleep(40)}await A.sleep(80);const nv=[...A.store].filter(([k])=>/^trips\/[^/]+$/.test(k)).length;ok(nv===3&&[...A.store.keys()].filter(k=>/\/dests\/x-/.test(k)).length===2,"le voyage est créé avec son idée dedans");ok(!A.errors.length,"aucune erreur "+A.errors.join());
});
await t("Idées trouvées par Claude",async()=>{
 const I=[{name:"Vallée Inventée",country:"Portugal",kind:"campagne",lat:40,lng:-8,iata:"OPO",dur:["S"],modes:["p"],goals:["R"],mon:[4,5],lvl:2,h:2,line:"Un essai.",steps:"A 3 · B 4"},{name:"Oasis Interdite",country:"Oman",kind:"desert",lat:23,lng:57,dur:["S"],modes:["p"],goals:["R"],mon:[1],lvl:2,h:7,line:"x",steps:""},{name:"<img src=x onerror=alert(1)>",country:"Italie",kind:"?",dur:["S"],modes:["p"],goals:["R"],mon:["z"],lvl:99,h:-4,line:"<b>x</b>",steps:""},{name:"Sans type",country:"Italie",dur:["?"],modes:[],goals:[]}];
 const A=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"S",mode:"p",goals:["R"]})},ideas:I});await A.sleep(300);const n=cnt(A);A.$("#xai").click();await A.sleep(120);
 ok(A.store.has("atlas/vallee-inventee")&&cnt(A)===n+2,"elles rejoignent le catalogue");ok(![...A.store.keys()].some(k=>/oasis|sans-type/.test(k)),"celles qui ne conviennent pas sont écartées");ok(!A.$("#main img[src=x]"),"leur texte n'est jamais lu comme du code");
 A.$('.xc[data-x="vallee-inventee"] [data-xo]').click();A.$("#dlg #xrm").click();await A.sleep(60);ok(!A.store.has("atlas/vallee-inventee"),"on peut en retirer une");
});
await t("Sans aucun voyage",async()=>{
 const A=open({hash:"explorer",prep:s=>s.clear()});await A.sleep(300);ok(A.$$(".xs").length===11&&/Explorer/.test(A.$("#tabs").textContent),"on peut explorer avant de créer un voyage");await A.go("voyages");ok(!!A.$(".xban"),"l'accueil y mène");
});
console.log(`\n${passed} réussis, ${failed} en échec`);process.exit(failed?1:0);
})();
