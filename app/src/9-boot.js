/* ---------- boot ---------- */
async function boot(){
 const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
 const timer=setTimeout(()=>{if(!S.ready){$("#main").innerHTML=`<div class="empty"><h2>Le carnet tarde à répondre</h2><p>Vos voyages n'ont pas encore pu être chargés. Vérifiez votre connexion : ils s'afficheront dès qu'ils arrivent.</p></div>`}},10000);
 [db,user,sample,assets,downloads]=await Promise.all([use("db"),use("user"),use("sample"),use("assets"),use("downloads")]);
 if(user){try{me=await user.id()}catch(e){me=null}}
 if(!db){clearTimeout(timer);S.ready=true;render();return}
 for(const k of["wish","atlas"])db.collection(k).onSnapshot(s=>{S[k]=rows(s);if(!s.metadata?.fromCache){S.got[k]=1;const L=waits.filter(w=>w.k===k);waits=waits.filter(w=>w.k!==k);L.forEach(w=>w.run())}if(/^(explorer|voyages|rever)$/.test(view()))render()},e=>console.error(e));
 db.collection("trips").onSnapshot(snap=>{
  clearTimeout(timer);S.trips=rows(snap).map(normTrip);S.ready=true;if(!snap.metadata?.fromCache)S.got.trips=1;
  if(!trip()&&S.trips.length){S.tid=[...S.trips].sort((a,b)=>(b.created||0)-(a.created||0))[0].id}
  if(!trip())S.tid=null;
  if(S.tid!==watched){watched=S.tid;watchTrip()}
  joinTrip();
  render();
 },err=>{clearTimeout(timer);S.ready=true;console.error(err);$("#main").innerHTML=`<div class="empty"><h2>Lecture impossible</h2><p>${esc(err?.message||"Vos voyages n'ont pas pu être lus.")}</p></div>`});
}
/* a new version of the carnet reloads the page: keep the open form and what was typed */
const HOT=window.claude?.hot;try{HOT?.snapshot?.(hotState)}catch(e){}
if(HOT?.ready)HOT.ready(d=>{HOTD=d&&d.ctx?d:null;boot()});else boot();
}
</script>
</body>
</html>
