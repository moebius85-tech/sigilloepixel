{
"use strict";
/* ───────── utilità ───────── */
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Math.random().toString(36).slice(2,10), clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), num=(v,d=0)=>Number.isFinite(+v)?+v:d;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, NS='http://www.w3.org/2000/svg';
const el=(n,a={},p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p?.append(e);return e};
const st=o=>JSON.stringify(o,(k,v)=>v&&typeof v=='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(q=>[q,v[q]])):v);
const cmp=(a,b)=>String(a).localeCompare(String(b),'it',{sensitivity:'base',numeric:true}), pl=(n,a,b)=>n+' '+(n==1?a:b);
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ───────── dati ───────── */
const OLD=['#2f6fd6','#b36200','#2e8b57','#8a4fbf','#c2457f','#0f8a94','#6b7a1f','#7a5a44'],COL=['#322f73','#8a6a2a','#a85a66','#3c7150','#6d4c86','#2c6a78','#6f6a2c','#6b4f3f'];
const SH={tondo:['Tondo',180,180,10],quadro:['Quadrato',140,140,8],rett:['Rettangolo',240,90,10],imperiale:['Imperiale',600,110,22],ovale:['Ovale',260,140,10],mezzaluna:['Mezzaluna',220,110,5],ferro:['Ferro di cavallo',420,300,16],serpe:['Serpentina',760,80,18],sposi:['Tavolo sposi',220,80,2]};
const IT={palco:['Palco',500,180],pista:['Pista da ballo',520,520],dj:['DJ',180,90],buffet:['Buffet',420,90],bar:['Bar',300,90],torta:['Torta',110,110],confetti:['Confettata',220,80],foto:['Angolo foto',240,150],ingresso:['Ingresso',180,60],colonna:['Colonna',60,60],pianta:['Pianta',90,90]};
const ROUND={torta:1,colonna:1,pianta:1};
const ROOMS={rett:['Rettangolo',[[0,0],[1,0],[1,1],[0,1]]],elle:['A L',[[0,0],[.58,0],[.58,.45],[1,.45],[1,1],[0,1]]],ti:['A T',[[0,0],[1,0],[1,.45],[.75,.45],[.75,1],[.25,1],[.25,.45],[0,.45]]],otto:['Ottagono',[[.28,0],[.72,0],[1,.28],[1,.72],[.72,1],[.28,1],[0,.72],[0,.28]]],ventaglio:['Ventaglio',[[.22,0],[.78,0],[1,1],[0,1]]],ovale:['Ovale',Array.from({length:20},(_,i)=>[.5+.5*Math.sin(i*Math.PI/10),.5-.5*Math.cos(i*Math.PI/10)])]};
const mkRoom=(p,w,h)=>({preset:p,pts:ROOMS[p][1].map(([x,y])=>[Math.round(x*w),Math.round(y*h)])});
const fresh=()=>({event:{main:{name:'Il nostro matrimonio',date:'',room:mkRoom('rett',1600,1800),groups:[['g1','Famiglia sposa'],['g2','Famiglia sposo'],['g3','Amici'],['g4','Colleghi']].map(([id,name],i)=>({id,name,color:COL[i]}))}},guests:{},tables:{},items:{},versions:{}});
const KINDS=['event','guests','tables','items','versions'];
let S=fresh(), demo=false, ready=false;
const E=()=>S.event.main, G=()=>Object.entries(S.guests).map(([id,g])=>({id,...g})), full=g=>[g.s,g.n].filter(Boolean).join(' '), ini=g=>((g.n||'')[0]||'')+((g.s||'')[0]||'');
const grp=id=>E().groups.find(g=>g.id==id), okC=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#6f675b', baseCol=id=>{let c=grp(id)?.color;if(OLD.includes(c))c=COL[OLD.indexOf(c)];return okC(c)};
// ogni famiglia prende una sfumatura del colore del suo gruppo, leggibile con le iniziali bianche
const STAFF='#1e1c18',isStaff=g=>g.kind=='staff',isKid=g=>g.kind=='bambino'||g.kind=='seggiolone',setOf=g=>isStaff(g)?'staff':grp(g.grp)?g.grp:'',famName=f=>(f||'').replace(/^Famiglia /,'')||'Senza famiglia',needs=g=>g.rsvp!='no'&&(!isStaff(g)||seated(g));
const VAR=[[0,0],[40,.43],[-40,.38],[16,.53],[-18,.54],[42,.23],[-42,.22],[0,.6]]; // tinta, luminositàlet FC={};
const hsl=(h,q,l)=>{const a=q*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]},lum=c=>c.reduce((t,v,i)=>t+[.2126,.7152,.0722][i]*(v<=.03928?v/12.92:((v+.055)/1.055)**2.4),0);
function shade(hex,v){const[R,Gr,B]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),M=Math.max(R,Gr,B),m=Math.min(R,Gr,B),d=M-m;let h=d?M==R?((Gr-B)/d+6)%6:M==Gr?(B-R)/d+2:(R-Gr)/d+4:0,l=(M+m)/2,q=d?d/(1-Math.abs(2*l-1)):0;
  h=(h*60+v[0]+360)%360;q=d?clamp(Math.max(q,.42),0,.72):0;l=v[1]||l;let c=hsl(h,q,l);while(1.05/(lum(c)+.05)<4.6&&l>.12)c=hsl(h,q,l-=.01);return'#'+c.map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function palette(){FC={};const F={};for(const g of G())if(!isStaff(g))(F[setOf(g)]??=new Set()).add(g.fam||'');for(const id in F){const used=new Set(),b=baseCol(id),L=[...F[id]].sort(cmp),N=L.length<=5?5:8;for(const f of L){let k=[...f].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%N;if(L.length==1)k=0;for(let i=0;i<N&&used.has(k)&&used.size<N;i++)k=(k+1)%N;used.add(k);FC[id+'|'+f]=shade(b,VAR[k])}}}
const gcol=g=>isStaff(g)?STAFF:FC[setOf(g)+'|'+(g.fam||'')]||baseCol(g.grp);
const at=t=>G().filter(g=>g.t==t&&S.tables[t]).sort((a,b)=>a.k-b.k), seated=g=>!!(g.t&&S.tables[g.t]), chaired=g=>seated(g)&&g.k<S.tables[g.t].n;
// chi supera i posti resta “senza sedia” (k ≥ posti); appena se ne libera una, si siede
function settle(){for(const id in S.tables){const n=S.tables[id].n,u=new Set(),w=[];for(const g of at(id)){if(g.k<n&&g.k>=0&&!u.has(g.k))u.add(g.k);else w.push(g.id)}let f=0,x=n;for(const i of w){while(u.has(f))f++;if(f<n){S.guests[i].k=f;u.add(f)}else S.guests[i].k=x++}}}

function makeDemo(){
  const s=fresh(),ev=s.event.main;
  Object.assign(s.items,{i1:{type:'palco',x:800,y:130,w:520,h:170,rot:0},i2:{type:'pista',x:800,y:570,w:516,h:516,rot:0},i3:{type:'torta',x:1210,y:1010,w:110,h:110,rot:0},i4:{type:'ingresso',x:800,y:1770,w:200,h:60,rot:0}});
  s.items.i3.x=800;s.items.i3.y=905;
  const T=[['ts','Sposi','sposi',220,80,2,800,1180],['a','Limone','tondo',180,180,10,270,300],['b','Gelsomino','tondo',180,180,10,270,730],['c','Mandorlo','tondo',180,180,10,270,1160],['d','Ulivo','tondo',150,150,8,1330,300],['e','Fico','tondo',180,180,10,1330,730],['f','Carrubo','ovale',260,150,10,1290,1160],['h','Zagara','imperiale',620,110,22,800,1480]];
  for(const[id,name,sh,w,h,n,x,y]of T)s.tables[id]={name,shape:sh,w,h,n,x,y,rot:0,heads:true};
  const F=[['Amato','g1','a','Salvatore,Rosa,Giulia,Marco'],['Ferrante','g1','a','Pietro,Lucia,Nino*'],['Greco','g1','a','Antonio,Maria'],['Lo Presti','g1','b','Vincenzo,Teresa,Chiara,Davide'],['Costa','g1','b','Franco,Enza,Sofia*'],['Marino','g2','c','Giuseppe,Anna,Elena,Luca'],['Rinaldi','g2','c','Paolo,Carla,Tommaso*'],['Vitale','g2','d','Calogero,Pina,Rita,Ugo,Nadia,Aldo,Ivana,Piero,Lia,Rocco'],['Messina','g2','e','Stefano,Laura,Bianca*,Leo*'],['De Luca','g3','f','Marta,Fabio'],['Russo','g3','f','Irene,Dario'],['Pace','g3','f','Silvia,Andrea,Emma*'],['Conti','g3','h','Alice,Matteo'],['Serra','g3','h','Giorgia,Simone'],['Leone','g3','h','Federica,Nicola'],['Basile','g4','h','Claudia,Roberto'],['Orlando','g4','h','Sara,Diego'],['Testa','g4','','Michele,Valentina'],['Caruso','g3','','Alessia,Bruno,Viola*'],['Fontana','g2','','Gino,Marisa']];
  let k=0;const c={};s.guests.y1={s:'Amato',n:'Elisa',fam:'Sposi',grp:'g1',kind:'adulto',rsvp:'si',diet:'',note:'',avoid:[],t:'ts',k:0};s.guests.y2={s:'Marino',n:'Davide',fam:'Sposi',grp:'g2',kind:'adulto',rsvp:'si',diet:'',note:'',avoid:[],t:'ts',k:1};for(const[su,g,t,ns]of F)for(const n of ns.split(','))s.guests['x'+k++]={s:su,n:n.replace('*',''),fam:'Famiglia '+su,grp:g,kind:n.endsWith('*')?'bambino':'adulto',rsvp:t?'si':'attesa',diet:k%17==3?'Senza glutine':k%13==5?'Vegetariano':'',note:'',avoid:[],t,k:t?(c[t]=(c[t]??-1)+1):0};
  s.guests.z1={s:'Sala',n:'Ivo',fam:'Fotografo',grp:'',kind:'staff',rsvp:'si',diet:'',note:'',avoid:[],t:'',k:0};s.guests.z2={...s.guests.z1,n:'Mara',s:'Lupo',fam:'Musica'};s.guests.z3={...s.guests.z2,n:'Teo',s:'Riva'};
  return s}

/* ───────── location reale: ricalco della vista dall'alto (pixel della foto → cm, ruotato con la pergola in verticale) ───────── */
const SCENES={casale:(()=>{
  const A=-57.1*Math.PI/180,c=Math.cos(A),n=Math.sin(A),M=10.64,f=([x,y])=>{x=(x-450)*M;y=(y-420)*M;return[x*c-y*n,x*n+y*c]};
  const T=[[131,365],[240,343],[285,328],[352,288],[374,289],[452,240],[462,250],[635,420],[655,405],[692,418],[742,432],[665,532],[588,512],[556,522],[514,572],[508,582],[398,563],[368,574],[330,556],[240,474],[196,428],[160,408]].map(f),b=[Math.min(...T.map(p=>p[0])),Math.min(...T.map(p=>p[1]))];
  const g=p=>{const[x,y]=f(p);return[Math.round(x-b[0]),Math.round(y-b[1])]},P=L=>L.map(g),ring=(x,y,q,N=28)=>P(Array.from({length:N},(_,i)=>[x+q*Math.sin(i*2*Math.PI/N),y-q*Math.cos(i*2*Math.PI/N)])),
    soft=L=>{for(let k=0;k<2;k++)L=L.flatMap((a,i)=>{const d=L[(i+1)%L.length];return[[a[0]*.75+d[0]*.25,a[1]*.75+d[1]*.25],[a[0]*.25+d[0]*.75,a[1]*.25+d[1]*.75]]});return L},rot=((A*180/Math.PI)%90+90)%90;
  const pg=P([[195,413],[447,250],[487,300],[237,465]]),pp=P([[413,470],[478,470],[478,552],[413,552]]),it=(type,p,w,h,rt=rot)=>{const[x,y]=g(p);return{type,x,y,w,h,rot:Math.round(rt)}};
  return{name:'Casale degli Aranci',pts:P([[131,365],[240,343],[285,328],[352,288],[374,289],[452,240],[462,250],[635,420],[655,405],[692,418],[742,432],[665,532],[588,512],[556,522],[514,572],[508,582],[398,563],[368,574],[330,556],[240,474],[196,428],[160,408]]),zone:[pg,pp],
    back:[{k:'casa',p:P([[455,238],[484,205],[680,360],[640,425]]),l:'Casale'},{k:'tetto',p:P([[352,262],[430,198],[462,236],[374,289]])},{k:'pietra',p:ring(593,604,78,8)},{k:'acqua',p:ring(593,604,50,8),l:'Fontana'},{k:'verde',p:ring(593,600,15)},{k:'scala',p:P([[540,532],[553,520],[573,545],[552,560]])}],
    front:[{k:'acqua',p:soft(P([[400,476],[388,447],[376,426],[383,404],[402,387],[427,374],[460,367],[502,367],[528,380],[543,399],[536,418],[518,428],[490,429],[464,434],[446,443],[430,444],[419,452],[412,470]])),l:'Piscina',ob:1},{k:'verde',p:ring(350,450,38),l:'Palme',ob:1},{k:'verde',p:ring(533,481,17,14),l:'',name:'Aiuola',ob:1},{k:'verde',p:ring(668,489,19,14),l:'',name:'Aiuola',ob:1},{k:'gazebo',p:P([[572,447],[644,447],[640,489],[576,489]]),l:'Gazebo',ob:1},{k:'pergola',p:pg,l:'Pergola',at:g([222,482]),nx:18,ny:4},{k:'pergola',p:pp,l:'',nx:4,ny:5}],
    palms:[[340,440],[362,446],[350,464],[222,492],[268,500],[322,572],[380,590],[500,503]].map(g),items:[it('pista',[445,511],560,560),it('palco',[496,549],360,220)]}})()};
const scene=()=>SCENES[E().room.scene], over=(r,p)=>p.some(([x,y])=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3])||[[0,1],[2,1],[2,3],[0,3]].some(([i,j])=>inPoly(r[i],r[j],p));
const blocked=r=>scene()?.front.some(o=>o.ob&&over(r,o.p));
function sceneArt(sc,part,flatC){
  const c=flatC?{ink:'#1e1c18',top:'#fff',floor:'#fff'}:{ink:'var(--ink)',top:'var(--top)',floor:'var(--floor)'},F=flatC?{acqua:'#cfe3de',verde:'#c9d8bd',casa:'#ece4d6',tetto:'#e8cdbb',pietra:'#f1e8d8',scala:'#e6dac4',prato:'#e9eddd'}:Object.fromEntries(['acqua','verde','casa','tetto','pietra','scala','prato'].map(k=>[k,`var(--${k})`]));
  const mid=p=>{const q=bb(p);return[(q[0]+q[2])/2,(q[1]+q[3])/2]},L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ln=(a,b,w,o)=>`<path d="M${a.map(v=>v.toFixed(0)).join(' ')}L${b.map(v=>v.toFixed(0)).join(' ')}" stroke="${c.ink}" stroke-width="${w}" opacity="${o}"/>`;
  let h=part=='back'?`<rect x="-9000" y="-9000" width="24000" height="26000" fill="${F.prato}"/>`:'';
  for(const o of sc[part]){const[a,b,d,e]=o.p;
    if(o.k=='pergola'){h+=`<path d="${d2(o.p)}" fill="#f0b91f" fill-opacity=".13" stroke="${c.ink}" stroke-width="9" stroke-opacity=".55"/>`;for(let i=1;i<o.nx;i++)h+=ln(L(a,b,i/o.nx),L(e,d,i/o.nx),i%3?2.5:6,.28);for(let i=1;i<o.ny;i++)h+=ln(L(a,e,i/o.ny),L(b,d,i/o.ny),i%2?2.5:6,.28)}
    else if(o.k=='gazebo')h+=`<path d="${d2(o.p)}" fill="${c.top}" stroke="${c.ink}" stroke-width="6"/>`+ln(a,d,3,.6)+ln(b,e,3,.6);
    else h+=`<path d="${d2(o.p)}" fill="${F[o.k]}" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"/>`+(o.k=='scala'?[.2,.4,.6,.8].map(t=>ln(L(a,e,t),L(b,d,t),3,.7)).join(''):'')}
  if(part=='front')for(const[x,y]of sc.palms)h+=`<g transform="translate(${x} ${y})">${Array.from({length:9},(_,i)=>`<path d="M0 0Q26-52 0-125Q-26-52 0 0" transform="rotate(${i*40})" fill="${F.verde}" stroke="${c.ink}" stroke-width="2.500"/>`).join('')}</g>`;
  for(const o of sc[part])if(o.l){const[x,y]=o.at||mid(o.p);h+=flatC?`<text x="${x}" y="${y}" font-size="60" font-weight="600" text-anchor="middle" dominant-baseline="central" font-family="Figtree,Arial,sans-serif" fill="${c.ink}" stroke="#fff" stroke-width="16" stroke-linejoin="round" paint-order="stroke">${esc(o.l)}</text>`:`<text class="sl${o.k=='pergola'?' pl':''}" x="${x}" y="${y}">${esc(o.l)}</text>`}
  return h}
function useScene(id){
  const sc=SCENES[id];if(Object.keys(S.tables).length&&E().room.scene!=id&&!demo)saveVersion('Prima di '+sc.name);
  E().room={preset:id,scene:id,pts:sc.pts.map(p=>[...p])};
  for(const i in S.items)if(['pista','palco','ingresso','colonna'].includes(S.items[i].type))delete S.items[i];
  const keep=Object.values(S.items);for(const o of sc.items)S.items['i'+uid()]={...o};for(const q of [...keep,...Object.values(S.tables)])q.x=q.y=-9000;
  const T=Object.values(S.tables),z=t=>{const q=geom(t).b;return Math.max(q[2]-q[0],q[3]-q[1])},med=T.map(z).sort((a,b)=>a-b)[T.length>>1]||0;
  for(const t of T)if(t.shape=='sposi'||z(t)>med*1.35)[t.x,t.y]=spot(t);
  if(T.some(t=>t.x==-9000)){arrange('griglia',true);for(const t of T)if(t.x==-9000)[t.x,t.y]=spot(t)}
  for(const q of keep)[q.x,q.y]=spot({shape:'sposi',w:q.w,h:q.h,n:0});
  commit();closeSheet();view('sala');fit();toast('Terrazza del Casale degli Aranci','Annulla',()=>act.undo())}

/* ───────── salvataggio: un documento per invitato/tavolo, annulla/ripeti per differenze ───────── */
let db=null, base={}, synced={}, dirty=new Set(), busy=new Set(), undoS=[], redoS=[], writable=true, retry=0;
const flat=()=>{const o={};for(const c of KINDS)for(const i in S[c])o[c+'/'+i]=st(S[c][i]);return o};
const put=(p,j)=>{const[c,i]=p.split('/');if(j==null)delete S[c][i];else S[c][i]=JSON.parse(j)};
function commit(o={}){
  if(!o.replay)settle();
  const now=flat(),d=[];for(const p of new Set([...Object.keys(now),...Object.keys(base)]))if(now[p]!==base[p])d.push([p,base[p]??null,now[p]??null]);
  base=now;if(d.length){if(!o.replay){undoS.push(d);if(undoS.length>80)undoS.shift();redoS=[]}persist(d)}
  render()}
function persist(d){if(demo||!ready)return;for(const[p]of d)dirty.add(p);if(db)store.set('tavoli.pending',Object.fromEntries([...dirty,...busy].map(p=>[p,base[p]??null])));else store.set('tavoli.dati',S);flush()}
function hist(a,b,i){const d=a.pop();if(!d)return;for(const c of d)put(c[0],c[i]);b.push(d);commit({replay:true})}
function flush(){
  if(!db||!writable)return saveTxt();
  for(const p of [...dirty]){if(busy.size>=4)break;if(busy.has(p))continue;dirty.delete(p);const j=base[p]??null;if((synced[p]??null)===j)continue;busy.add(p);
    const ref=db.doc(p);(j==null?ref.delete():ref.set(JSON.parse(j))).then(()=>{j==null?delete synced[p]:synced[p]=j;retry=0;busy.delete(p);if(!dirty.size&&!busy.size)store.set('tavoli.pending',{});flush()},e=>{busy.delete(p);dirty.add(p);
      if(['resource_exhausted','unavailable'].includes(e?.code)||!e?.code){retry=Math.min(retry+1,6);setTimeout(flush,700*2**retry*(.7+Math.random()*.6))}
      else{writable=false;toast(e.code=='quota_exceeded'?'Spazio esaurito: le ultime modifiche non sono salvate.':'Puoi guardare ma non salvare: chiedi al proprietario l’accesso come collaboratore.')}saveTxt()})}
  saveTxt()}
function saveTxt(){$('pSave').textContent=demo||!ready?'Esempio':!db?'Solo su questo browser':!writable?'Non salvato':dirty.size||busy.size?'Salvo…':'✓ Salvato'}
function remote(col,snap){
  const seen=new Set();for(const d of snap.docs){const p=col+'/'+d.id,j=st(d.data());seen.add(p);synced[p]=j;if(dirty.has(p)||busy.has(p))continue;if(base[p]!==j){put(p,j);base[p]=j}}
  for(const p of Object.keys(synced))if(p.startsWith(col+'/')&&!seen.has(p)&&!dirty.has(p)&&!busy.has(p)){delete synced[p];delete base[p];put(p,null)}}
async function boot(hot){
  const slow=setTimeout(()=>{$('load').textContent='Non riesco ancora a leggere i dati salvati. Controlla la connessione: continuo a provare.'},10000);
  try{db=await window.claude?.use?.('db')||null}catch{db=null}
  if(!db){clearTimeout(slow);const l=store.get('tavoli.dati');if(l?.event?.main)S={...fresh(),...l};else goDemo(hot);open(hot);return}
  const got={},buf={};
  for(const c of KINDS)db.collection(c).onSnapshot(s=>{
    if(s.metadata.fromCache)return;
    if(ready&&!demo){remote(c,s);if(!S.event.main)S.event.main=fresh().event.main;render();return}
    buf[c]=s;got[c]=1;if(KINDS.some(k=>!got[k]))return;
    if(ready&&KINDS.every(k=>buf[k].empty))return;               // esempio ancora aperto, archivio vuoto
    clearTimeout(slow);const pend=Object.entries(store.get('tavoli.pending')||{});
    if(KINDS.every(k=>buf[k].empty)&&!pend.length){goDemo(hot);open(hot);return}
    demo=false;S={event:{},guests:{},tables:{},items:{},versions:{}};base={};for(const k of KINDS)remote(k,buf[k]);
    if(!S.event.main)S.event.main=fresh().event.main;const was=ready;ready=true;
    if(pend.length){for(const[p,j]of pend)if(/^(event|guests|tables|items|versions)\/[\w-]+$/.test(p)){put(p,j);dirty.add(p)}base=flat();flush()}
    was?render():open(hot);
  },e=>{clearTimeout(slow);if(ready){writable=false;saveTxt();toast('Collegamento perso: ricarica la pagina prima di continuare.')}else $('load').textContent='Non riesco a leggere i dati salvati. Ricarica la pagina.'});
}
function goDemo(hot){demo=true;S=hot?.demo||makeDemo()}
function open(hot){ready=true;base=flat();$('load').hidden=true;render();fit(true);if(hot?.sh){sheet(hot.sh.k,hot.sh.a);for(const[i,v]of hot.f||[])if($(i))$(i).value=v}
  window.claude?.use?.('downloads').then(d=>{dl=d},()=>{})}
let dl=null;

/* ───────── geometria: tutto in centimetri ───────── */
const SEAT=56; // spazio comodo a persona
const circle=(rx,ry=rx,a0=0,a1=2*Math.PI,cx=0,cy=0,n=72)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+rx*Math.sin(a),cy-ry*Math.cos(a)]});
const plen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
function along(p,s){for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dy=p[i][1]-p[i-1][1],l=Math.hypot(dx,dy);if(l&&(s<=l||i==p.length-1)){const f=Math.min(1,s/l);return[p[i-1][0]+dx*f,p[i-1][1]+dy*f,dy/l,-dx/l]}s-=l}return[...p[0],0,-1]}
const resample=(p,n)=>{const q=[...p,p[0]],L=plen(q);return Array.from({length:n},(_,i)=>along(q,L*i/n).slice(0,2))};
function shape(t){ // contorno + lati dove si siede qualcuno (in senso orario, normale verso fuori)
  const w=num(t.w,180),h=num(t.h,w),x=w/2,y=h/2;
  switch(t.shape){
    case'ovale':{const c=circle(x,y);return{o:c.slice(0,-1),e:[{p:c,c:1}]}}
    case'mezzaluna':{const r=x,c=circle(r,r,-Math.PI/2,Math.PI/2,0,r/2,40);return{o:c,e:[{p:c}]}}
    case'ferro':{const d=80;return{o:[[0,-y],[x,-y],[x,y],[x-d,y],[x-d,-y+d],[-x+d,-y+d],[-x+d,y],[-x,y],[-x,-y]],e:[{p:[[-x,y],[-x,-y]]},{p:[[-x,-y],[x,-y]]},{p:[[x,-y],[x,y]]}]}}
    case'serpe':{const d=40,R=(w-80)/4,f=k=>[...circle(R+k,R+k,-Math.PI/2,Math.PI/2,-R,0,24),...circle(R-k,R-k,-Math.PI/2,-Math.PI*1.5,R,0,24)],a=f(d),b=f(-d).reverse();return{o:[...a,...b],e:[{p:a,f:.75},{p:b,f:.75}]}}
    case'sposi':return{o:[[0,-y],[x,-y],[x,y],[-x,y],[-x,-y]],e:[{p:[[-x,-y],[x,-y]]}]};
    case'quadro':case'rett':case'imperiale':{const T={p:[[-x,-y],[x,-y]]},R={p:[[x,-y],[x,y]]},B={p:[[x,y],[-x,y]]},L={p:[[-x,y],[-x,-y]]};return{o:[[0,-y],[x,-y],[x,y],[-x,y],[-x,-y]],e:t.heads===false?[T,B]:[T,R,B,L]}}
    default:{const c=circle(x);return{o:c.slice(0,-1),e:[{p:c,c:1}]}}}}
const capOf=t=>shape(t).e.reduce((s,e)=>s+Math.floor(plen(e.p)*(e.f||1)/SEAT+.03),0);
function geom(t){
  const g=shape(t),a=num(t.rot)*Math.PI/180,co=Math.cos(a),si=Math.sin(a),r=([x,y])=>[x*co-y*si,x*si+y*co];
  const e=g.e.map(e=>({...e,L:plen(e.p),k:0})),n=clamp(num(t.n,8),0,60);e.forEach(q=>q.cap=Math.floor(q.L*(q.f||1)/SEAT+.03));
  for(let i=0;i<n;i++){const ok=e.filter(q=>q.k<q.cap),b=(ok.length?ok:e).reduce((m,q)=>q.L/(q.k+1)>m.L/(m.k+1)?q:m);b.k++}
  const seats=[];for(const q of e)for(let i=0;i<q.k;i++){const p=along(q.p,q.c?q.L*i/q.k:q.L*(i+.5)/q.k),[x,y]=r(p),[nx,ny]=r([p[2],p[3]]);seats.push({x,y,nx,ny,a:Math.atan2(nx,-ny)*180/Math.PI,tight:i>=q.cap,per:q.L/q.k})}
  const o=g.o.map(r),b=[1e9,1e9,-1e9,-1e9];for(const[x,y]of[...o,...seats.map(s=>[s.x+s.nx*58,s.y+s.ny*58])]){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}
  return{o,seats,b,c:t.shape=='ferro'?r([0,-num(t.h)/2+40]):[0,0]}}
const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if(b>y!=e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const d2=(p,close=true)=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+(close?'Z':'');
const bb=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];

/* ───────── animazioni ───────── */
const live=new Set();let tick=0;
const back=x=>1+2.2*(x-1)**3+1.2*(x-1)**2, out=x=>1-(1-x)**3;
function run(o){live.add(o);if(!tick)tick=requestAnimationFrame(loop)}
function loop(now){for(const o of [...live]){o.t0??=now;const p=calm?1:clamp((now-o.t0)/o.ms,0,1);o.step(p);if(p>=1)live.delete(o)}tick=live.size?requestAnimationFrame(loop):0}
const waiting=(g,m)=>{const y=Math.max(...g.o.map(p=>p[1]))+(g.seats.some(q=>q.ny>.3)?106:18);return Array.from({length:m},(_,i)=>{const row=Math.floor(i/4),c=Math.min(4,m-row*4),x=(i%4-(c-1)/2)*62;return{x,y:y+row*66,nx:0,ny:1,a:180-x*.12,wait:true}})};
let popN=0;
class TableView{ // disegno di un tavolo che passa morbidamente da una forma all'altra
  constructor(p,pop){this.g=el('g',{class:'tv'},p);const G=this.in=el('g',{},this.g);if(pop&&!calm){G.setAttribute('class','pop');G.style.animationDelay=Math.min(popN++*55,1400)+'ms';G.addEventListener('animationend',e=>e.target==G&&G.removeAttribute('class'));clearTimeout(TableView.z);TableView.z=setTimeout(()=>popN=0,200)}
    this.gc=el('g',{},G);this.top=el('path',{class:'top'},G);this.ov=el('g',{class:'ov'},G);this.gp=el('g',{},G);this.cnt=el('text',{class:'cnt'},G);this.gd=el('g',{},G);this.lab=el('text',{class:'lab'},G);this.seats=[];this.key=''}
  mk(){const s={c:el('g',{},this.gc),p:el('g',{},this.gp),d:el('g',{},this.gd),w:el('text',{class:'who'},this.gd)};
    el('rect',{x:-20,y:-52,width:40,height:41,rx:9,class:'chair'},s.c);el('path',{d:'M-21-55Q0-66 21-55',class:'back'},s.c);
    el('circle',{cy:20,r:12.5,class:'plate'},s.p);el('circle',{cy:20,r:8.5,class:'plate'},s.p);el('path',{d:'M-17 11V29M-19 11V16Q-19 18-17 18Q-15 18-15 16V11M17 11V29M17 11Q20.500 15 17 21',class:'cut'},s.p);s.av=el('g',{class:'av2 off'},s.d);s.ci=(el('circle',{r:27,class:'hitz'},s.av),el('circle',{r:18,class:'dot'},s.av));s.tx=el('text',{y:.5},s.av);return s}
  place(s,q){Object.assign(s,q);const f=`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.a.toFixed(1)})`;s.c.setAttribute('transform',f);s.p.setAttribute('transform',f);s.c.style.opacity=s.p.style.opacity=q.o;const r=q.a*Math.PI/180,nx=Math.sin(r),ny=-Math.cos(r);s.d.setAttribute('transform',`translate(${(q.x+nx*33).toFixed(1)} ${(q.y+ny*33).toFixed(1)})`);s.w.setAttribute('x',q.x+nx*(80+Math.abs(nx)*28));s.w.setAttribute('y',q.y+ny*80)}
  set(t,gs){
    const m=gs.filter(q=>q.k>=t.n).length,key=st([t.shape,t.w,t.h,t.n,t.rot,t.heads,m]);let g=this.geo;if(key!=this.key){g=geom(t);this.b0=g.b;const w=waiting(g,m);if(m){g.b=[...g.b];g.b[3]=Math.max(g.b[3],...w.map(q=>q.y+66))}g.seats=[...g.seats,...w];this.geo=g}const by={};for(const q of gs)by[q.k]=q;
    if(key!=this.key){const first=!this.key;this.key=key;const from=this.out||resample(g.o,96).map(([x,y])=>[x*.3,y*.3]),to=resample(g.o,96),A=[];
      while(this.seats.length<g.seats.length){const i=this.seats.length,q=g.seats[i],s=this.mk();this.place(s,{x:q.x+q.nx*110,y:q.y+q.ny*110,a:q.a,o:0});this.seats.push(s)}
      const extra=this.seats.splice(g.seats.length);
      this.seats.forEach((s,i)=>{const q=g.seats[i];for(const n of[s.c,s.p])n.setAttribute('class',q.wait?'tight wait':q.tight?'tight':'');s.d.classList.toggle('wait',!!q.wait);s.p.style.display=q.wait?'none':'';for(const n of[s.c,s.d])n.style.animationDelay=q.wait?(i-t.n)%4*.8+'s':'';let da=((q.a-s.a)%360+540)%360-180;A.push([s,{x:s.x,y:s.y,a:s.a,o:s.o},{x:q.x,y:q.y,a:s.a+da,o:1},first?i*.025:0])});
      extra.forEach(s=>{const r=s.a*Math.PI/180;A.push([s,{x:s.x,y:s.y,a:s.a,o:s.o},{x:s.x+Math.sin(r)*110,y:s.y-Math.cos(r)*110,a:s.a,o:0},0])});
      live.delete(this.an);run(this.an={ms:first?900:650,step:p=>{const e=out(clamp(p*1.3,0,1));this.out=to.map((q,i)=>[from[i][0]+(q[0]-from[i][0])*e,from[i][1]+(q[1]-from[i][1])*e]);this.top.setAttribute('d',d2(p<1?this.out:g.o));
        for(const[s,a,b,dl]of A){const f=back(clamp((p-dl)/(1-dl),0,1));this.place(s,{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:a.a+(b.a-a.a)*f,o:clamp(a.o+(b.o-a.o)*f,0,1)})}
        if(p>=1)extra.forEach(s=>[s.c,s.p,s.d].forEach(n=>n.remove()))}})}
    const old={};if(!live.has(this.an))this.seats.forEach(s=>{if(s.gid)old[s.gid]=s});const pos=s=>{const r=s.a*Math.PI/180;return[s.x+Math.sin(r)*33,s.y-Math.cos(r)*33]};
    this.seats.forEach((s,i)=>{const w=by[i]&&old[by[i].id];if(w&&w!=s&&!calm&&!landing.has(by[i].id)){const a=pos(w),b=pos(s);s.av.animate([{transform:`translate(${a[0]-b[0]}px,${a[1]-b[1]}px)`},{transform:'translate(0px,0px)'}],{duration:420,easing:'cubic-bezier(.3,1.25,.5,1)'})}});
    this.seats.forEach((s,i)=>{const q=by[i],on=q&&!landing.has(q.id);s.av.classList.toggle('off',!on);s.gid=q?.id||'';if(q){s.d.dataset.g=q.id;s.ci.setAttribute('fill',gcol(q));s.ci.setAttribute('r',isKid(q)?14.5:18);s.d.classList.toggle('dim',hl!=null&&setOf(q)!=hl);s.tx.textContent=ini(q)}else delete s.d.dataset.g;s.w.textContent=on?q.n||q.s:''});
    this.g.classList.toggle('over',m>0);this.g.classList.toggle('done',!m&&gs.length>=t.n);this.g.classList.toggle('part',!m&&gs.length>0&&gs.length<t.n);this.cnt.textContent=`${gs.length}/${t.n}`;this.cnt.setAttribute('x',g.c[0]);this.cnt.setAttribute('y',g.c[1]);this.lab.textContent=t.name;this.by=g.b[3]}
}

/* ───────── sala ───────── */
const svg=$('svg'),world=$('world'),cam={x:800,y:900,k:.3};let views={},iviews={},pick=null,selT=null,selI=null,editRoom=false,landing=new Set(),roomCur=null,roomKey='',warns=[],hl=null;
function camSet(){const r=svg.getBoundingClientRect();world.setAttribute('transform',`translate(${r.width/2} ${r.height/2}) scale(${cam.k}) translate(${-cam.x} ${-cam.y})`);
  svg.style.setProperty('--fs',clamp(12.5/cam.k,17,64));svg.style.setProperty('--fn',clamp(12.5/cam.k,8,20));svg.style.setProperty('--px',1/cam.k);svg.style.setProperty('--fz',clamp(12.5/cam.k,30,190));svg.classList.toggle('tiny',cam.k<.13);svg.classList.toggle('near',cam.k>=.85);svg.classList.toggle('far',cam.k<.4);
  for(const i in views)labY(views[i]);if(editRoom)handles()}
const labY=v=>v.lab.setAttribute('y',v.by+clamp(12.5/cam.k,17,64)*.75+(cam.k>=.85?26:0));
const toW=(x,y)=>{const r=svg.getBoundingClientRect();return[(x-r.left-r.width/2)/cam.k+cam.x,(y-r.top-r.height/2)/cam.k+cam.y]};
const toS=(x,y)=>{const r=svg.getBoundingClientRect();return[(x-cam.x)*cam.k+r.left+r.width/2,(y-cam.y)*cam.k+r.top+r.height/2]};
function camTo(x,y,k,now){live.delete(camTo.a);const a={...cam};if(now){Object.assign(cam,{x,y,k});return camSet()}run(camTo.a={ms:480,step:p=>{const e=out(p);cam.x=a.x+(x-a.x)*e;cam.y=a.y+(y-a.y)*e;cam.k=a.k*(k/a.k)**e;camSet()}})}
function space(){const r=svg.getBoundingClientRect(),s=$('sheet'),w=innerWidth>=900;return{w:r.width-(w&&!s.hidden?380:0),h:r.height-(!w&&!s.hidden?Math.max(0,r.bottom-s.getBoundingClientRect().top):0),r}}
function fit(now){const b=bb(E().room.pts),s=space();if(s.r.width<20)return;const k=Math.max(.04,Math.min((s.w-24)/(b[2]-b[0]),(s.h-(s.h>260?176:20))/(b[3]-b[1]))),cx=(b[0]+b[2])/2+(s.r.width-s.w)/2/k,cy=(b[1]+b[3])/2+(s.r.height-s.h)/2/k+24/k;camTo(cx,cy,k,now)}
function focusT(t){const s=space(),k=clamp(Math.min(s.w,s.h)/620,.3,.8);camTo(t.x+(s.r.width-s.w)/2/k,t.y+(s.r.height-s.h)/2/k,Math.max(k,.2))}
const itemArt=(i)=>{const w=i.w,h=i.h,x=-w/2,y=-h/2,r=`<rect class="bx" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`,c=`<circle class="bx" r="${w/2}"/>`;
  switch(i.type){case'pista':return r+`<rect x="${x+6}" y="${y+6}" width="${w-12}" height="${h-12}" fill="url(#mai)"/>`;case'palco':return r+`<rect x="${x+5}" y="${y+5}" width="${w-10}" height="${h-10}" fill="url(#wood)" opacity=".7"/>`;
    case'torta':return c+[.7,.4].map(f=>`<circle r="${w/2*f}" fill="none" stroke="var(--ink)" stroke-width="2.500"/>`).join('')+`<circle r="${w*.08}" fill="#f0b91f"/>`;case'colonna':return`<circle class="bx" r="${w/2}" style="fill:var(--mute)"/>`;
    case'pianta':return Array.from({length:8},(_,k)=>`<ellipse class="bx" cy="${-w*.27}" rx="${w*.13}" ry="${w*.25}" transform="rotate(${k*45})" style="fill:color-mix(in srgb,#2e8b57 55%,var(--top))"/>`).join('');
    case'ingresso':return`<rect class="bx" x="${x}" y="${y}" width="${w}" height="${h}" style="fill:var(--lemon)"/><path d="M${-h*.3} ${h*.1}L0 ${-h*.3}L${h*.3} ${h*.1}" fill="none" stroke="#1e1c18" stroke-width="6"/>`;
    case'buffet':case'bar':case'confetti':{const n=Math.max(2,Math.floor(w/60));return r+Array.from({length:n},(_,k)=>`<circle cx="${x+w*(k+.5)/n}" r="${Math.min(16,h*.24)}" fill="none" stroke="var(--ink)" stroke-width="2" opacity=".5"/>`).join('')}
    case'dj':return r+`<circle cx="${-w*.25}" r="${h*.3}" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="${w*.25}" r="${h*.3}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;default:return r}};
function clean(){for(const t of Object.values(S.tables)){t.x=num(t.x,300);t.y=num(t.y,300);t.w=clamp(num(t.w,180),40,3000);t.h=clamp(num(t.h,90),40,3000);t.n=clamp(Math.round(num(t.n,8)),1,60)}for(const i of Object.values(S.items)){for(const k of['x','y','rot'])i[k]=num(i[k]);i.w=clamp(num(i.w,100),20,4000);i.h=clamp(num(i.h,100),20,4000)}}
let scK=null;function drawRoom(){
  clean();const sn=scene()?E().room.scene:'';if(sn!==scK){scK=sn;$('gS0').innerHTML=sn?sceneArt(scene(),'back'):'';$('gS1').innerHTML=sn?sceneArt(scene(),'front'):''}const key=st(E().room.pts);
  if(key!=roomKey){const target=E().room.pts,to=resample(target,120),from=roomCur||to;roomKey=key;live.delete(drawRoom.a);const setR=p=>{const d=d2(p);$('floor').setAttribute('d',d);$('floorg').setAttribute('d',d)};
    if(!roomCur||dragV)(roomCur=to,setR(target));else run(drawRoom.a={ms:650,step:p=>{const e=out(p);roomCur=to.map((q,i)=>[from[i][0]+(q[0]-from[i][0])*e,from[i][1]+(q[1]-from[i][1])*e]);setR(p<1?roomCur:target)}})}
  for(const id in iviews)if(!S.items[id]){iviews[id].remove();delete iviews[id]}
  for(const id in S.items){const i=S.items[id];let v=iviews[id];if(!v)v=iviews[id]=el('g',{class:'it','data-i':id},$('gI'));const k=st([i.type,i.w,i.h,i.name,i.rot]);
    if(v.k!=k){v.k=k;v.innerHTML=`<g transform="rotate(${i.rot})">${itemArt(i)}</g>`+(i.type=='colonna'||i.type=='pianta'&&!i.name?'':'<text></text>');const tx=v.querySelector('text');if(tx){tx.textContent=i.name||IT[i.type]?.[0]||'';if(['torta','ingresso','dj'].includes(i.type))tx.setAttribute('style',`transform:translateY(calc(${(i.type=='ingresso'?-1:1)*i.h/2}px ${i.type=='ingresso'?'-':'+'} var(--fs)*.75px))`)}v.setAttribute('class','it '+(IT[i.type]?i.type:''))}
    v.style.transform=`translate(${i.x}px,${i.y}px)`;v.classList.toggle('on',id==selI)}
  for(const id in views)if(!S.tables[id]){const v=views[id];delete views[id];live.delete(v.an);v.g.remove()}
  warns=check();
  for(const id in S.tables){const t=S.tables[id];let v=views[id];if(!v){v=views[id]=new TableView($('gT'),true);v.g.dataset.t=id;v.g.classList.add('drag');requestAnimationFrame(()=>v.g.classList.remove('drag'))}
    const gs=at(id);v.set(t,gs);v.g.style.transform=`translate(${t.x}px,${t.y}px)`;labY(v);v.g.classList.toggle('on',id==selT);v.g.classList.toggle('free',true);v.g.classList.toggle('warn',warns.some(w=>w.bad&&w.ids.includes(id)))}
  svg.classList.toggle('pick',!!pick);
  const w=$('pill');w.hidden=!warns.length||!!pick;if(warns.length)w.textContent=warns[0].msg+(warns.length>1?` · altri ${warns.length-1}`:'');
  if(editRoom)handles();else $('gV').replaceChildren()}
function check(){ // troppo vicini, fuori sala, stretti, persone da separare
  const W=[],T=Object.entries(S.tables).map(([id,t])=>{const g=views[id]?.key==st([t.shape,t.w,t.h,t.n,t.rot,t.heads])?views[id].geo:geom(t);return{id,t,g,o:resample(g.o,40).map(([x,y])=>[x+t.x,y+t.y])}}),P=E().room.pts;
  T.forEach((a,i)=>{
    if(a.g.seats.some(s=>!inPoly(a.t.x+s.x+s.nx*50,a.t.y+s.y+s.ny*50,P)))W.push({bad:1,ids:[a.id],msg:`${a.t.name}: esce dalla sala`});
    const wet=scene()?.front.find(o=>o.ob&&(a.o.some(([x,y])=>inPoly(x,y,o.p))||a.g.seats.some(s=>inPoly(a.t.x+s.x+s.nx*40,a.t.y+s.y+s.ny*40,o.p))));if(wet)W.push({bad:1,ids:[a.id],msg:`${a.t.name}: finisce su “${wet.l||wet.name}”`});
    for(const it of Object.values(S.items)){const r=-it.rot*Math.PI/180;if(a.o.some(([x,y])=>{const dx=x-it.x,dy=y-it.y;return Math.abs(dx*Math.cos(r)-dy*Math.sin(r))<it.w/2&&Math.abs(dx*Math.sin(r)+dy*Math.cos(r))<it.h/2})){W.push({bad:1,ids:[a.id],msg:`${a.t.name}: è sopra “${it.name||IT[it.type]?.[0]}”`});break}}
    for(let j=i+1;j<T.length;j++){const b=T[j];if(a.t.x+a.g.b[2]<b.t.x+b.g.b[0]||b.t.x+b.g.b[2]<a.t.x+a.g.b[0]||a.t.y+a.g.b[3]<b.t.y+b.g.b[1]||b.t.y+b.g.b[3]<a.t.y+a.g.b[1])continue;let m=1e9;for(const p of a.o)for(const q of b.o)m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1]));if(m<110)W.push({bad:1,ids:[a.id,b.id],msg:`${a.t.name} e ${b.t.name}: troppo vicini`})}});
  for(const{id,t}of T){const ps=at(id);for(const p of ps)for(const a of p.avoid||[]){const o=ps.find(q=>q.id==a);if(o)W.push({ids:[id],msg:`${t.name}: ${p.n} e ${o.n} andrebbero separati`})}const c=capOf(t),m=ps.filter(p=>p.k>=t.n).length;if(m)W.unshift({ids:[id],msg:`${t.name}: ${pl(m,'persona','persone')} senza sedia`});else if(t.n>c)W.push({ids:[id],msg:`${t.name}: ${t.n} posti, comodi ${c}`})}
  return W}
function handles(){const g=$('gV'),p=E().room.pts;g.replaceChildren();p.forEach((q,i)=>{const n=p[(i+1)%p.length];if(p.length<16||scene())el('circle',{class:'mh','data-m':i,cx:(q[0]+n[0])/2,cy:(q[1]+n[1])/2,r:8/cam.k},g)});p.forEach((q,i)=>el('circle',{class:'vh','data-v':i,cx:q[0],cy:q[1],r:13/cam.k},g))}

/* puntatore: sposta tavoli, arredi, angoli, persone; pan e pizzico */
const ptr=new Map();let dr=null,dragV=false,pinch=null;
svg.addEventListener('pointerdown',e=>{
  if(e.button)return;live.delete(camTo.a);try{svg.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size==2){endDrag(true);const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),k:cam.k,w:toW((a[0]+b[0])/2,(a[1]+b[1])/2)};return}
  const h=s=>e.target.closest(s),[x,y]=toW(e.clientX,e.clientY);dr={sx:e.clientX,sy:e.clientY,x,y,cx:cam.x,cy:cam.y,moved:false};
  let n;if(n=h('[data-v]')){dr.v=+n.dataset.v}else if(n=h('[data-m]')){dr.m=+n.dataset.m}else if(!pick&&cam.k>=.55&&(n=h('[data-g]'))){dr.g=n.dataset.g;dr.t=h('[data-t]').dataset.t}else if(n=h('[data-t]')){dr.t=n.dataset.t}else if(!pick&&(n=h('[data-i]'))){dr.i=n.dataset.i}});
svg.addEventListener('pointermove',e=>{
  if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&ptr.size>=2){const[a,b]=[...ptr.values()],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,r=svg.getBoundingClientRect();cam.k=clamp(pinch.k*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,.04,3);cam.x=pinch.w[0]-(mx-r.left-r.width/2)/cam.k;cam.y=pinch.w[1]-(my-r.top-r.height/2)/cam.k;return camSet()}
  if(!dr)return;if(!dr.moved&&Math.hypot(e.clientX-dr.sx,e.clientY-dr.sy)<7)return;const first=!dr.moved;dr.moved=true;const[x,y]=toW(e.clientX,e.clientY);
  if(dr.v!=null||dr.m!=null){const p=E().room.pts;if(dr.m!=null){p.splice(dr.m+1,0,[x,y]);dr.v=dr.m+1;dr.m=null}dragV=true;const q=[Math.round(x/10)*10,Math.round(y/10)*10],N=p.length;for(const o of[p[(dr.v+1)%N],p[(dr.v+N-1)%N]])for(const a of[0,1])if(Math.abs(q[a]-o[a])<14/cam.k)q[a]=o[a];p[dr.v]=q;E().room.preset='libera';drawRoom();return}
  if(dr.g){if(first)ghost([dr.g]);moveGhost(e);return}
  const kind=dr.t&&!pick?'tables':dr.i?'items':null;
  if(!kind){svg.style.cursor='grabbing';cam.x=dr.cx-(e.clientX-dr.sx)/cam.k;cam.y=dr.cy-(e.clientY-dr.sy)/cam.k;return camSet()}
  const id=dr.t||dr.i,o=S[kind][id],v=dr.t?views[id].g:iviews[id];if(first){dr.ox=o.x;dr.oy=o.y;v.classList.add('drag');v.parentNode.append(v)}
  let nx=Math.round((dr.ox+x-dr.x)/5)*5,ny=Math.round((dr.oy+y-dr.y)/5)*5;const gg=$('gG'),b=bb(E().room.pts),others=[...Object.entries(S.tables),...Object.entries(S.items)].filter(([i])=>i!=id).map(q=>q[1]),tol=8/cam.k;gg.replaceChildren();
  const ax=[...others.map(q=>q.x),(b[0]+b[2])/2].find(v=>Math.abs(v-nx)<tol),ay=[...others.map(q=>q.y)].find(v=>Math.abs(v-ny)<tol);
  if(ax!=null){nx=ax;el('line',{class:'guide',x1:ax,x2:ax,y1:b[1],y2:b[3]},gg)}if(ay!=null){ny=ay;el('line',{class:'guide',y1:ay,y2:ay,x1:b[0],x2:b[2]},gg)}
  o.x=nx;o.y=ny;v.style.transform=`translate(${nx}px,${ny}px)`});
function endDrag(cancel){if(!dr)return;const d=dr;dr=null;dragV=false;svg.style.cursor='';$('gG').replaceChildren();if(d.t)views[d.t]?.g.classList.remove('drag');if(d.i)iviews[d.i]?.classList.remove('drag');if(cancel){gh?.remove();gh=null;if(d.moved)commit();return null}return d}
const up=e=>{ptr.delete(e.pointerId);if(pinch){if(ptr.size<2)pinch=null;dr=null;return}const canc=e.type=='pointercancel',d=endDrag(canc);if(!d||canc)return;
  if(d.moved){if(d.g)return dropGhost(e,[d.g]);if(d.t&&!pick||d.i||d.v!=null)commit();return}
  if(pick&&d.t){doPick(d.t);return}
  if(d.v!=null){if(E().room.pts.length>3){toast('Togliere questo angolo?','Togli',()=>{E().room.pts.splice(d.v,1);E().room.preset='libera';commit()})}return}
  if(d.t)sheet('table',d.t);else if(d.i)sheet('item',d.i);else if(!pick&&!editRoom&&['table','item'].includes(sh?.k))closeSheet()};
svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
svg.addEventListener('wheel',e=>{e.preventDefault();live.delete(camTo.a);const[x,y]=toW(e.clientX,e.clientY),k=clamp(cam.k*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),.04,3);cam.x=x-(x-cam.x)*cam.k/k;cam.y=y-(y-cam.y)*cam.k/k;cam.k=k;camSet()},{passive:false});
let rw=0;new ResizeObserver(()=>{const r=svg.getBoundingClientRect();if(!ready||r.width<20)return;if(Math.abs(r.width-rw)>40){rw=r.width;fit(true)}else camSet()}).observe(svg);

/* posto preciso: chi c'è già scala di uno verso il posto libero più vicino, così ci si ritrova accanto */
function moveTo(id,tid,k){
  const a=S.guests[id],t=S.tables[tid],n=t.n,same=a.t==tid&&seated(a),who={};if(k>=n||same&&a.k==k)return false;
  for(const g of at(tid))if(g.id!=id)who[g.k]=g.id;
  if(who[k]!=null){let d=0,s=1;for(let i=1;i<n;i++){if(who[(k+i)%n]==null){d=i;s=1;break}if(who[(k-i+n)%n]==null){d=i;s=-1;break}}
    if(d)for(let i=d;i>0;i--)S.guests[who[(k+s*(i-1)+n*2)%n]].k=(k+s*i+n*2)%n;
    else{const q=S.guests[who[k]];if(seated(a)){q.t=a.t;q.k=a.k}else{q.t='';q.k=0;toast(`${full(q)} ora è da sistemare`,'Annulla',()=>act.undo())}}}
  a.t=tid;a.k=k;return true}
const nearSeat=(geo,x,y,max)=>{let b=-1,m=max;geo.seats.forEach((s,i)=>{const d=Math.hypot(s.x+s.nx*33-x,s.y+s.ny*33-y);if(d<m)m=d,b=i});return b};
let dd=null;const dwXY=e=>{const s=$('dw'),m=s.getScreenCTM().inverse();return[e.clientX*m.a+m.e,e.clientY*m.d+m.f]},aim=k=>sh?.v?.seats.forEach((s,i)=>{s.c.classList.toggle('aim',i==k)}),hold=id=>{sh.p=id;sh.v.seats.forEach(s=>s.d.classList.toggle('hold',!!id&&s.gid==id));$('dH').textContent=id?`${full(S.guests[id])}: ora tocca il posto dove metterlo`:HINT};
const HINT='Trascina una persona accanto a un’altra, oppure toccala e poi tocca il posto.';
$('shB').addEventListener('touchstart',e=>{if(e.target.closest('#dw [data-g]'))e.preventDefault()},{passive:false});
$('shB').addEventListener('pointerdown',e=>{if(e.button||!e.target.closest('#dw')||sh?.k!='table')return;const n=e.target.closest('[data-g]');dd={id:n?.dataset.g,x:e.clientX,y:e.clientY};if(n)try{$('dw').setPointerCapture(e.pointerId)}catch{}});
$('shB').addEventListener('pointermove',e=>{if(!dd?.id)return;if(!dd.on){if(Math.hypot(e.clientX-dd.x,e.clientY-dd.y)<6)return;dd.on=true;hold(dd.id);$('dH').textContent='Lascia accanto a chi vuoi';ghost([dd.id])}moveGhost(e);aim(nearSeat(sh.v.geo,...dwXY(e),75))});
const ddEnd=e=>{const d=dd;dd=null;if(sh?.v?.el)return;if(!d||sh?.k!='table')return;aim(-1);if(e.type=='pointercancel'){gh?.remove();gh=null;return hold(null)}
  const k=nearSeat(sh.v.geo,...dwXY(e),75);
  if(d.on){hold(null);if(k>=0){gh?.remove();gh=null;if(moveTo(d.id,sh.a,k))commit()}else dropGhost(e,[d.id]);return}
  if(sh.p){const id=sh.p;hold(null);if(k>=0&&moveTo(id,sh.a,k))commit()}else if(k>=0&&sh.v.seats[k].gid)hold(sh.v.seats[k].gid)};
$('shB').addEventListener('pointerup',ddEnd);$('shB').addEventListener('pointercancel',ddEnd);

/* trascinare persone: fra sedie, o dalla lista ai tavoli (mouse) */
let gh=null;const avHTML=g=>`<span class="av${isStaff(g)?' sq':isKid(g)?' kid':''}" style="background:${gcol(g)}">${esc(ini(g))}</span>`;
function ghost(ids){gh=document.createElement('div');gh.className='fly';gh.innerHTML=avHTML(S.guests[ids[0]])+(ids.length>1?`<b style="position:absolute;right:-10px;top:-10px;background:#ecd59b;color:#1e1c18;border-radius:11px;padding:0 7px;font-size:14px">${ids.length}</b>`:'');document.body.append(gh)}
const moveGhost=e=>{if(gh)gh.style.transform=`translate(${e.clientX}px,${e.clientY}px) scale(1.15)`};
function dropGhost(e,ids){gh?.remove();gh=null;const r=svg.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||!r.width)return;const n=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-t]');if(!n)return;const tid=n.dataset.t,[x,y]=toW(e.clientX,e.clientY),t=S.tables[tid],v=views[tid];
  if(ids.length==1){const k=nearSeat(v.geo,x-t.x,y-t.y,60);if(k>=0){if(moveTo(ids[0],tid,k))commit();return}if(S.guests[ids[0]].t==tid)return}
  seat(ids,tid)}
let rd=null;$('rows').addEventListener('pointerdown',e=>{const n=e.target.closest('.g');if(n&&e.pointerType=='mouse'&&!e.button)rd={id:n.dataset.id,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!rd)return;if(!rd.on&&Math.hypot(e.clientX-rd.x,e.clientY-rd.y)>7){rd.on=true;rd.ids=sel.has(rd.id)?[...sel]:[rd.id];ghost(rd.ids)}if(rd.on)moveGhost(e)});
addEventListener('pointerup',e=>{if(rd?.on){const ids=rd.ids;addEventListener('click',q=>{q.stopPropagation();q.preventDefault()},{capture:true,once:true});setTimeout(()=>0);dropGhost(e,ids)}rd=null});

/* ───────── far sedere ───────── */
let sel=new Set();
function seat(ids,tid,from){
  const t=S.tables[tid],used=new Set(at(tid).filter(g=>!ids.includes(g.id)).map(g=>g.k)),free=[];for(let i=0;i<t.n;i++)if(!used.has(i))free.push(i);
  const src={};ids.forEach(id=>{const r=from?.[id]||document.querySelector(`.g[data-id="${id}"] .av`)?.getBoundingClientRect();if(r?.width)src[id]=[r.x+17,r.y+17];else{const g=S.guests[id],o=seated(g)&&S.tables[g.t],q=o&&views[g.t]?.geo.seats[g.k];if(q)src[id]=toS(o.x+q.x+q.nx*33,o.y+q.y+q.ny*33)}});
  const go=ids,extra=ids.length-free.length;ids.slice(free.length).forEach((_,i)=>free.push(t.n+at(tid).filter(g=>g.k>=t.n&&!ids.includes(g.id)).length+i));go.forEach((id,i)=>{S.guests[id].t=tid;S.guests[id].k=free[i];if(!calm)landing.add(id)});
  sel=new Set();commit();
  go.forEach((id,i)=>{if(calm)return;const q=views[tid].geo.seats[S.guests[id].k],[x,y]=toS(t.x+q.x+q.nx*33,t.y+q.y+q.ny*33),r=svg.getBoundingClientRect(),[a,b]=src[id]||[innerWidth/2,innerHeight-70],s=clamp(cam.k*36/34,.2,1.6),d=document.createElement('div');
    const land=()=>{d.remove();landing.delete(id);if(S.tables[tid])views[tid]?.set(S.tables[tid],at(tid));if(sh?.k=='table'&&sh.a==tid)sh.up?.()};if(r.width<20)return land();
    d.className='fly';d.innerHTML=avHTML(S.guests[id]);document.body.append(d);const m=[(a+x)/2,Math.min(a==x?b:b,y)-70];
    d.animate([{transform:`translate(${a}px,${b}px) scale(1)`},{transform:`translate(${m[0]}px,${m[1]}px) scale(1.25)`,offset:.45},{transform:`translate(${x}px,${y}px) scale(${s})`}],{duration:620,delay:i*70,easing:'cubic-bezier(.4,.1,.3,1)',fill:'both'}).finished.then(land,land)});
  const wait=calm?0:700+go.length*70;
  if(extra>0){say(`<r>${pl(extra,'persona','persone')}</r> di troppo`,`a ${esc(t.name)}`);setTimeout(()=>{if(S.tables[tid]&&sh?.a!=tid)sheet('table',tid)},wait+500);return}
  setTimeout(()=>{if(!S.tables[tid]||at(tid).length<S.tables[tid].n)return;ring(tid,'ok');const y=G().filter(needs);y.every(chaired)?say('Ora ci stanno','<g>proprio tutti</g>'):say(esc(t.name),'<g>è al completo</g>')},wait);
  toast(`${go.length==1?full(S.guests[go[0]]):go.length+' persone'} → ${t.name}`,'Annulla',()=>act.undo())}
function startPick(ids){const from={};ids.forEach(id=>{const r=document.querySelector(`.g[data-id="${id}"] .av`)?.getBoundingClientRect();if(r)from[id]=r});pick={ids,from};closeSheet();view('sala');$('pickbar').hidden=false;$('tbar').hidden=$('leg').hidden=true;$('pickT').innerHTML=`Dove si ${ids.length==1?'siede':'siedono'} <r>${esc(ids.length==1?S.guests[ids[0]].n||full(S.guests[ids[0]]):ids.length+' persone')}</r>? Tocca un tavolo`;drawRoom()}
function endPick(){pick=null;legend();$('pickbar').hidden=true;$('tbar').hidden=false;drawRoom()}
function doPick(tid){const p=pick;endPick();seat(p.ids.filter(i=>S.guests[i]),tid)}
function newTable(shape='tondo',o={}){
  const[lab,w,h,n]=SH[shape],id='t'+uid(),t={shape,w,h,n,rot:0,heads:true,name:shape=='sposi'?'Sposi':'',...o};if(!t.name){let k=1;while(Object.values(S.tables).some(q=>q.name=='Tavolo '+k))k++;t.name='Tavolo '+k}
  if(t.x==null){const p=spot(t);[t.x,t.y]=p}S.tables[id]=t;return id}
const rectT=t=>{const b=geom(t).b;return[t.x+b[0],t.y+b[1],t.x+b[2],t.y+b[3]]}, rectI=(i,m=30)=>{const a=i.rot*Math.PI/180,w=Math.abs(i.w*Math.cos(a))+Math.abs(i.h*Math.sin(a)),h=Math.abs(i.w*Math.sin(a))+Math.abs(i.h*Math.cos(a));if(i.type=='ingresso')m=120;return[i.x-w/2-m,i.y-h/2-m,i.x+w/2+m,i.y+h/2+m]};
const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3], inside=(r,P)=>[[0,1],[2,1],[2,3],[0,3]].every(([i,j])=>inPoly(r[i],r[j],P))&&!P.some(([x,y])=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]);
function spot(t){const P=E().room.pts,b=bb(P),g=geom(t).b,ob=[...Object.values(S.tables).map(rectT),...Object.values(S.items).map(i=>rectI(i))],z=scene()&&bb(scene().zone[0]),c=z?[(z[0]+z[2])/2,(z[1]+z[3])/2]:[(b[0]+b[2])/2,(b[1]+b[3])/2];let best=c,bd=1e9;
  for(let y=b[1]+40;y<b[3];y+=40)for(let x=b[0]+40;x<b[2];x+=40){const r=[x+g[0]-15,y+g[1]-15,x+g[2]+15,y+g[3]+15],d=Math.hypot(x-c[0],y-c[1]);if(d<bd&&inside(r,P)&&!ob.some(o=>hit(o,r))&&!blocked(r))bd=d,best=[x,y]}return best}
function arrange(mode,quiet){
  const P=E().room.pts,b=bb(P),all=Object.entries(S.tables).map(([id,t])=>({id,t,g:geom(t).b})),mv0=all.filter(q=>q.t.shape!='sposi');if(!mv0.length)return toast('Aggiungi prima qualche tavolo');
  const size=q=>Math.max(q.g[2]-q.g[0],q.g[3]-q.g[1]),med=mv0.map(size).sort((a,b)=>a-b)[mv0.length>>1],mv=mv0.filter(q=>size(q)<=med*1.35),still=all.filter(q=>!mv.includes(q));
  const cw=Math.max(...mv.map(q=>q.g[2]-q.g[0])),ch=Math.max(...mv.map(q=>q.g[3]-q.g[1])),ob=[...still.map(q=>rectT(q.t)),...Object.values(S.items).map(i=>rectI(i))],pi=Object.values(S.items).find(i=>i.type=='pista'),F=pi?[pi.x,pi.y]:[(b[0]+b[2])/2,(b[1]+b[3])/2],Z=mode!='raggiera'&&scene()?.zone,mid=Z?(bb(Z[0])[0]+bb(Z[0])[2])/2:(b[0]+b[2])/2,inZ=q=>Z&&Z.some(z=>[-.4,.4].every(f=>inPoly(q[0]+cw*f,q[1],z))),val=s=>s.length+(Z?Math.min(s.filter(inZ).length,mv.length)*50:0);
  const ok=(x,y)=>{const r=[x-cw/2-12,y-ch/2-12,x+cw/2+12,y+ch/2+12];return inside(r,P)&&!ob.some(o=>hit(o,r))&&!blocked(r)};let best=[];
  for(const gap of Z?[250,160,110,70,45,20,5]:[200,150,120,90,60,40,20,5]){const sets=[];
    if(mode=='raggiera'){for(let a0=0;a0<6;a0++)for(let r0=0;r0<5;r0++){const s=[];for(let r=Math.max(cw,ch)*.8+r0*40;r<4000;r+=Math.max(cw,ch)+gap){const n=Math.floor(2*Math.PI*r/(Math.max(cw,ch)+gap));if(r>Math.hypot(b[2]-b[0],b[3]-b[1]))break;for(let i=0;i<n;i++){const a=(i+a0/6)*2*Math.PI/n,x=F[0]+r*Math.sin(a),y=F[1]-r*Math.cos(a);if(ok(x,y)&&!s.some(q=>Math.hypot(q[0]-x,q[1]-y)<Math.max(cw,ch)+gap*.5))s.push([x,y])}}sets.push(s)}}
    else{const dx=cw+gap,dy=(ch+gap)*(mode=='sfalsata'?.9:1);for(const ox of[0,.5])for(let oy=0;oy<8;oy++){const s=[];let row=0;for(let y=b[1]+ch/2+15+oy*dy/8;y<b[3];y+=dy,row++)for(let i=-20;i<=20;i++){const x=mid+(i+ox+(mode=='sfalsata'&&row%2?.5:0))*dx;if(x>b[0]&&x<b[2]&&ok(x,y))s.push([x,y])}sets.push(s)}}
    const s=sets.reduce((a,c)=>val(c)>val(a)?c:a,[]);if(val(s)>val(best))best=s;if((Z?best.filter(inZ):best).length>=mv.length)break}
  const far=p=>Math.hypot(p[0]-F[0],p[1]-F[1])+(Z&&!inZ(p)?9000:0);best.sort((p,q)=>far(p)-far(q));const use=best.slice(0,mv.length);
  for(const q of mv){if(!use.length)break;let k=0;use.forEach((p,i)=>{if(Math.hypot(p[0]-q.t.x,p[1]-q.t.y)<Math.hypot(use[k][0]-q.t.x,use[k][1]-q.t.y))k=i});const[p]=use.splice(k,1);S.tables[q.id].x=Math.round(p[0]);S.tables[q.id].y=Math.round(p[1])}
  if(quiet)return;commit();closeSheet();fit();const miss=mv.length-Math.min(best.length,mv.length);toast(miss?`${pl(miss,'tavolo non trova','tavoli non trovano')} posto: allarga la sala o togli arredi`:still.some(q=>q.t.shape!='sposi')?'Fatto. I tavoli lunghi sono rimasti dov’erano':'Sala riordinata','Annulla',()=>act.undo())}
function autoSeat(make){
  for(const g of G())if(seated(g)&&!chaired(g))Object.assign(S.guests[g.id],{t:'',k:0});
  const todo=G().filter(g=>!seated(g)&&needs(g));if(!todo.length)return toast('Sono già tutti a tavola');
  const free=()=>Object.entries(S.tables).filter(([,t])=>t.shape!='sposi').map(([id,t])=>{const a=at(id);return{id,f:t.n-a.length,a}}),need=todo.length-free().reduce((s,q)=>s+q.f,0);
  if(need>0&&!make)return toast(`Mancano ${pl(need,'posto','posti')}`,`Aggiungi ${pl(Math.ceil(need/10),'tavolo','tavoli')}`,()=>autoSeat(true));
  if(need>0)for(let i=0;i<Math.ceil(need/10);i++)newTable('tondo');
  const fams={};for(const g of todo)(fams[g.grp+'|'+(g.fam||g.id)]??=[]).push(g);const L=Object.values(fams).sort((a,b)=>cmp(a[0].grp,b[0].grp)||b.length-a.length),plan={};
  const putAll=(ps,tid)=>{const u=new Set(at(tid).map(g=>g.k));let k=0;for(const p of ps){while(u.has(k))k++;u.add(k);S.guests[p.id].t=tid;S.guests[p.id].k=k;(plan[tid]??=[]).push(p.id)}};
  const clash=(ps,a)=>ps.some(p=>a.some(q=>(p.avoid||[]).includes(q.id)||(q.avoid||[]).includes(p.id)));
  for(const ps of L){const sc=q=>(q.a.some(g=>g.fam&&g.fam==ps[0].fam)?200:0)+(q.a.some(g=>g.grp==ps[0].grp)?100:q.a.length?-50:20)-(clash(ps,q.a)?1000:0)-(q.f-ps.length);const c=free().filter(q=>q.f>=ps.length).sort((a,b)=>sc(b)-sc(a))[0];
    if(c)putAll(ps,c.id);else{const r=[...ps];while(r.length){const m=free().filter(q=>q.f>0).sort((a,b)=>(clash(r,a.a)-clash(r,b.a))||b.f-a.f)[0];if(!m)break;putAll(r.splice(0,m.f),m.id)}}}
  const ids=Object.values(plan).flat();if(!calm)ids.forEach(i=>landing.add(i));view('sala');closeSheet();commit();fit();
  ids.forEach((id,i)=>setTimeout(()=>{landing.delete(id);const t=S.guests[id]?.t;if(S.tables[t])views[t]?.set(S.tables[t],at(t))},calm?0:350+i*45));toast(`${pl(ids.length,'persona sistemata','persone sistemate')}, famiglie vicine`,'Annulla',()=>act.undo())}

/* ───────── lista ───────── */
let by=store.get('tavoli.by')||'fam',todo=false,wait=false,kindF='',shut=new Set(store.get('tavoli.chiusi')||[]);if(!['fam','az','tab'].includes(by))by='fam';
const KF={adulti:['Solo adulti',g=>g.kind=='adulto'||!isStaff(g)&&!isKid(g)],bambini:['Solo bambini',isKid],staff:['Solo staff',isStaff]};
const count=L=>({a:L.filter(KF.adulti[1]).length,b:L.filter(isKid).length,s:L.filter(isStaff).length}),counts=L=>{const c=count(L);return[c.a&&pl(c.a,'adulto','adulti'),c.b&&pl(c.b,'bambino','bambini'),c.s&&c.s+' staff'].filter(Boolean).join(' · ')};
const setsOf=L=>{const M=new Map([...E().groups.map(g=>[g.id,[]]),['',[]],['staff',[]]]);for(const g of L)M.get(setOf(g)).push(g);return[...M].filter(x=>x[1].length).map(([id,v])=>{const F=new Map();for(const g of v)F.has(g.fam||'')?F.get(g.fam||'').push(g):F.set(g.fam||'',[g]);return{id,v,name:id=='staff'?'Staff':grp(id)?.name||'Senza gruppo',col:id=='staff'?STAFF:baseCol(id),fams:[...F].sort((a,b)=>!a[0]-!b[0]||cmp(famName(a[0]),famName(b[0])))}})};
const famLab=(f,id)=>f?famName(f):id=='staff'?'Altro staff':'Senza famiglia', tabsOf=v=>{const T=[...new Set(v.map(g=>S.tables[g.t]?.name||''))].sort(cmp);return T.length==1&&!T[0]?'da sistemare':T.map(t=>t||'qualcuno da sistemare').join(', ')};
function render(){
  if(!E())return;palette();const ev=E(),gs=G(),yes=gs.filter(needs),on=yes.filter(chaired).length;
  $('ttl').textContent=ev.name||'Tavoli e invitati';$('pTxt').textContent=yes.length?`${on} di ${yes.length} seduti`:'Ancora nessun invitato';$('pBar').style.width=(yes.length?on/yes.length*100:0)+'%';
  $('demo').hidden=!demo;$('bUndo').disabled=!undoS.length;$('bRedo').disabled=!redoS.length;saveTxt();
  for(const i of sel)if(!S.guests[i])sel.delete(i);renderList(gs);renderTabs();renderSum(gs);drawRoom();legend();
  if(sh){if((sh.k=='table'&&!S.tables[sh.a])||(sh.k=='item'&&!S.items[sh.a])||(sh.k=='guest'&&!S.guests[sh.a])||(sh.k=='bulk'&&!sh.a.some(i=>S.guests[i])))closeSheet();else sh.up?.()}}
function renderList(gs=G()){
  const q=$('q').value.trim().toLowerCase(),nT=gs.filter(g=>!seated(g)&&needs(g)).length,nW=gs.filter(g=>g.rsvp=='attesa').length;
  $('cTodo').textContent=`Da sistemare · ${nT}`;$('cWait').textContent=`In attesa di risposta · ${nW}`;$('cTodo').setAttribute('aria-pressed',todo);$('cWait').setAttribute('aria-pressed',wait);
  for(const b of $('by').children)b.setAttribute('aria-pressed',b.dataset.v==by);
  let L=gs;$('cKind').hidden=!kindF;if(kindF){$('cKind').textContent=KF[kindF][0]+' ×';L=L.filter(KF[kindF][1])}if(todo)L=L.filter(g=>!seated(g)&&needs(g));if(wait)L=L.filter(g=>g.rsvp=='attesa');if(q)L=L.filter(g=>[full(g),g.n+' '+g.s,g.fam,g.note,g.diet,grp(g.grp)?.name,S.tables[g.t]?.name].join(' ').toLowerCase().includes(q));
  L.sort((a,b)=>cmp(a.s,b.s)||cmp(a.n,b.n));
  const selB=v=>`<button data-act="selG" data-ids="${v.map(g=>esc(g.id)).join(',')}">${v.every(g=>sel.has(g.id))?'Deseleziona':'Seleziona'}</button>`,row=g=>{
    const x=[by!='fam'&&g.fam&&famName(g.fam),by!='fam'&&(isStaff(g)?'Staff':grp(g.grp)?.name),g.kind=='bambino'?'bambino':g.kind=='seggiolone'?'seggiolone':'',g.diet,g.rsvp=='si'&&'confermato',g.rsvp=='no'&&'non viene'].filter(Boolean).join(' · ');
    return`<div class="g${sel.has(g.id)?' sel':''}${g.rsvp=='no'?' no':''}" data-id="${esc(g.id)}"><button class="pick" data-act="tog" aria-pressed="${sel.has(g.id)}">${avHTML(g)}<span><span class="nm">${esc(full(g))}</span>${seated(g)&&by!='tab'?`<small class="to${chaired(g)?'':' red'}">${esc(S.tables[g.t].name)}${chaired(g)?', posto '+(g.k+1):' · senza sedia'}</small>`:''}${x?`<small>${esc(x)}</small>`:''}</span></button><button class="ed" data-act="guest" aria-label="Modifica ${esc(full(g))}">›</button></div>`};
  let out='';if(by=='fam')out=setsOf(L).map(q=>{const no=shut.has(q.id)&&!$('q').value;return`<section class="set" style="--c:${q.col}"><div class="sh2"><button data-act="shut" data-v="${esc(q.id)}" aria-expanded="${!no}"><b>${esc(q.name)}</b><small>${counts(q.v)}${q.fams.length>1?' · '+q.fams.length+(q.id=='staff'?' squadre':' famiglie'):''}</small></button>${selB(q.v)}</div>${no?'':q.fams.map(([f,v])=>`<div class="fam"><div class="fh"><i style="background:${gcol(v[0])}"></i><button data-act="famEd" data-ids="${v.map(g=>esc(g.id)).join(',')}"><b>${esc(famLab(f,q.id))}</b><small>${v.length} · ${esc(tabsOf(v))}</small></button>${selB(v)}</div>${v.map(row).join('')}</div>`).join('')}</section>`}).join('');
  else{const kf=by=='az'?g=>(g.s||g.n||'?')[0].toUpperCase():g=>S.tables[g.t]?.name||'Da sistemare',m=new Map();for(const g of L){const k=kf(g);m.has(k)||m.set(k,[]);m.get(k).push(g)}const last=k=>by=='tab'&&k=='Da sistemare'?-1:0;
    out=[...m].sort((a,b)=>last(a[0])-last(b[0])||cmp(a[0],b[0])).map(([k,v])=>`<div class="gh"><b>${esc(k)}</b><small>${by=='tab'?counts(v):v.length}</small>${selB(v)}</div>`+v.map(row).join('')).join('')}
  $('rows').innerHTML=out
    ||(gs.length?`<div class="empty">${todo&&!q?'Tutti hanno un posto.':'Nessun invitato corrisponde.'}</div>`:`<div class="empty"><span>Parti da una famiglia, oppure incolla l’elenco che hai già in Excel o nelle note.</span><button class="btn main" data-act="addFam">Aggiungi una famiglia</button><button class="btn" data-act="paste">Incolla lista</button></div>`);
  $('sel').hidden=!sel.size;$('selN').textContent=pl(sel.size,'scelto','scelti');}
// riepilogo: quanti siamo, divisi per tipo, gruppo e famiglia
let sumOk=false;
function renderSum(gs=G()){const L=gs.filter(g=>g.rsvp!='no'&&(!sumOk||g.rsvp=='si')),c=count(L),seg=L.filter(g=>g.kind=='seggiolone').length,tot=L.length,ok=gs.filter(g=>g.rsvp=='si').length,wt=gs.filter(g=>g.rsvp=='attesa').length,no=gs.filter(g=>g.rsvp=='no').length,Q=setsOf(L),diet={};for(const g of L)if(g.diet){const k=g.diet.trim().toLowerCase();(diet[k]??=[]).push(g)}
  const tile=(k,n,l,x)=>`<button data-act="kind" data-v="${k}" class="k-${k}"><b>${n}</b><span>${l}</span><small>${x}</small></button>`;
  $('sumB').innerHTML=`<div class="seg"><button data-act="sumOk" data-v="" aria-pressed="${!sumOk}">Tutti gli invitati</button><button data-act="sumOk" data-v="1" aria-pressed="${sumOk}">Solo confermati</button></div>
  <div class="tiles">${tile('adulti',c.a,c.a==1?'Adulto':'Adulti','')}${tile('bambini',c.b,c.b==1?'Bambino':'Bambini',seg?`${seg} con seggiolone`:'')}${tile('staff',c.s,'Staff','')}</div>
  <div class="tot"><span>In tutto</span><b>${pl(tot,'persona','persone')}</b></div>
  <p class="hint" style="text-align:left;margin:0">${sumOk?'Conta solo chi ha confermato.':`${pl(ok,'confermato','confermati')}, ${wt} in attesa di risposta${no?`, ${no} non ${no==1?'viene':'vengono'} (esclus${no==1?'o':'i'} dal conto)`:''}.`}</p>
  ${Q.map(q=>{const F=Math.max(...q.fams.map(f=>f[1].length));return`<section class="set" style="--c:${q.col}"><div class="sh2"><button data-act="goSet" data-v="${esc(q.id)}"><b>${esc(q.name)}</b><small>${counts(q.v)}</small></button><strong>${q.v.length}</strong></div>${q.fams.map(([f,v])=>`<button class="fr" data-act="famEd" data-ids="${v.map(g=>esc(g.id)).join(',')}"><span class="fn">${esc(famLab(f,q.id))}</span><span class="dots">${[...v].sort((a,b)=>isKid(a)-isKid(b)).map(avHTML).join('')}</span><em>${v.length}</em></button>`).join('')}</section>`}).join('')||`<div class="empty">${sumOk?'Nessuno ha ancora confermato. Quando arriva una risposta, apri la famiglia e segnala.':'La lista è ancora vuota.'}</div>`}
  ${Object.keys(diet).length?`<div><div class="gh"><b>Diete e allergie</b></div>${Object.values(diet).map(v=>`<div class="li"><span>${esc(v[0].diet)}<small>${v.map(g=>esc(full(g))).join(', ')}</small></span><em>${v.length}</em></div>`).join('')}</div>`:''}
  <div class="row"><button class="btn main" data-act="addStaff">Aggiungi staff</button><button class="btn" data-act="sumCopy">Copia il riepilogo</button></div>`}
const sumTxt=()=>{const L=G().filter(g=>g.rsvp!='no'),c=count(L);return`${E().name}\nAdulti: ${c.a}\nBambini: ${c.b}\nStaff: ${c.s}\nIn tutto: ${L.length}\n\n`+setsOf(L).map(q=>`${q.name}: ${q.v.length} (${counts(q.v)})\n`+q.fams.map(([f,v])=>`- ${famLab(f,q.id)}: ${v.length} (${v.map(g=>g.n||g.s).join(', ')})`).join('\n')).join('\n\n')};
function legend(){const Q=setsOf(G().filter(seated));if(hl!=null&&!Q.some(q=>q.id==hl))hl=null;$('leg').hidden=!Q.length||!!pick;$('leg').innerHTML=Q.map(q=>`<button data-act="hl" data-v="${esc(q.id)}" aria-pressed="${hl===q.id}"><i style="background:${q.col}"></i>${esc(q.name)} <b>${q.v.length}</b></button>`).join('')}

/* ───────── schede ───────── */
let sh=null;
function sheet(k,a){sh={k,a};selT=k=='table'?a:null;selI=k=='item'?a:null;editRoom=k=='room';const d=SHEETS[k](a);$('shT').textContent=d.t;$('shB').innerHTML=d.h;$('shB').scrollTop=0;$('sheet').hidden=false;document.body.classList.add('open');sh.up=d.up;d.up?.(true);drawRoom();if(k=='table')requestAnimationFrame(()=>focusT(S.tables[a]));if(k=='room'){view('sala');requestAnimationFrame(()=>fit())}}
function closeSheet(){if(!sh)return;clearTimeout(elbow.t);const k=sh.k;sh=null;selT=selI=null;editRoom=false;$('sheet').hidden=true;document.body.classList.remove('open');drawRoom();if(k=='room'||k=='table')fit()}
const opt=(L,v)=>L.map(([a,b])=>`<option value="${esc(a)}"${a==v?' selected':''}>${esc(b)}</option>`).join(''),gOpt=v=>opt([...E().groups.map(g=>[g.id,g.name]),['','Nessun gruppo']],v);
const step=(l,k,v,u='')=>`<div class="st"><span>${l}</span><div><button data-act="st" data-k="${k}" data-d="-1" aria-label="${l}: meno">−</button><output>${v}${u}</output><button data-act="st" data-k="${k}" data-d="1" aria-label="${l}: più">+</button></div></div>`;
const icon=k=>{const t={shape:k,w:SH[k][1],h:SH[k][2],rot:0},o=shape(t).o,b=bb(o),s=Math.min(40/(b[2]-b[0]),28/(b[3]-b[1]));return`<svg viewBox="-22 -15 44 30"><path d="${d2(o.map(([x,y])=>[(x-(b[0]+b[2])/2)*s,(y-(b[1]+b[3])/2)*s]))}"/></svg>`};
const KIND=[['adulto','Adulto'],['bambino','Bambino'],['seggiolone','Bimbo con seggiolone'],['staff','Staff']],RS=[['si','Ha confermato'],['attesa','In attesa di risposta'],['no','Non viene']];
const SHEETS={
  table(id){const t=S.tables[id];return{t:'',h:`<div class="scene"><p class="say" id="dS" aria-live="polite"></p><svg class="draw near" id="dw"></svg><p id="dH" class="hint"></p></div><div id="tA" class="fixes"></div><label>Nome del tavolo<input id="tN" class="serif" value="${esc(t.name)}" maxlength="40"></label><div id="tD" style="display:grid;gap:16px"></div>`,up(first){
    const t=S.tables[id];if(!t)return;const s=$('dw'),ps=at(id),c=capOf(t),m=ps.filter(g=>g.k>=t.n).length,need=Math.max(t.n,ps.length);if(first){sh.v=new TableView(s);$('dH').textContent=HINT}$('dH').hidden=!ps.length;$('shT').textContent=t.name;
    sh.v.set(t,ps);sh.v.lab.textContent='';frame(first);measure(t,m);
    if(document.activeElement!=$('tN'))$('tN').value=t.name;
    const tight=sh.v.geo.seats.find(q=>q.tight);speak($('dS'),...(m?['Questo tavolo',`non basta per <r>${ps.length}</r>`]:tight?[`In ${t.n} avete`,`<r>${Math.round(tight.per)} cm</r> a testa`]:!ps.length?['Chi si siede',`a <o>${esc(t.name)}</o>?`]:ps.length<t.n?[`${pl(ps.length,'persona seduta','persone sedute')},`,`<o>${pl(t.n-ps.length,'posto libero','posti liberi')}</o>`]:['Qui ci stanno',`<g>tutti e ${ps.length}</g>`]));
    const big={...t,n:need};grown(big);const bk=st([t.shape,t.w,t.h,t.n,t.heads,ps.length]);if($('tA').dataset.k!=bk){$('tA').dataset.k=bk;$('tA').innerHTML=need>c?`<div class="cmp"><div>${mini({...t,n:c||1})}<b>comodi in ${c}</b><small>${dim(t)}</small></div><button data-act="grow">${mini(big,'ok')}<b class="gr2">comodi in ${need}</b><small>${dim(big)}</small></button></div><div class="row">${m?`<button class="btn main" data-act="grow">Tavolo più grande</button><button class="btn" data-act="squeeze">Stringetevi</button><button class="btn bad" data-act="offW">Togli ${m==1?'chi avanza':'i '+m+' in più'}</button>`:`<button class="btn main" data-act="grow">Tavolo più grande</button>${t.n>1?'<button class="btn" data-act="elbow">Guarda da vicino</button>':''}`}</div><p class="hint" style="text-align:left">Chiedi alla location quali misure ha davvero.</p>`:''}
    const bx=['ovale','quadro','rett','imperiale','ferro','sposi'].includes(t.shape),same=['tondo','quadro'].includes(t.shape),bad=new Set();for(const a of ps)for(const o of a.avoid||[])if(ps.some(q=>q.id==o)){bad.add(a.id);bad.add(o)}
    const row=Array.from({length:t.n},(_,k)=>ps.find(g=>g.k==k)||k).concat(ps.filter(g=>g.k>=t.n));
    $('tD').innerHTML=`<div class="shapes strip">${Object.keys(SH).map(k=>`<button data-act="shape" data-v="${k}" aria-pressed="${k==t.shape}">${icon(k)}${SH[k][0]}</button>`).join('')}</div>
    <div style="display:grid;gap:8px">${step('Posti','n',t.n)}${step(t.shape=='tondo'?'Diametro':same?'Lato':'Lunghezza','w',t.w,' cm')}${bx&&!same?step(t.shape=='ferro'?'Profondità':'Larghezza','h',t.h,' cm'):''}${t.shape!='tondo'?step('Rotazione','rot',num(t.rot),'°'):''}</div>
    ${['quadro','rett','imperiale'].includes(t.shape)?`<button class="chip" style="justify-self:start" data-act="heads" aria-pressed="${t.heads!==false}">Posti a capotavola</button>`:''}
    <div><div class="cntr${m?' red':''}"><b>${ps.length} di ${t.n} seduti</b><b>${m?m+' di troppo':ps.length<t.n?`${t.n-ps.length} liberi`:'<span class="gr2">completo</span>'}</b></div><i class="bar${m?' red':ps.length==t.n?' ok':''}"><b style="width:${Math.min(100,ps.length/t.n*100)}%"></b></i>
    ${ps.length<t.n?'<button class="btn" style="margin:10px 0 2px;width:100%" data-act="fill">Aggiungi più persone insieme</button>':''}
    ${row.map(g=>typeof g=='number'?`<button class="li emp" data-act="fillK" data-v="${g}"><i></i><span>Posto libero</span><em>${g+1}</em></button>`:`<div class="li">${avHTML(g)}<span>${esc(full(g))}<small${bad.has(g.id)?' class="red"':''}>${esc([bad.has(g.id)&&'da separare',g.diet,g.kind!='adulto'&&g.kind].filter(Boolean).join(' · '))}</small></span><button data-act="off" data-id="${esc(g.id)}" aria-label="Togli ${esc(full(g))} dal tavolo">×</button><em${g.k>=t.n?' class="red"':''}>${g.k>=t.n?'Senza sedia':g.k+1}</em></div>`).join('')}</div>
    <div class="row"><button class="btn" data-act="dup">Duplica</button><button class="btn bad" data-act="delT">Elimina tavolo</button></div>`}}},
  fill(tid){const chosen=new Set(),fk=fillK;fillK=null;sh.c=chosen;sh.fk=fk;return{t:fk!=null?`Chi si siede al posto ${fk+1}?`:'Chi si siede qui?',h:`<input id="fQ" type="search" placeholder="Cerca" aria-label="Cerca"><div id="fL"></div><div ${fk!=null?'hidden ':''}style="position:sticky;bottom:-24px;padding:10px 0;background:var(--card)"><button class="btn main" style="width:100%" data-act="fillOk" id="fB"></button></div>`,up(){const t=S.tables[tid];if(!t)return closeSheet();const q=$('fQ').value.toLowerCase(),L=G().filter(g=>!seated(g)&&g.rsvp!='no'&&(full(g)+' '+g.fam).toLowerCase().includes(q)).sort((a,b)=>cmp(a.fam,b.fam)||cmp(a.n,b.n));let f=null;
    $('fL').innerHTML=L.map(g=>(g.fam!=f?(f=g.fam,`<div class="gh"><b>${esc(f||'Senza famiglia')}</b>${fk!=null?'':`<button data-act="fillF" data-v="${esc(f)}">Tutti</button>`}</div>`):'')+`<div class="g${chosen.has(g.id)?' sel':''}" data-id="${esc(g.id)}"><button class="pick" data-act="fillT">${avHTML(g)}<span class="nm">${esc(full(g))}</span></button></div>`).join('')||'<p>Non c’è nessuno da sistemare.</p>';
    const fr=t.n-at(tid).length;$('fB').textContent=chosen.size?`Fai sedere ${chosen.size} (liberi ${fr})`:`${pl(fr,'posto libero','posti liberi')} a ${t.name}`;$('fB').disabled=!chosen.size}}},
  addTable(){return{t:'Nuovo tavolo',h:`<div class="shapes">${Object.keys(SH).map(k=>`<button data-act="mkT" data-v="${k}">${icon(k)}${SH[k][0]}</button>`).join('')}</div><label>Quanti ne aggiungo?<input id="mN" type="number" inputmode="numeric" min="1" max="40" value="1"></label><div class="note">Tocca una forma per aggiungerla. Posti, misure e nome si cambiano toccando il tavolo.</div>`}},
  items(){return{t:'Arredi della sala',h:`<div class="shapes">${Object.keys(IT).map(k=>`<button data-act="mkI" data-v="${k}"><svg viewBox="-22 -15 44 30">${ROUND[k]?'<circle r="12"/>':(()=>{const s=Math.min(40/IT[k][1],26/IT[k][2]);return`<rect x="${-IT[k][1]*s/2}" y="${-IT[k][2]*s/2}" width="${IT[k][1]*s}" height="${IT[k][2]*s}" rx="2"/>`})()}</svg>${IT[k][0]}</button>`).join('')}</div>`}},
  item(id){const i=S.items[id];return{t:IT[i.type]?.[0]||'Arredo',h:`<label>Etichetta<input id="iN" value="${esc(i.name||'')}" placeholder="${esc(IT[i.type]?.[0])}" maxlength="40"></label><div id="iD" style="display:grid;gap:8px"></div><div class="row"><button class="btn bad" data-act="delI">Elimina</button></div>`,up(){const i=S.items[id];$('iD').innerHTML=step(ROUND[i.type]?'Diametro':'Larghezza','iw',i.w,' cm')+(ROUND[i.type]?'':step('Profondità','ih',i.h,' cm')+step('Rotazione','irot',i.rot,'°'))}}},
  room(){return{t:'Forma della sala',h:`<div id="rD" style="display:grid;gap:14px"></div><div class="note">Trascina i punti gialli per spostare gli angoli e quelli bianchi per crearne di nuovi. Tocca un angolo per toglierlo.</div><button class="btn main" data-act="close">Fatto</button>`,up(){const r=E().room,b=bb(r.pts);$('rD').innerHTML=`<button class="loc" data-act="loc" data-v="casale" aria-pressed="${r.scene=='casale'}"><svg viewBox="-60 -60 ${bb(SCENES.casale.pts)[2]+120} ${bb(SCENES.casale.pts)[3]+120}"><path d="${d2(SCENES.casale.pts)}"/>${SCENES.casale.front.filter(o=>o.l&&o.k!='gazebo').map(o=>`<path class="${o.k}" d="${d2(o.p)}"/>`).join('')}</svg><span><b>Casale degli Aranci</b><small>Terrazza esterna con piscina e pergola, Calatafimi-Segesta</small></span></button><div class="shapes">${Object.keys(ROOMS).map(k=>`<button data-act="rPre" data-v="${k}" aria-pressed="${k==r.preset}"><svg viewBox="-22 -15 44 30"><path d="${d2(ROOMS[k][1].map(([x,y])=>[x*36-18,y*28-14]))}"/></svg>${ROOMS[k][0]}</button>`).join('')}</div><div style="display:grid;gap:8px"${r.scene?' hidden':''}>${step('Larghezza','rw',((b[2]-b[0])/100).toLocaleString('it'),' m')}${step('Lunghezza','rh',((b[3]-b[1])/100).toLocaleString('it'),' m')}</div>`}}},
  arr(){return{t:'Riordina i tavoli',h:`<div class="menu"><button class="m" data-act="arrGo" data-v="griglia">A griglia<small>File e colonne allineate</small></button><button class="m" data-act="arrGo" data-v="sfalsata">Sfalsata<small>File alternate, si passa meglio</small></button><button class="m" data-act="arrGo" data-v="raggiera">A raggiera<small>Attorno alla pista da ballo, o al centro della sala</small></button></div><div class="note">Il tavolo degli sposi, gli arredi e i tavoli molto lunghi restano dove li hai messi.</div>`}},
  fam(a){const f=a=='staff';return{t:f?'Aggiungi staff':'Aggiungi invitati',h:`<div class="seg"><button data-act="addMode" data-v="" aria-pressed="${!f}">Famiglia</button><button data-act="addMode" data-v="staff" aria-pressed="${f}">Staff</button></div><label>${f?'Ruolo o ditta':'Cognome della famiglia'}<input id="fS" autocomplete="off"${f?' placeholder="Per esempio: Fotografo, Musica, Animazione"':''}></label>${f?'<div class="note">Lo staff ha un conto a parte: non entra tra i posti da sistemare, ma puoi farlo sedere se mangia in sala.</div>':`<label>Gruppo<select id="fG">${gOpt(E().groups[0]?.id)}</select></label>`}<label>${f?'Presenza':'Risposta all’invito'}<select id="fR">${opt(RS,f?'si':'attesa')}</select></label><div id="fM" style="display:grid;gap:12px"></div><div class="row"><button class="btn" data-act="memAdd">Un’altra persona</button><button class="btn main" data-act="famOk">Aggiungi alla lista</button></div>`,up(first){if(first){act.memAdd();act.memAdd()}}}},
  bulk(ids){const L=ids.map(i=>S.guests[i]).filter(Boolean),same=k=>L.every(g=>(g[k]||'')==(L[0]?.[k]||''))?L[0]?.[k]||'':null,f=same('fam'),keep=['*','Lascia com’è'],sf=L.every(isStaff);return{t:f&&L.length==G().filter(g=>g.fam==f&&g.grp==L[0].grp).length?famName(f):pl(L.length,'persona scelta','persone scelte'),h:`<div class="who2">${L.map(g=>`<span>${avHTML({id:'',...g})}${esc(g.n||g.s)}</span>`).join('')}</div><label>${sf?'Ruolo o ditta':'Famiglia'}<input id="bF" value="${esc(f??'')}" placeholder="${f==null?'Diverse: lascia vuoto per non cambiare':''}" list="fams"><datalist id="fams">${[...new Set(G().map(q=>q.fam))].filter(Boolean).map(f=>`<option value="${esc(f)}">`).join('')}</datalist></label><label>Gruppo<select id="bG">${opt([keep,...E().groups.map(g=>[g.id,g.name]),['','Nessun gruppo']],same('grp')??'*')}</select></label><div class="two"><label>Chi sono<select id="bK">${opt([keep,...KIND],same('kind')??'*')}</select></label><label>Invito<select id="bR">${opt([keep,...RS],same('rsvp')??'*')}</select></label></div><div class="row"><button class="btn main" data-act="bulkOk">Salva</button><button class="btn" data-act="bulkSeat">Fai sedere</button>${L.some(seated)?'<button class="btn" data-act="bulkOff">Alza dal tavolo</button>':''}</div>`}},
  paste(){return{t:'Incolla la lista',h:`<label>Una persona per riga<textarea id="pT" placeholder="Rossi Mario; Famiglia Rossi; Amici&#10;Rossi Anna; Famiglia Rossi; Amici&#10;De Luca Marta"></textarea></label><label>Ordine dei nomi<select id="pO"><option value="sn">Cognome Nome</option><option value="ns">Nome Cognome</option></select></label><div class="note" id="pP">Copia le colonne da Excel o Google Fogli (cognome, nome, famiglia, gruppo), oppure scrivi i campi separati da punto e virgola.</div><div class="row"><button class="btn" data-act="pFile">Scegli un file CSV</button><button class="btn main" data-act="pasteOk">Aggiungi</button></div>`}},
  guest(id){const g=S.guests[id];return{t:full(g)||'Invitato',h:`<div class="two"><label>Cognome<input id="eS" value="${esc(g.s)}"></label><label>Nome<input id="eN" value="${esc(g.n)}"></label></div><label>Famiglia, o ruolo se è staff<input id="eF" value="${esc(g.fam)}" list="fams"><datalist id="fams">${[...new Set(G().map(q=>q.fam))].filter(Boolean).map(f=>`<option value="${esc(f)}">`).join('')}</datalist></label><label>Gruppo<select id="eG">${gOpt(g.grp)}</select></label><div class="two"><label>Chi è<select id="eK">${opt(KIND,g.kind)}</select></label><label>Invito<select id="eR">${opt(RS,g.rsvp)}</select></label></div><label>Dieta o allergie<input id="eD" value="${esc(g.diet)}"></label><label>Nota<input id="eO" value="${esc(g.note)}"></label><label>Meglio non allo stesso tavolo di<select id="eA">${opt([['','Nessuno in particolare'],...G().filter(q=>q.id!=id).sort((a,b)=>cmp(full(a),full(b))).map(q=>[q.id,full(q)])],g.avoid?.[0]||'')}</select></label><div class="row"><button class="btn main" data-act="gOk">Salva</button><button class="btn" data-act="gSeat">Fai sedere</button><button class="btn bad" data-act="gDel">Elimina</button></div>`}},
  menu(){const K=window.tavoliCloud;return{t:'Altro',h:`<div class="menu">${K?`<button class="m" data-act="open" data-v="diario">Ultime modifiche<small>Chi ha cambiato cosa, e quando</small></button><button class="m" data-act="link">Copia il link segreto<small>Chi lo riceve può vedere e modificare tutto</small></button><button class="m" data-act="chi">Il tuo nome: ${esc(K.nome())}<small>Tocca per cambiarlo</small></button>`:''}<button class="m" data-act="open" data-v="versions">Versioni della sala<small>Salva una disposizione e provane un’altra</small></button><button class="m" data-act="open" data-v="event">Evento e gruppi<small>Nome, data, gruppi e colori</small></button><button class="m" data-act="copy">Copia l’elenco per tavolo<small>Da incollare in WhatsApp o in un’email</small></button>${dl?`<button class="m" data-act="png">Scarica la pianta<small>Immagine PNG con tavoli e nomi, per la location</small></button><button class="m" data-act="csv">Scarica l’elenco<small>File CSV per Excel, con diete e note</small></button><button class="m" data-act="bak">Scarica una copia di sicurezza<small>Tutto il lavoro in un file</small></button>`:''}<button class="m" data-act="res">Riapri una copia di sicurezza<small>Sostituisce quello che c’è ora</small></button></div>`}},
  diario(){return{t:'Ultime modifiche',h:'<div id="dL"><p>Carico…</p></div>',up(first){if(!first)return;window.tavoliCloud.diario().then(L=>{if(!$('dL'))return;let day='';$('dL').innerHTML=diaryRows(L).map(x=>{const d=new Date(x.q),k=d.toLocaleDateString('it',{weekday:'long',day:'numeric',month:'long'}),hd=k!=day?`<div class="gh"><b>${esc(day=k)}</b></div>`:'';return hd+`<div class="li"><span>${esc(x.t)}<small>${esc(x.c||'Qualcuno')}, ${d.toLocaleTimeString('it',{hour:'2-digit',minute:'2-digit'})}</small></span></div>`}).join('')||'<p>Ancora nessuna modifica.</p>'},()=>{if($('dL'))$('dL').textContent='Non riesco a leggere le modifiche. Controlla la connessione.'})}}},
  versions(){return{t:'Versioni della sala',h:`<div class="row" style="flex-wrap:nowrap"><input id="vN" placeholder="Per esempio: pioggia, tutto dentro" aria-label="Nome della versione" maxlength="60"><button class="btn main" data-act="vSave">Salva ora</button></div><div id="vL"></div>`,up(){$('vL').innerHTML=Object.entries(S.versions).sort((a,b)=>b[1].ts-a[1].ts).map(([id,v])=>`<div class="li"><span>${esc(v.name)}<small>${esc(new Date(num(v.ts)).toLocaleString('it',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}))}</small></span><button data-act="vLoad" data-id="${esc(id)}" style="font-weight:700;color:var(--blue2)">Apri</button><button data-act="vDel" data-id="${esc(id)}" aria-label="Elimina ${esc(v.name)}">×</button></div>`).join('')||'<div class="note">Una versione conserva forma della sala, arredi, tavoli e chi siede dove. La lista degli invitati resta una sola.</div>'}}},
  event(){const e=E();return{t:'Evento e gruppi',h:`<label>Nome<input id="vE" value="${esc(e.name)}" maxlength="60"></label><label>Data<input id="vD" type="date" value="${esc(e.date)}"></label><div><b>Gruppi</b><div id="gL" style="display:grid;gap:8px;margin-top:8px">${e.groups.map(grow).join('')}</div></div><div class="row"><button class="btn" data-act="gNew">Un altro gruppo</button><button class="btn main" data-act="evOk">Salva</button></div>`}}
};
const grow=g=>`<div class="row gr" data-id="${esc(g.id)}" style="flex-wrap:nowrap"><input type="color" value="${esc(g.color)}" aria-label="Colore" style="width:52px;padding:4px;flex:none"><input value="${esc(g.name)}" aria-label="Nome del gruppo" maxlength="40"><button class="x" data-act="gX" aria-label="Togli gruppo" style="width:44px;height:44px;flex:none;font-size:24px">×</button></div>`;

/* ───────── effetti del disegno ───────── */
const speak=(p,a,b)=>{const h=`<span>${a}</span><span>${b}</span>`;if(p.dataset.h==h)return;p.dataset.h=h;p.innerHTML=h};
let sayT=0;function say(a,b){const p=$('say');if(innerWidth<900&&document.body.dataset.view!='sala')return;p.hidden=false;p.dataset.h='';speak(p.firstElementChild,a,b);clearTimeout(sayT);sayT=setTimeout(()=>p.hidden=true,2600)}
function ring(id,c){const v=views[id];if(!v||calm)return;const b=v.geo.b,q=el('ellipse',{class:'ring '+c,cx:(b[0]+b[2])/2,cy:(b[1]+b[3])/2,rx:(b[2]-b[0])/2+26,ry:(b[3]-b[1])/2+26},v.g);q.animate([{opacity:0,strokeWidth:60},{opacity:1,strokeWidth:15,offset:.18},{opacity:1,strokeWidth:15,offset:.8},{opacity:0,strokeWidth:15}],{duration:2600,easing:'ease-out'}).finished.then(()=>q.remove(),()=>q.remove())}
const toTop=()=>$('shB').scrollTo({top:0,behavior:calm?'auto':'smooth'});
const cheer=id=>{if(at(id).length>=S.tables[id]?.n)setTimeout(()=>ring(id,'ok'),300)};
const grown=t=>{for(let i=0;i<300&&capOf(t)<t.n;i++){t.w+=10;if(['tondo','quadro'].includes(t.shape))t.h=t.w}}, dim=t=>t.shape=='tondo'?t.w+' cm':t.w+' × '+t.h+' cm';
function mini(t,c=''){const g=geom(t),b=g.b,p=12;return`<svg class="mini ${c}" viewBox="${b[0]-p} ${b[1]-p} ${b[2]-b[0]+2*p} ${b[3]-b[1]+2*p}">${g.seats.map(s=>`<g transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.a.toFixed(1)})"><rect x="-20" y="-52" width="40" height="41" rx="9"/><path d="M-21-55Q0-66 21-55" class="bk"/></g>`).join('')}<path d="${d2(g.o)}"/>${g.seats.map(s=>`<circle cx="${(s.x-s.nx*20).toFixed(1)}" cy="${(s.y-s.ny*20).toFixed(1)}" r="11"/>`).join('')}</svg>`}
function frame(now){const s=$('dw'),v=sh.v,b=v.geo.b,p=36,T=[b[0]-p,b[1]-p,b[2]-b[0]+2*p,b[3]-b[1]+2*p];if(v.geo.seats.some(q=>q.tight)){T[0]-=26;T[1]-=26;T[2]+=52;T[3]+=52}sh.box=T;const k=T.join();if(sh.fk2==k)return;sh.fk2=k;zoomTo(T,now?0:900,.4)}
function zoomTo(T,ms,dl=0){const s=$('dw'),set=q=>{s.setAttribute('viewBox',q.map(v=>v.toFixed(1)).join(' '));const u=Math.max(q[2]/340,q[3]/250);s.style.setProperty('--fs',14.5*u);s.style.setProperty('--fn',clamp(12.5*u,7,24));s.classList.toggle('near',u<2.1)};live.delete(zoomTo.a);const A=s.getAttribute('viewBox')?.split(' ').map(Number);if(!A||!ms||calm)return set(T);
  run(zoomTo.a={ms,step:p=>{if(!$('dw'))return;const e=out(clamp((p-dl)/(1-dl),0,1));set(A.map((a,i)=>a+(T[i]-a)*e))}})}
function measure(t,m){ // quota dorata sul tavolo e, se si sta stretti, i centimetri a testa
  const v=sh.v,g=v.geo,k=st([t.shape,t.w,t.h,t.n,t.rot,t.heads,m]);v.cnt.textContent=['ferro','serpe'].includes(t.shape)?'':t.w+' cm';if(sh.mk==k)return;sh.mk=k;const x=t.w/2-4,a=num(t.rot),q=[...g.seats].reverse().find(s=>s.tight);let h='';
  if(!['ferro','serpe'].includes(t.shape))h+=`<g transform="rotate(${a})"><path class="dimn" d="M${-x} 0H${x}M${-x+9}-6L${-x} 0L${-x+9} 6M${x-9}-6L${x} 0L${x-9} 6"/></g>`;
  if(q){const w=q.per/2,tx=-q.ny,ty=q.nx,P=(o,i)=>[(q.x+q.nx*o+tx*i).toFixed(1),(q.y+q.ny*o+ty*i).toFixed(1)].join(' ');if(['tondo','ovale'].includes(t.shape))h+=`<path class="wedge" d="M0 0L${P(0,-w)}L${P(0,w)}Z"/>`;h+=`<g class="brk"><path d="M${P(82,-w)}L${P(82,w)}M${P(75,-w)}L${P(89,-w)}M${P(75,w)}L${P(89,w)}"/><text x="${P(116,0).split(' ')[0]}" y="${P(116,0).split(' ')[1]}">${Math.round(q.per)} cm</text></g>`;v.seats[g.seats.indexOf(q)].w.style.opacity=0}
  v.seats.forEach((s,i)=>s.w.style.opacity=g.seats[i]==q?0:'');v.ov.innerHTML=h}
function tape(t){ // metro a nastro che scorre sul tavolo
  if(calm||sh?.k!='table'||['ferro','serpe'].includes(t.shape))return;const v=sh.v;v.tp?.remove();const g=v.tp=el('g',{class:'tape',transform:`rotate(${num(t.rot)})`},v.in),w=t.w,x=-w/2;clearTimeout(tape.t);
  g.innerHTML=`<g class="rl"><rect x="${x}" y="-11" width="${w}" height="22"/><path d="${Array.from({length:Math.floor(w/5)},(_,i)=>`M${x+(i+1)*5} -11v${(i+1)%10?(i+1)%2?5:7:12}`).join('')}"/></g><g class="bx2"><rect x="-17" y="-18" width="36" height="36" rx="7"/><circle r="8.500" cx="1"/></g>`;const rl=g.children[0],b=g.children[1];
  run({ms:620,step:p=>{const e=out(p);rl.style.clipPath=`inset(0 ${(100-100*e).toFixed(1)}% 0 0)`;b.setAttribute('transform',`translate(${x+w*e} 0)`)}});
  v.cnt.style.opacity=0;const l=el('text',{class:'tl',y:36,transform:`rotate(${-num(t.rot)} 0 36)`},g);l.textContent=t.w+' cm';tape.t=setTimeout(()=>{v.cnt.style.opacity='';g.animate([{opacity:1},{opacity:0}],{duration:350,fill:'forwards'}).finished.then(()=>g.remove(),()=>g.remove())},1500)}
function elbow(){ // da vicino: due persone strette, gomito nel piatto accanto
  if(sh?.k!='table')return;const v=sh.v,S2=v.geo.seats.filter(q=>!q.wait),i=S2.findLastIndex(q=>q.tight);if(i<0||S2.length<2)return;const a=S2[i],j=S2.map((q,k)=>[k==i?1e9:Math.hypot(q.x-a.x,q.y-a.y),k]).sort((p,q)=>p[0]-q[0])[0][1],b=S2[j],id=sh.a,pa=at(id).find(g=>g.k==i),pb=at(id).find(g=>g.k==j);
  const side=Math.sign((b.x-a.x)*-a.ny+(b.y-a.y)*a.nx)||1,man=(q,c,cl,sd)=>{const ar=k=>`M${k*13}-31Q${k*35}-21 ${k*31}-3Q${k*24} 9 ${k*8} 13`,pa2=`<path class="ao" d="${ar(1)}"/><path class="ao" d="${ar(-1)}"/><path class="af" d="${ar(1)}"/><path class="af" d="${ar(-1)}"/>`;return`<g transform="translate(${q.x} ${q.y}) rotate(${q.a})"><g class="man ${cl}" style="--sd:${sd}"><path class="body" d="M-22-27Q-24-46 0-47Q24-46 22-27Q0-18-22-27Z"/>${pa2}<circle cy="-33" r="11.500" fill="${c}"/></g></g>`};
  v.el?.remove();const g=v.el=el('g',{class:'elb'},v.in),loc=(q,x,y)=>{const r=q.a*Math.PI/180;return[q.x+x*Math.cos(r)-y*Math.sin(r),q.y+x*Math.sin(r)+y*Math.cos(r)]},[px,py]=loc(b,0,20);
  g.innerHTML=[a,b].map(q=>{const[x,y]=loc(q,0,20);return`<g transform="translate(${x} ${y})"><circle r="12.500" class="pt"/><ellipse rx="5.500" ry="3.800" cx="-2" cy="1.500" fill="#b08d4a"/>${[[3,-5],[6,-2],[0,-6],[6,2]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="1.500" fill="#2f5a3d"/>`).join('')}</g>`}).join('')+man(b,'#1e1c18','you',0)+man(a,'#a84541','rick',side)+Array.from({length:7},(_,k)=>`<circle class="pea" r="1.700" cx="${px}" cy="${py}"/>`).join('');
  if(!calm)g.querySelectorAll('.pea').forEach((c,k)=>{const an=(k-3)*.42,dx=-b.nx*(26+k%3*9)+b.ny*an*30,dy=-b.ny*(26+k%3*9)-b.nx*an*30;c.animate([{transform:'translate(0,0) scale(1)',opacity:0},{transform:`translate(${dx*.6}px,${dy*.6}px) scale(2)`,opacity:1,offset:.25},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:0}],{duration:1500,iterations:3,delay:700+k*30})});
  v.g.classList.add('close');const cx=(a.x+b.x)/2-(a.nx+b.nx)*2,cy=(a.y+b.y)/2-(a.ny+b.ny)*2,W=190,H=W*250/340;zoomTo([cx-W/2,cy-H/2,W,H],850);speak($('dS'),`Il gomito di ${esc(pa?.n||'chi è accanto')}`,`<r>nel piatto di ${esc(pb?.n||'chi mangia')}</r>`);
  clearTimeout(elbow.t);elbow.t=setTimeout(()=>{if(sh?.v!=v)return;g.remove();v.el=null;v.g.classList.remove('close');zoomTo(sh.box,850);sh.up()},5200)}
function renderTabs(){const L=Object.entries(S.tables).sort((a,b)=>cmp(a[1].name,b[1].name));$('tabN').textContent=pl(L.length,'tavolo','tavoli');
  $('tabL').innerHTML=L.map(([id,t])=>{const n=at(id).length,m=Math.max(0,n-t.n);return`<button class="tc" data-act="openT" data-id="${esc(id)}">${mini(t,m?'ko':n>=t.n?'ok':'')}<span><b class="serif">${esc(t.name)}</b><small class="${m?'red':n==t.n?'gr2':''}">${m?`${n} di ${t.n}, ${m} di troppo`:`${n} di ${t.n} seduti`}</small><i class="bar${m?' red':n==t.n?' ok':''}"><b style="width:${Math.min(100,n/t.n*100)}%"></b></i></span></button>`}).join('')||'<div class="empty">Nessun tavolo ancora.</div>'}

/* ───────── azioni ───────── */
let tt=0;function toast(m,b,f){const t=$('toast');t.innerHTML=`<span>${esc(m)}</span>${b?`<button>${esc(b)}</button>`:''}`;t.hidden=false;if(b)t.querySelector('button').onclick=()=>{t.hidden=true;f()};clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,b?7000:3500)}
function view(v){if(!['riepilogo','invitati','tavoli','sala'].includes(v))v='sala';const D=document.body.dataset,c=D.view!=v;D.view=v;if(v!='sala'||!D.pan)D.pan=v=='sala'?'invitati':v;for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-pressed',innerWidth<900?b.dataset.v==v:b.dataset.v==D.pan);if(c&&v=='sala'&&ready&&innerWidth<900)fit(true)}
const PART=/^(de|di|da|d'|del|della|dello|dei|degli|la|lo|li|le|dal|dalla|san|santa|von|van|el)$/i;
function parseList(txt,ord){
  const L=txt.split(/\r?\n/).filter(l=>l.trim());if(!L.length)return[];const cell=l=>{const sep=[/\t/,/;/,/,/].find(s=>s.test(l));return(sep?l.split(sep):[l]).map(c=>c.trim().replace(/^"|"$/g,''))};
  let H=null;const h=cell(L[0]).map(c=>c.toLowerCase());if(h.some(c=>/^cognome/.test(c))||h.includes('nome')){H={};h.forEach((c,i)=>{for(const[k,r]of[['s',/^cognome/],['n',/^nome/],['fam',/famiglia/],['grp',/gruppo/],['diet',/dieta|allerg|menu|intoll/],['note',/^not/],['kind',/^tipo|chi è/]])if(H[k]==null&&r.test(c))H[k]=i});L.shift()}
  return L.map(l=>{const c=cell(l),o={s:'',n:'',fam:'',grp:'',diet:'',note:''};if(H)for(const k in H)o[k]=c[H[k]]||'';
    else if(c.length>1&&c[0]&&!/\s/.test(c[0])&&c[1]&&!/famigl/i.test(c[1]))[o.s,o.n,o.fam='',o.grp='',o.diet='',o.note='']=ord=='sn'?c:[c[1],c[0],...c.slice(2)];
    else{const w=c[0].split(/\s+/);if(w.length==1)o.n=w[0];else if(ord=='sn'){let i=1;while(i<w.length-1&&PART.test(w[i-1]))i++;o.s=w.slice(0,i).join(' ');o.n=w.slice(i).join(' ')}else{let i=1;while(i<w.length-1&&!PART.test(w[i])&&w.length-i>1&&i<w.length-1)i++;o.n=w.slice(0,i).join(' ');o.s=w.slice(i).join(' ')}[,o.fam='',o.grp='',o.diet='',o.note='']=c}
    if(!o.fam&&o.s)o.fam='Famiglia '+o.s;const k=(o.kind||'').toLowerCase();o.kind=/seggiol|neonat/.test(k)?'seggiolone':/bamb|bimb/.test(k)?'bambino':/staff|fornit/.test(k)?'staff':'adulto';return o}).filter(o=>o.s||o.n)}
function addGuests(L){const ev=E();for(const o of L){let g=o.grp;if(g&&!grp(g)){const f=ev.groups.find(q=>q.name.toLowerCase()==g.toLowerCase());if(f)g=f.id;else{const id='g'+uid();ev.groups.push({id,name:g,color:COL[ev.groups.length%8]});g=id}}S.guests['p'+uid()]={s:'',n:'',fam:'',kind:'adulto',rsvp:'attesa',diet:'',note:'',avoid:[],t:'',k:0,...o,grp:g||''}}}
function real(){if(!demo)return;demo=false;S=fresh();const e=S.event.main;S.items={['i'+uid()]:{type:'pista',x:800,y:760,w:430,h:430,rot:0}};base={};undoS=[];redoS=[];sel.clear();if(sh)closeSheet();commit();undoS=[];render();fit()}
const listTxt=()=>Object.entries(S.tables).sort((a,b)=>cmp(a[1].name,b[1].name)).map(([id,t])=>`${t.name} (${at(id).length}/${t.n})\n`+at(id).map(g=>'- '+full(g)+(g.diet?` (${g.diet})`:'')).join('\n')).join('\n\n');
const save=(filename,data)=>dl.save({filename,data}).then(()=>toast('Scaricato'),()=>toast('File non scaricato'));
function planPNG(){const P=E().room.pts,b=bb(P),m=90,W=b[2]-b[0]+2*m,H=b[3]-b[1]+2*m+130,I='#1e1c18',tx=(x,y,s,t,w=600)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="middle" dominant-baseline="central" font-family="Figtree,Arial,sans-serif" fill="${I}" stroke="#fff" stroke-width="${s*.25}" paint-order="stroke" stroke-linejoin="round">${esc(t)}</text>`;
  let o=`<rect x="${b[0]-m}" y="${b[1]-m-130}" width="${W}" height="${H}" fill="#fff"/>`+(scene()?sceneArt(scene(),'back',1):'')+tx((b[0]+b[2])/2,b[1]-m-45,58,E().name,700)+`<path d="${d2(P)}" fill="#fff" stroke="${I}" stroke-width="9"/>`+(scene()?sceneArt(scene(),'front',1):'');
  for(const i of Object.values(S.items))o+=`<g transform="translate(${i.x} ${i.y})">`+(ROUND[i.type]?`<circle r="${i.w/2}" fill="#eef1f7" stroke="${I}" stroke-width="3"/>`:`<rect x="${-i.w/2}" y="${-i.h/2}" width="${i.w}" height="${i.h}" transform="rotate(${i.rot})" fill="#eef1f7" stroke="${I}" stroke-width="3"/>`)+(i.type=='colonna'||i.type=='pianta'?'':tx(0,0,26,i.name||IT[i.type]?.[0]||''))+'</g>';
  for(const[id,t]of Object.entries(S.tables)){const g=geom(t),ps=at(id);o+=`<g transform="translate(${t.x} ${t.y})">`+g.seats.map(s=>`<rect x="-20" y="-52" width="40" height="41" rx="9" transform="translate(${s.x} ${s.y}) rotate(${s.a})" fill="#fff" stroke="${I}" stroke-width="2.500"/>`).join('')+`<path d="${d2(g.o)}" fill="#fff" stroke="${I}" stroke-width="4"/>`+ps.map(p=>{const s=g.seats[p.k];return s?`<circle cx="${s.x+s.nx*33}" cy="${s.y+s.ny*33}" r="17" fill="${gcol(p)}"/>`+tx(s.x+s.nx*(80+Math.abs(s.nx)*14),s.y+s.ny*(72+(Math.abs(s.ny)>.98&&p.k%2?17:0)),14.5,(p.n||p.s)+(p.n&&p.s?' '+p.s[0]+'.':'')):''}).join('')+tx(g.c[0],g.c[1]-(t.h>=100?12:0),24,t.name,700)+(t.h>=100?tx(g.c[0],g.c[1]+18,20,`${ps.length}/${t.n}`):'')+'</g>'}
  const k=Math.min(2,(scene()?5200:3600)/Math.max(W,H)),im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=W*k;c.height=H*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(q=>q?save('pianta-tavoli.png',q):toast('Immagine non riuscita'),'image/png')};im.onerror=()=>toast('Immagine non riuscita');
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="${NS}" width="${W*k}" height="${H*k}" viewBox="${b[0]-m} ${b[1]-m-130} ${W} ${H}">${o}</svg>`)}
const saveVersion=n=>{const seats={};for(const g of G())if(seated(g))seats[g.id]=[g.t,g.k];S.versions['v'+uid()]={name:n,ts:Date.now(),d:JSON.stringify({room:E().room,tables:S.tables,items:S.items,seats})}};
// racconta le modifiche salvate in parole semplici; quelle uguali e ravvicinate diventano una riga sola
function diaryRows(L){const R=[],tn=id=>S.tables[id]?.name||'un tavolo';for(const x of L){const[k,id]=x.p.split('/'),a=x.a,b=x.b,o=b||a||{};let t='',g='',n=full(o);
    if(k=='guests'){if(!a){t='ha aggiunto '+n;g='add'}else if(!b){t='ha tolto '+n+' dalla lista';g='del'}else if(a.t!=b.t){t=b.t?`ha messo ${n} a ${tn(b.t)}`:`ha alzato ${n} dal tavolo`;g='seat'+b.t}else if(a.k!=b.k){t='ha cambiato qualche posto a '+tn(b.t);g='k'+b.t}else if(a.rsvp!=b.rsvp){t=`${n}: ${Object.fromEntries(RS)[b.rsvp]?.toLowerCase()||'risposta cambiata'}`}else t='ha modificato '+n}
    else if(k=='tables'){t=!a?'ha aggiunto '+o.name:!b?'ha eliminato '+o.name:a.name!=b.name?`ha rinominato ${a.name} in ${b.name}`:a.n!=b.n?`${b.name}: posti da ${a.n} a ${b.n}`:a.shape!=b.shape?`ha cambiato forma a ${b.name}`:a.w!=b.w||a.h!=b.h?`${b.name}: misura ${dim(b)}`:'ha spostato '+o.name;g=a&&b&&/^ha spostato/.test(t)?'mv':''}
    else if(k=='items'){t=(!a?'ha aggiunto ':!b?'ha tolto ':'ha spostato o modificato ')+(o.name||IT[o.type]?.[0]||'un arredo');g='it'+id}
    else if(k=='event'){t='ha cambiato sala, gruppi o dati dell’evento';g='ev'}else t=(b?'ha salvato la versione ':'ha eliminato la versione ')+(o.name||'');
    const p=R[R.length-1];if(p&&g&&p.g==g&&p.c==x.c&&new Date(p.q0)-new Date(x.q)<180000){p.N++;p.q0=x.q;p.t={add:`ha aggiunto ${p.N} invitati`,del:`ha tolto ${p.N} invitati`,mv:`ha spostato ${p.N} tavoli`}[g]||(g.startsWith('seat')?g=='seat'?`ha alzato ${p.N} persone dai tavoli`:`ha messo ${p.N} persone a ${tn(g.slice(4))}`:p.t)}else R.push({t,g,c:x.c,q:x.q,q0:x.q,N:1})}return R}
let fileMode='csv',fillK=null;
const act={
  undo:()=>hist(undoS,redoS,1),redo:()=>hist(redoS,undoS,2),view:e=>{if(pick)endPick();if(sh)closeSheet();view(e.dataset.v)},close:closeSheet,fit:()=>fit(),
  menu:()=>sheet('menu'),open:e=>sheet(e.dataset.v),start:real,addTable:()=>sheet('addTable'),items:()=>sheet('items'),room:()=>sheet('room'),arr:()=>sheet('arr'),auto:()=>autoSeat(),arrGo:e=>arrange(e.dataset.v),
  addFam(){real();sheet('fam')},paste(){real();sheet('paste')},
  by:e=>{by=e.dataset.v;store.set('tavoli.by',by);renderList()},todo:()=>{todo=!todo;renderList()},wait:()=>{wait=!wait;renderList()},
  tog:e=>{const i=e.closest('.g').dataset.id;sel.has(i)?sel.delete(i):sel.add(i);renderList()},selG:e=>{const L=e.dataset.ids.split(','),a=L.every(i=>sel.has(i));L.forEach(i=>a?sel.delete(i):sel.add(i));renderList()},selNone:()=>{sel.clear();renderList()},
  unseat(){for(const i of sel)Object.assign(S.guests[i],{t:'',k:0});sel.clear();commit()},pick(){const no=[...sel].filter(i=>S.guests[i].rsvp=='no');no.forEach(i=>sel.delete(i));if(!sel.size){renderList();return toast('Chi non viene non ha bisogno di un posto')}if(!Object.keys(S.tables).length){newTable();commit()}startPick([...sel])},
  pickEnd:endPick,pickNew(){const p=pick,n=p.ids.length,sz=n<=8?150:n<=10?180:n<=11?200:Math.ceil(n*SEAT/Math.PI/10)*10,id=newTable('tondo',{n:Math.max(n,n<=8?8:10),w:sz,h:sz});endPick();commit();seat(p.ids,id)},
  guest:e=>sheet('guest',e.closest('.g').dataset.id),
  mkT(e){const n=clamp(Math.round(num($('mN').value,1)),1,40);let id;for(let i=0;i<n;i++)id=newTable(e.dataset.v);commit();if(n==1)sheet('table',id);else{closeSheet();toast(`${n} tavoli aggiunti`,'Riordina',()=>sheet('arr'))}},
  mkI(e){const k=e.dataset.v,id='i'+uid(),[,w,h]=IT[k],p=spot({shape:'sposi',w,h,n:0});S.items[id]={type:k,x:p[0],y:p[1],w,h,rot:0};commit();sheet('item',id)},
  delI(){delete S.items[sh.a];commit()},
  shape(e){const t=S.tables[sh.a],k=e.dataset.v,n=at(sh.a).length;Object.assign(t,{shape:k,w:SH[k][1],h:SH[k][2],n:SH[k][3]});commit()},heads(){const t=S.tables[sh.a];t.heads=t.heads===false;commit()},
  grow(){const id=sh.a,t=S.tables[id];t.n=Math.max(t.n,at(id).length);grown(t);commit();toTop();tape(t);sh.v.g.classList.add('win');setTimeout(()=>sh?.v?.g.classList.remove('win'),2200);cheer(id)},
  squeeze(){const id=sh.a;S.tables[id].n=at(id).length;commit();toTop();setTimeout(()=>{if(sh?.a==id&&sh.k=='table')act.elbow()},calm?0:1100)},offW(){const id=sh.a;for(const g of at(id))if(g.k>=S.tables[id].n)Object.assign(S.guests[g.id],{t:'',k:0});commit();toast('Tornano tra quelli da sistemare','Annulla',()=>act.undo())},elbow(){toTop();elbow()},
  openT:e=>sheet('table',e.dataset.id),zin:()=>camTo(cam.x,cam.y,clamp(cam.k*1.5,.04,3)),zout:()=>camTo(cam.x,cam.y,clamp(cam.k/1.5,.04,3)),
  st(e){const d=+e.dataset.d,k=e.dataset.k,t=S.tables[sh.a],i=S.items[sh.a];
    if(k=='n')t.n=clamp(t.n+d,1,60);
    if(k=='w'){t.w=clamp(t.w+d*10,t.shape=='serpe'?440:t.shape=='ferro'?260:60,2000);if(['tondo','quadro'].includes(t.shape))t.h=t.w}if(k=='h')t.h=clamp(t.h+d*10,t.shape=='ferro'?140:50,2000);if(k=='rot')t.rot=(num(t.rot)+d*15+360)%360;
    if(k=='w'||k=='h')requestAnimationFrame(()=>tape(t));
    if(k=='iw'){i.w=clamp(i.w+d*10,20,4000);if(ROUND[i.type])i.h=i.w}if(k=='ih')i.h=clamp(i.h+d*10,20,4000);if(k=='irot')i.rot=(i.rot+d*15+360)%360;
    if(k=='rw'||k=='rh'){const p=E().room.pts,b=bb(p),a=k=='rw'?0:1,o=b[a+2]-b[a],n=clamp(Math.round((o+d*50)/50)*50,300,8000);E().room.pts=p.map(q=>{const r=[...q];r[a]=Math.round(b[a]+(q[a]-b[a])*n/o);return r});commit();return fit()}
    commit()},
  loc:e=>useScene(e.dataset.v),
  rPre(e){const b=bb(E().room.pts),r=mkRoom(e.dataset.v,b[2]-b[0],b[3]-b[1]);r.pts=r.pts.map(q=>[q[0]+b[0],q[1]+b[1]]);E().room=r;commit()},
  off(e){Object.assign(S.guests[e.dataset.id],{t:'',k:0});commit()},fill:()=>sheet('fill',sh.a),fillK(e){fillK=+e.dataset.v;sheet('fill',sh.a)},fillT(e){const i=e.closest('.g').dataset.id;if(sh.fk!=null){const t=sh.a,k=sh.fk;moveTo(i,t,k);commit();sheet('table',t);if(!calm)sh.v.seats[k]?.av.animate([{transform:'translateY(70px) scale(.3)'},{transform:'none'}],{duration:480,easing:'cubic-bezier(.3,1.4,.5,1)'});cheer(t);return}sh.c.has(i)?sh.c.delete(i):sh.c.add(i);sh.up()},fillF(e){G().filter(g=>!seated(g)&&g.rsvp!='no'&&(g.fam||'')==e.dataset.v).forEach(g=>sh.c.add(g.id));sh.up()},fillOk(){const t=sh.a,ids=[...sh.c],from={};ids.forEach(i=>{const r=$('fL').querySelector(`.g[data-id="${i}"] .av`)?.getBoundingClientRect();if(r)from[i]=r});view('sala');sheet('table',t);seat(ids,t,from)},
  dup(){const{x,y,name,...t}=S.tables[sh.a],id=newTable(t.shape,t);commit();sheet('table',id)},delT(){const id=sh.a,n=at(id).length;for(const g of at(id))Object.assign(S.guests[g.id],{t:'',k:0});const nm=S.tables[id].name;delete S.tables[id];commit();toast(`${nm} eliminato${n?`, ${pl(n,'persona torna','persone tornano')} da sistemare`:''}`,'Annulla',()=>act.undo())},
  memAdd(){const d=document.createElement('div');d.className='mem';d.innerHTML=`<input class="mn" placeholder="Nome" aria-label="Nome" autocomplete="off"><input class="ms" placeholder="Cognome, se diverso" aria-label="Cognome, se diverso" autocomplete="off"><button data-act="memX" aria-label="Togli" style="width:44px;height:44px;font-size:22px">×</button><select class="mk" aria-label="Chi è">${opt(KIND,sh?.k=='fam'&&sh.a=='staff'?'staff':'adulto')}</select>`;$('fM').append(d)},memX:e=>e.closest('.mem').remove(),
  famOk(){const s=$('fS').value.trim(),f=sh.a=='staff',a=sh.a,L=[...document.querySelectorAll('.mem')].map(m=>({n:m.querySelector('.mn').value.trim(),s:m.querySelector('.ms').value.trim()||(f?'':s),kind:m.querySelector('.mk').value,fam:s?(f?s:'Famiglia '+s):'',grp:$('fG')?.value||'',rsvp:$('fR').value})).filter(o=>o.n);if(!L.length)return toast('Scrivi almeno un nome');addGuests(L);commit();toast(f?`${L.length} nello staff`:pl(L.length,'invitato aggiunto','invitati aggiunti'));sheet('fam',a);$('fS').focus()},
  addMode:e=>sheet('fam',e.dataset.v),addStaff(){real();sheet('fam','staff')},famEd:e=>sheet('bulk',e.dataset.ids.split(',')),bulk:()=>sheet('bulk',[...sel]),
  bulkOk(q){const f=$('bF').value.trim(),v=i=>$(i).value,L=sh.a.filter(i=>S.guests[i]),many=$('bF').placeholder;for(const i of L){const g=S.guests[i];if(f||!many)g.fam=f;for(const[k,x]of[['grp','bG'],['kind','bK'],['rsvp','bR']])if(v(x)!='*')g[k]=v(x);if(g.rsvp=='no')Object.assign(g,{t:'',k:0})}sel.clear();closeSheet();commit();if(q!==1)toast('Salvato','Annulla',()=>act.undo());return L},
  bulkSeat(){const L=act.bulkOk(1).filter(i=>S.guests[i].rsvp!='no');if(!L.length)return toast('Chi non viene non ha bisogno di un posto');if(!Object.keys(S.tables).length){newTable();commit()}startPick(L)},bulkOff(){for(const i of sh.a)if(S.guests[i])Object.assign(S.guests[i],{t:'',k:0});sel.clear();closeSheet();commit();toast('Tornano da sistemare','Annulla',()=>act.undo())},
  shut(e){const v=e.dataset.v;shut.has(v)?shut.delete(v):shut.add(v);store.set('tavoli.chiusi',[...shut]);renderList()},kind(e){kindF=e.dataset.v;todo=wait=false;$('q').value='';view('invitati');renderList();if(kindF=='staff'&&!G().some(isStaff)){kindF='';renderList();act.addStaff()}},kindOff(){kindF='';renderList()},goSet(e){shut=new Set(setsOf(G()).map(q=>q.id).filter(i=>i!=e.dataset.v));kindF='';todo=wait=false;by='fam';view('invitati');renderList();$('rows').querySelector('[aria-expanded=true]')?.closest('.set').scrollIntoView()},
  sumOk(e){sumOk=!!e.dataset.v;renderSum()},sumCopy(){navigator.clipboard.writeText(sumTxt()).then(()=>toast('Riepilogo copiato'),()=>toast('Copia non riuscita'))},hl(e){hl=hl===e.dataset.v?null:e.dataset.v;drawRoom();legend()},
  pasteOk(){const L=parseList($('pT').value,$('pO').value);if(!L.length)return toast('Incolla almeno una riga');addGuests(L);commit();closeSheet();toast(pl(L.length,'invitato aggiunto','invitati aggiunti'),'Annulla',()=>act.undo())},pFile(){fileMode='csv';$('file').click()},
  gOk(){const g=S.guests[sh.a],v=i=>$(i).value.trim();Object.assign(g,{s:v('eS'),n:v('eN'),fam:v('eF'),grp:v('eG'),kind:v('eK'),rsvp:v('eR'),diet:v('eD'),note:v('eO'),avoid:v('eA')?[v('eA')]:[]});if(g.rsvp=='no')Object.assign(g,{t:'',k:0});closeSheet();commit()},gSeat(){const i=sh.a;act.gOk();if(S.guests[i].rsvp=='no')return toast('Risulta che non viene');if(!Object.keys(S.tables).length){newTable();commit()}startPick([i])},gDel(){const g=S.guests[sh.a];delete S.guests[sh.a];for(const q of Object.values(S.guests))if(q.avoid?.includes(sh.a))q.avoid=[];commit();toast(`${full(g)} eliminato dalla lista`,'Annulla',()=>act.undo())},
  showWarn(){const i=warns[0]?.ids[0];if(i)sheet('table',i)},
  vSave(){const n=$('vN').value.trim()||'Versione '+(Object.keys(S.versions).length+1);saveVersion(n);$('vN').value='';commit();toast(`“${n}” salvata`)},
  vLoad(e){const v=S.versions[e.dataset.id];let d;try{d=JSON.parse(v.d)}catch{return toast('Versione illeggibile')}E().room=d.room;S.tables=d.tables;S.items=d.items;for(const i in S.guests){const q=d.seats[i];Object.assign(S.guests[i],q&&S.guests[i].rsvp!='no'?{t:q[0],k:q[1]}:{t:'',k:0})}closeSheet();view('sala');commit();fit();toast(`Aperta “${v.name}”`,'Annulla',()=>act.undo())},vDel(e){delete S.versions[e.dataset.id];commit();toast('Versione eliminata','Annulla',()=>act.undo())},
  gNew(){$('gL').insertAdjacentHTML('beforeend',grow({id:'g'+uid(),name:'',color:COL[$('gL').children.length%8]}));$('gL').lastElementChild.querySelectorAll('input')[1].focus()},gX:e=>e.closest('.gr').remove(),
  evOk(){Object.assign(E(),{name:$('vE').value.trim(),date:$('vD').value,groups:[...document.querySelectorAll('.gr')].map(r=>{const[c,n]=r.querySelectorAll('input');return{id:r.dataset.id,name:n.value.trim(),color:c.value}}).filter(g=>g.name)});closeSheet();commit()},
  link(){navigator.clipboard.writeText(window.tavoliCloud.link()).then(()=>toast('Link copiato: mandalo solo a chi deve entrare'),()=>toast('Copia non riuscita'))},chi(){window.tavoliCloud.rinomina().then(()=>sheet('menu'))},
  copy(){navigator.clipboard.writeText(E().name+'\n\n'+listTxt()).then(()=>toast('Elenco copiato'),()=>toast('Copia non riuscita'))},png:planPNG,
  csv(){const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};save('invitati-per-tavolo.csv','\ufeff'+[['Tavolo','Posto','Cognome','Nome','Famiglia','Gruppo','Tipo','Invito','Dieta','Note'],...G().sort((a,b)=>cmp(S.tables[a.t]?.name||'~',S.tables[b.t]?.name||'~')||a.k-b.k||cmp(full(a),full(b))).map(g=>[S.tables[g.t]?.name||'',seated(g)?g.k+1:'',g.s,g.n,g.fam,grp(g.grp)?.name||'',g.kind,Object.fromEntries(RS)[g.rsvp],g.diet,g.note])].map(r=>r.map(q).join(';')).join('\r\n'))},
  bak:()=>save('copia-tavoli.json',JSON.stringify(S)),res(){fileMode='json';$('file').click()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&ready&&!b.disabled)act[b.dataset.act]?.(b)});
document.addEventListener('input',e=>{const i=e.target.id;if(i=='q')renderList();if(i=='fQ')sh.up();if(i=='pT'){const L=parseList(e.target.value,$('pO').value);$('pP').textContent=L.length?`${pl(L.length,'persona','persone')}. La prima: cognome “${L[0].s}”, nome “${L[0].n}”, ${L[0].fam||'senza famiglia'}${L[0].grp?', gruppo “'+L[0].grp+'”':''}.`:''}});
document.addEventListener('change',e=>{const i=e.target.id;if(i=='tN'&&S.tables[sh?.a]){S.tables[sh.a].name=e.target.value.trim()||'Tavolo';commit()}if(i=='iN'&&S.items[sh?.a]){S.items[sh.a].name=e.target.value.trim();commit()}if(i=='pO')$('pT').dispatchEvent(new Event('input',{bubbles:true}));
  if(i=='file'){const f=e.target.files[0];e.target.value='';if(f)f.text().then(t=>{if(fileMode=='csv'){$('pT').value=t;$('pT').dispatchEvent(new Event('input',{bubbles:true}));return}const d=JSON.parse(t);if(!d.event?.main?.room?.pts||!d.guests||!d.tables)throw 0;demo=false;S={...fresh(),...d};closeSheet();commit();fit();toast('Copia riaperta','Annulla',()=>act.undo())}).catch(()=>toast('Questo file non è una copia valida'))}});
addEventListener('keydown',e=>{const f=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='z'&&!f){e.preventDefault();e.shiftKey?act.redo():act.undo()}if(e.key=='Escape'){pick?endPick():closeSheet()}if(e.key=='Enter'&&e.target.closest?.('.mem')&&e.target.matches('input')){e.preventDefault();act.memAdd();$('fM').lastElementChild.querySelector('input').focus()}});
view(store.get('tavoli.view')||'sala');addEventListener('pagehide',()=>store.set('tavoli.view',document.body.dataset.view));
addEventListener('tavoli-altri',e=>{if(!ready)return;const L=e.detail;toast(L.map(([n,k])=>`${n} ha fatto ${pl(k,'modifica','modifiche')}`).join(', '),'Vedi',()=>sheet('diario'))});addEventListener('tavoli-offline',()=>$('pSave').textContent='Senza connessione');addEventListener('tavoli-online',()=>saveTxt());
const hot=window.claude?.hot;hot?.snapshot?.(()=>({demo:demo?S:null,sh:sh&&sh.k!='fill'?{k:sh.k,a:sh.a}:null,f:sh?[...$('shB').querySelectorAll('input[id],textarea[id],select[id]')].map(i=>[i.id,i.value]):[]}));
hot?.ready?hot.ready(boot):boot(hot?.data);
}
