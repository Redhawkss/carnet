/* Ouvre dist/index.html dans jsdom avec de faux services claude.ai (base, utilisateur, Claude, fichiers, téléchargements). */
const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path");
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
/* comme la vraie base : update() fusionne les objets imbriqués et exige que le document existe */
const merge=(a,b)=>{const r={...a};for(const k in b)r[k]=isObj(r[k])&&isObj(b[k])?merge(r[k],b[k]):b[k];return r};
/* refuse(chemin) : true pour refuser une écriture ; late : { collection : délai en ms avant la première réponse } ; prep(store) : ajuster les données */
function open({hash="voyage",storage={},hot=null,pdf=false,ideas=null,late={},prep=null,trip:T={}}={}){let refuse=null;
 const html=fs.readFileSync(path.join(process.env.CARNET_DIST||path.join(__dirname,"..","dist"),"index.html"),"utf8");
 const F=JSON.parse(fs.readFileSync(path.join(__dirname,"fixtures","data.json"),"utf8"));
 const store=new Map(),L=[];
 const trip={...F.trip,chosen:"duo",chosenName:"Port-Vert ↔ Sainte-Claire",status:"choisi",plan:{combo:"k3",origin:"y",cd:"",mode:"auto"},settings:{...F.trip.settings,cd:5,tent:3},...T};
 store.set("trips/demo",trip);store.set("trips/autre",{...trip,id:"autre",name:"Autre",chosen:"",settings:{tent:0}});
 F.dests.forEach((d,i)=>store.set("trips/demo/dests/"+d.id,{...d,votes:i<6?{u1:1,u2:i%2?1:-1}:{}}));
 F.days.forEach(d=>store.set("trips/demo/days/"+d.id,d));
 store.set("trips/demo/px/p1",{id:"p1",at:"2028-05-01",dest:"duo",combo:"k3",origin:"y",mode:"ow",fl:104,car:63});
 store.set("trips/demo/px/p2",{id:"p2",at:"2028-05-08",dest:"duo",combo:"k3",origin:"y",mode:"ow",fl:98,car:66});
 store.set("trips/demo/items/i1",{id:"i1",cat:"Santé",text:"Crème",done:false,who:"",created:1});
 store.set("trips/demo/exp/e1",{id:"e1",label:"Vols",amount:208,cat:"vols",date:"2028-05-01",payer:"u1",created:1});
 if(prep)prep(store);
 const snap=c=>({docs:[...store.entries()].filter(([k])=>k.startsWith(c+"/")&&k.split("/").length===c.split("/").length+1).map(([k,v])=>({id:k.split("/").pop(),data:()=>JSON.parse(JSON.stringify(v))}))});
 const notify=()=>setTimeout(()=>L.forEach(l=>l.cb(snap(l.col))),5);
 const no=p=>{if(refuse&&refuse(p)){const e=new Error("refus simulé");e.code="invalid_argument";throw e}};
 const db={collection:col=>({async get(){return snap(col)},onSnapshot(cb){const l={col,cb};const ms=late[col.split("/").pop()]||5;setTimeout(()=>{L.push(l);cb(snap(col))},ms);return()=>L.splice(L.indexOf(l),1)}}),
  doc:p=>({async set(v){no(p);store.set(p,v);notify()},async update(v){no(p);if(!store.has(p)){const e=new Error("absent");e.code="invalid_argument";throw e}store.set(p,merge(store.get(p),v));notify()},async delete(){no(p);store.delete(p);notify()}})};
 const user={id:async()=>"u1",profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i==="u1"?"Alex":"Sam"}]))};
 const sample=async()=>({text:"{}"});sample.json=async p=>ideas&&/idées de voyages/.test(p)?{ideas}:/Ambiance recherchée/.test(p)?{ideas:[{name:"Îlot",country:"Archipel",kind:"ile",why:"Petite île calme",budget:900},{name:"Anse Noire",country:"Littoral",kind:"cote",why:"Baie et montagnes",budget:950}]}:{};
 const saved=[],deleted=[],uploaded=[],assets={upload:async b=>{const id="as"+Math.random().toString(36).slice(2,7);uploaded.push(id);return{id}},delete:async id=>{deleted.push(id)}},downloads={save:async o=>{saved.push(o);return{status:"saved"}}};
 const errors=[];
 const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://carnet.test/#"+hash,pretendToBeVisual:true,beforeParse(w){
  w.claude={use:async n=>({db,user,sample,assets,downloads})[n]||null,hot};
  w.fetch=async u=>String(u).startsWith("/_blob/")?{ok:true,blob:async()=>new w.Blob(["%PDF-1.4 test"],{type:"application/pdf"})}:{ok:false};
  if(pdf)w.addEventListener("DOMContentLoaded",()=>{});
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event("close"))};
  w.scrollTo=()=>{};if(!w.CSS)w.CSS={};if(!w.CSS.escape)w.CSS.escape=x=>String(x).replace(/[^\w-]/g,"\\$&");w.HTMLElement.prototype.setPointerCapture=()=>{};w.TextEncoder=require("util").TextEncoder;w.TextDecoder=require("util").TextDecoder;w.addEventListener("error",e=>errors.push(e.message));w.localStorage.setItem("carnet.tid","demo");for(const k in storage)w.localStorage.setItem(k,storage[k])}});
 const w=dom.window;if(pdf){const src=fs.readFileSync(path.join(__dirname,"..","dist","jspdf.umd.min.js"),"utf8");const el=w.document.createElement("script");el.textContent=src;w.document.head.append(el)}
 const $=s=>w.document.querySelector(s),$$=s=>[...w.document.querySelectorAll(s)];
 return{w,refuse:f=>{refuse=f},key:(el,k)=>el.dispatchEvent(new w.KeyboardEvent("keydown",{key:k,bubbles:true})),$,$$,store,saved,deleted,uploaded,errors,set:(p,v)=>{store.set(p,v);notify()},sleep:ms=>new Promise(r=>setTimeout(r,ms)),text:e=>(e||$("#main"))?.textContent.replace(/\s+/g," ")||"",
  submit:sel=>$(sel).dispatchEvent(new w.Event("submit",{cancelable:true})),go:async h=>{w.location.hash=h;await new Promise(r=>setTimeout(r,80))}};
}
module.exports={open};
