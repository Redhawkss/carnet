/* L'espace Explorer : qualité du catalogue, puis parcours complet. */
const fs=require("fs"),path=require("path"),{open}=require("./harness");
let failed=0,passed=0;const ok=(c,m)=>{if(c){passed++;console.log("  ✓ "+m)}else{failed++;console.log("  ✗ "+m)}};
async function t(n,fn){console.log(n);try{await fn()}catch(e){failed++;console.log("  ✗ exception : "+e.message)}}
const R=fs.readFileSync(path.join(__dirname,"../src/atlas.txt"),"utf8").split("\n").filter(l=>l&&l[0]!=="#").map(l=>l.split("|"));
/* un mot de la phrase ouvre sa feuille de choix */
const sheet=(A,k)=>A.$(`[data-tk="${k}"]`).click(),chip=(A,k,c)=>{if(!A.$(`#dlg[open] [data-k="${k}"]`))sheet(A,k);return A.$(`#dlg .xchips [data-k="${k}"][data-c="${c}"]`)},cnt=A=>+(/^(\d+) idée/.exec(A.text(A.$(".xres .note")))||[0,0])[1];
(async()=>{
await t("Catalogue",async()=>{
 const bad=R.filter(r=>r.length!==16||!r[0]||!r[1]||!/^(ile|cote|montagne|ville|desert|volcan|campagne|lac|nord|foret|savane)$/.test(r[2])||!/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(r[3])||Math.abs(r[3].split(",")[0])>90||Math.abs(r[3].split(",")[1])>180||!/^([A-Z]{3})?$/.test(r[4])||!/^[WS23MG](,[WS23MG])*$/.test(r[5])||!/^[trvpbfu](,[trvpbfu])*$/.test(r[6])||!/^[RVCUKMHNG](,[RVCUKMHNG])*$/.test(r[7])||!/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(r[8])||!(+r[9]>=.3&&+r[9]<=4)||!(+r[13]>=20&&+r[13]<=4000)||!/^\d+$/.test(r[14])||!/^[scaf](,[scaf])*$/.test(r[15])||!/^\d+$/.test(r[10])||r[11].length>150);
 ok(!bad.length,`${R.length} idées bien formées `+bad.map(r=>r[0]).join(", "));ok(new Set(R.map(r=>r[0])).size===R.length,"aucun doublon");
 ok([..."WS23MG"].every(d=>[..."trvpbfu"].every(m=>R.some(r=>r[5].includes(d)&&r[6].split(",").includes(m)))),"chaque durée existe dans chaque mode");
 ok([..."WS23MG"].every(d=>[..."RVCUKMHNG"].every(g=>R.some(r=>r[5].includes(d)&&r[7].includes(g)))),"chaque durée existe pour chaque but");
 const P=new Set(fs.readFileSync(path.join(__dirname,"../src/pays.txt"),"utf8").split("\n").filter(l=>l&&l[0]!=="#").map(l=>l.split("|")[0]));ok(R.every(r=>P.has(r[1])),"un coût de la vie pour chaque pays "+R.filter(r=>!P.has(r[1])).map(r=>r[1]).join());
 const NN={W:[2,4],S:[5,8],2:[9,15],3:[16,23],M:[24,33],G:[46,70]};const it=R.filter(r=>{const n=(r[12].match(/ (\d+)(?= ·|$)/g)||[]).reduce((s,x)=>s+ +x,0);return n&&!r[5].split(",").some(d=>n>=NN[d][0]&&n<=NN[d][1])});ok(!it.length,"les nuits des itinéraires collent à une durée annoncée "+it.map(r=>r[0]).join());
 ok(R.every(r=>!(+r[10])||r[4]),"un aéroport pour chaque idée en avion");
});
await t("Ranger par type",async()=>{
 const A=open({hash:"explorer"});await A.sleep(300);ok(A.$$(".xs").length===11&&A.$$(".xc").length>60,"des rayons par type de voyage");
 chip(A,"dur","S").click();const n=cnt(A);chip(A,"mode","r").click();const n2=cnt(A);chip(A,"goals","M").click();const n3=cnt(A);
 const law=/Maroc|Tunisie|Égypte|Kenya|Tanzanie|Sénégal|Oman|Malaisie|Sri Lanka|Ouzbékistan/,want=R.filter(r=>r[5].includes("S")&&r[6].includes("r")&&r[7].includes("M")&&!law.test(r[1])).length;
 ok(n>n2&&n2>n3&&n3===want,`durée × mode × but : ${n} → ${n2} → ${n3}`);ok(/Une semaine en roadtrip, pour être au bord de la mer/.test(A.text()),"la recherche se lit comme une phrase");
 const c=chip(A,"goals","N"),k=+c.querySelector("small").textContent;c.click();ok(cnt(A)===k,"le nombre annoncé sur un filtre est le bon");
 ok(!A.$$(".xc small").some(e=>law.test(e.textContent)),"les pays où l'homosexualité est interdite sont masqués");A.$("#xclr").click();chip(A,"dur","2").click();const h=cnt(A);sheet(A,"more");A.$('[data-xk="safe"]').checked=false;A.$('[data-xk="safe"]').dispatchEvent(new A.w.Event("change"));ok(cnt(A)>h,"et reviennent si on le demande");
 const B=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"G",mode:"v",goals:["U","H"]})}});await B.sleep(300);ok(!!B.$(".empty [data-drop]"),"sans résultat, il propose quel filtre retirer");B.$(".empty [data-drop]").click();ok(B.$$(".xc").length>0,"et l'élargissement fonctionne");
});
await t("Envies",async()=>{
 const A=open({hash:"explorer"});await A.sleep(300);const id=A.$(".xc").dataset.x;A.$(".xc .xh").click();await A.sleep(60);ok(A.store.has("wish/"+id),"un cœur garde l'idée");ok(A.$(`.xc[data-x="${id}"] .xh`).getAttribute("aria-pressed")==="true","le cœur reste allumé");
 A.$("#xfav").click();ok(cnt(A)===1,"Nos envies ne montre qu'elle");A.$(".xc .xh").click();await A.sleep(60);ok(!A.store.has("wish/"+id),"un second appui la retire");
});
await t("D'une idée à un voyage",async()=>{
 const A=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"S"})}});await A.sleep(300);A.$(".xc [data-xo]").click();ok(A.$$("#dlg .xst li").length>0&&/Conseils officiels/.test(A.$("#dlg").textContent),"fiche : itinéraire, saison, conseils officiels");
 const name=A.$("#dlg h2").textContent;A.$("#dlg #xadd").click();await A.sleep(80);const d=[...A.store].find(([k,v])=>/^trips\/demo\/dests\/x-/.test(k)&&v.name===name);ok(!!d&&Object.values(d[1].fl).every(o=>Object.values(o).every(f=>f[0]>0))&&d[1].est.fl&&d[1].est.lod,"ajoutée au voyage en cours, avec des prix marqués comme estimés");
 ok(new RegExp("≈ [\\d\\s\u202f]+€\\s*estimation").test(A.text([...A.$$(".dc5")].find(c=>c.dataset.d===d[1].id))),"et sa carte dit que c'est une estimation");await A.go("explorer");A.$$(".xc [data-xo]")[1].click();A.$("#dlg #xnew").click();await A.sleep(20);ok(A.$("#dlg [name=name]").value.length>2,"nouveau voyage prérempli");const s=A.$("#dlg [name=start]").value,e=A.$("#dlg [name=end]").value;ok((new Date(e)-new Date(s))/864e5===7&&new Date(s).getDay()===6,"une semaine, départ un samedi");
 for(let i=0;i<3;i++){A.submit("#dlg #nw");await A.sleep(40)}await A.sleep(80);const nv=[...A.store].filter(([k])=>/^trips\/[^/]+$/.test(k)).length;ok(nv===3&&[...A.store.keys()].filter(k=>/\/dests\/x-/.test(k)).length===2,"le voyage est créé avec son idée dedans");ok(!A.errors.length,"aucune erreur "+A.errors.join());
});
await t("Idées trouvées par Claude",async()=>{
 const I=[{name:"Vallée Inventée",country:"Portugal",kind:"campagne",lat:40,lng:-8,iata:"OPO",dur:["S"],modes:["p"],goals:["R"],mon:[4,5],mu:1,tr:150,ex:0,who:["s","c"],h:2,line:"Un essai.",steps:"A 3 · B 4"},{name:"Oasis Interdite",country:"Oman",kind:"desert",lat:23,lng:57,dur:["S"],modes:["p"],goals:["R"],mon:[1],mu:1,h:7,line:"x",steps:""},{name:"<img src=x onerror=alert(1)>",country:"Italie",kind:"?",dur:["S"],modes:["p"],goals:["R"],mon:["z"],mu:99,tr:-5,who:"<b>",h:-4,line:"<b>x</b>",steps:""},{name:"Sans type",country:"Italie",dur:["?"],modes:[],goals:[]}];
 const A=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"S",mode:"p",goals:["R"]})},ideas:I});await A.sleep(300);const n=cnt(A);A.$("#xai").click();await A.sleep(120);
 ok(A.store.has("atlas/vallee-inventee")&&cnt(A)===n+2,"elles rejoignent le catalogue");ok(![...A.store.keys()].some(k=>/oasis|sans-type/.test(k)),"celles qui ne conviennent pas sont écartées");ok(!A.$("#main img[src=x]"),"leur texte n'est jamais lu comme du code");
 A.$('.xc[data-x="vallee-inventee"] [data-xo]').click();A.$("#dlg #xrm").click();await A.sleep(60);ok(!A.store.has("atlas/vallee-inventee"),"on peut en retirer une");
});
await t("Budget et voyageurs",async()=>{
 const get=async(party,x={})=>{const A=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"S",safe:false,party,...x})}});await A.sleep(200);while(A.$("#xmo"))A.$("#xmo").click();const o={};for(const c of A.$$(".xgrid .xc"))o[c.querySelector("b").textContent]=+c.querySelector(".xp6 b").textContent.replace(/\D/g,"");return{A,o}};
 const S=await get({t:"solo"}),C=await get({t:"couple"}),F=await get({t:"famille",a:2,k:2}),G=await get({t:"amis",c:1,s:2}),D=await get({t:"amis",c:2,s:0});
 ok(Object.values(C.o).length>100&&Object.values(C.o).every(v=>v>200&&v<6000),"un budget sur chaque carte");
 const sh=(a,b,f)=>Object.keys(a.o).filter(k=>b.o[k]).every(k=>f(a.o[k],b.o[k]));
 ok(sh(S,C,(a,b)=>a<b&&a*2>b),"solo : moins cher qu'à deux, mais plus cher par personne");ok(sh(C,F,(a,b)=>a<b),"une famille de quatre coûte plus qu'un couple");ok(sh(D,G,(a,b)=>a<=b),"deux célibataires de plus coûtent au moins autant qu'un second couple");
 const L=await get({t:"couple"},{std:"1"}),H=await get({t:"couple"},{std:"3"});ok(sh(L,C,(a,b)=>a<b)&&sh(C,H,(a,b)=>a<b),"petit budget < équilibré < confort");
 const Ja=await get({t:"couple"},{month:7}),Jv=await get({t:"couple"},{month:11}),k=Object.keys(Ja.o).filter(n=>/^(Sicile en train|Crète de l'Ouest|Barcelone|Andalousie en train|Pouilles)$/.test(n)||C.o[n]);ok(k.some(n=>Ja.o[n]>C.o[n])&&Object.keys(Jv.o).some(n=>Jv.o[n]<C.o[n]),"plus cher en juillet, moins cher en novembre");
 const M=await get({t:"couple"},{max:800});ok(Object.keys(M.o).length>0&&Object.values(M.o).every(v=>v<=1610),"budget maximum par personne respecté");
 ok(Object.keys(F.o).every(k=>R.find(r=>r[0]===k)[15].includes("f")),"en famille, seules les idées adaptées");
 const A=F.A;A.$(".xc [data-xo]").click();const rows=A.$$("#dlg .xcost tr td:last-child").map(e=>+e.textContent.replace(/\D/g,""));ok(rows.length===5&&/2 adultes et 2 enfants/.test(A.$("#dlg").textContent)&&/par personne/.test(A.$("#dlg").textContent),"la fiche détaille cinq postes et rappelle qui part");
 A.$("#dlg #xnew").click();await A.sleep(30);for(let i=0;i<3;i++){A.submit("#dlg #nw");await A.sleep(40)}await A.sleep(80);const T=[...A.store].filter(([k,v])=>/^trips\/[^/]+$/.test(k)&&v.party&&v.party.t==="famille")[0];ok(T&&T[1].party.a===2&&T[1].party.k===2&&T[1].travellers===4,"le voyage créé garde la famille");ok(!A.errors.length,"aucune erreur "+A.errors.join());
});
await t("La phrase et les paysages",async()=>{
 const A=open({hash:"explorer"});await A.sleep(300);const say=()=>A.text(A.$(".say"));ok(/^Partir en couple le temps qu'on veut, peu importe comment, pour le plaisir\.$/.test(say().replace(/ ([,.])/g,"$1")),"phrase de départ : "+say());
 chip(A,"dur","S").click();chip(A,"mode","r").click();chip(A,"goals","M").click();ok(A.$("#dlg").open===true,"plusieurs envies : la feuille reste ouverte");ok(/^Voir (les \d+ idées|l'idée)$/.test(A.$("#xgo").textContent),"et annonce le nombre d'idées");A.$("#xgo").click();ok(A.$("#dlg").open===false&&/une semaine.*roadtrip.*bord de la mer/.test(say()),"la phrase suit les choix");
 const V=path.join(__dirname,"../vendor/paysages"),src=A.$$(".xc .pl,.cover .pl").map(e=>e.getAttribute("src"));ok(src.length>10&&src.every(u=>/^paysages\/[a-z0-9-]+\.webp$/.test(u)&&fs.existsSync(path.join(V,u.slice(9)))),"chaque paysage affiché existe");
 const used=new Set((fs.readFileSync(path.join(__dirname,"../src/0-core.js"),"utf8").match(/const PLK=\{[\s\S]*?\}\};/)[0].match(/"[a-z0-9 -]+"/g)).join(" ").replace(/"/g,"").split(" ")),miss=[...used].filter(n=>!fs.existsSync(path.join(V,n+".webp")));ok(!miss.length,"toute la collection est là "+miss.join());ok(!A.errors.length,"aucune erreur "+A.errors.join());
});
await t("Prix revus en décembre 2026",async()=>{
 const P=fs.readFileSync(path.join(__dirname,"../src/pays.txt"),"utf8").split("\n").filter(l=>l&&l[0]!=="#").map(l=>l.split("|"));
 ok(P.every(p=>p.length===4&&+p[1]>=40&&+p[1]<=260&&+p[2]>=20&&+p[2]<=120&&/^[01]$/.test(p[3])),"chaque pays dit si son coût a été recoupé");
 const m=a=>a.reduce((s,x)=>s+x,0)/a.length,co=m(R.filter(r=>+r[10]>0&&+r[10]<=5).map(r=>+r[13])),lo=m(R.filter(r=>+r[10]>5).map(r=>+r[13]));ok(co>=220&&lo>=850,`vols en moyenne : ${Math.round(co)} € et ${Math.round(lo)} €`);
 const A=open({hash:"explorer",storage:{"carnet.ex":JSON.stringify({dur:"S",safe:false})}});await A.sleep(300);while(A.$("#xmo"))A.$("#xmo").click();const J=[...A.$$(".xc")].find(c=>c.querySelector("small").textContent==="Jordanie");J.querySelector("[data-xo]").click();ok(/Région sous tension/.test(A.$("#dlg").textContent),"une région sous tension est signalée");A.$("#dlg [data-close]").click();[...A.$$(".xc")].find(c=>/Bosnie/.test(c.querySelector("small").textContent)).querySelector("[data-xo]").click();ok(/non recoupé/.test(A.$("#dlg").textContent),"un coût de la vie non recoupé aussi");
});
await t("Carburant d'un voyage",async()=>{
 const tot=A=>+(/([\d\s\u202f]+)€/.exec(A.text(A.$(".kpis .kpi b")))[1].replace(/\D/g,"")),a=open({hash:"preparer"});await a.sleep(300);const F={...a.store.get("trips/demo").settings,fuelIn:true,fuel:30},b=open({hash:"preparer",trip:{settings:F}});await b.sleep(300);
 ok(/sans le carburant/.test(a.text()),"hors total par défaut, mais affiché");const d=tot(b)-tot(a);ok(d>0&&d%30===0&&/voiture et carburant/.test(b.text()),"compté si on le demande : + "+d+" €");
});
await t("Sans aucun voyage",async()=>{
 const A=open({hash:"explorer",prep:s=>s.clear()});await A.sleep(300);ok(A.$$(".xs").length===11&&/Explorer/.test(A.$("#tabs").textContent),"on peut explorer avant de créer un voyage");await A.go("voyages");ok(!!A.$(".xban"),"l'accueil y mène");
});
console.log(`\n${passed} réussis, ${failed} en échec`);process.exit(failed?1:0);
})();
