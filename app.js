// Ekranlar va onlayn aloqa. Xona egasining telefoni o'yinni boshqaradi, qolganlar unga xabar yuboradi.
// Xabarlar xona kodidan yasalgan kalit bilan shifrlanadi. Ochiq ko'rinadigani: xona nomi, egasi, nechta odam.
const PFX="bkr2uz-9d4b/",BROKERS=["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt"];
const SK=new URLSearchParams(location.search).get("u")||"";
const store={get(k){try{return JSON.parse(localStorage.getItem("bk2-"+k+SK))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem("bk2-"+k+SK):localStorage.setItem("bk2-"+k+SK,JSON.stringify(v))}catch{}}};
const $=q=>document.querySelector(q),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt()+";");
const uid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>(x%36).toString(36)).join("");

/* ---- til ---- */
let LANG=(()=>{try{return localStorage.getItem("bunker-lang")==="ru"?"ru":"uz"}catch{return"uz"}})();
const t=(u,r)=>LANG==="ru"?r:u,tp=p=>p[LANG==="ru"?1:0];
const years=n=>LANG==="ru"?n+" "+(n%10===1&&n!==11?"год":n%10>1&&n%10<5&&(n<10||n>20)?"года":"лет"):n+" yosh";
const label=(k,v)=>k>=KN?tp([SP[v][1],SP[v][2]]):k===1?tp(JINS[Math.floor(v/100)])+", "+years(v%100):tp(DECK[k][v]);
const kids=n=>LANG==="ru"?n+" "+(n%10===1&&n!==11?"игрок":n%10>1&&n%10<5&&(n<10||n>20)?"игрока":"игроков"):n+" kishi";

/* ---- holat ---- */
let me=store.get("me"),scr="home",R=null,room=null,P=null,my=null,H=[],want="",after="",gone="",draftAv=0,hide=false,rooms={},sSeq=0,pSeq=0,lastPub="",sentTo={},seenLog=0;
// eski saytdagi profil bo'lsa, qayta so'ramaymiz
if(!me)try{const o=JSON.parse(localStorage.getItem("bunker-me"+SK));if(o?.id&&o.name){me={id:uid(16),name:o.name,av:o.av|0};store.set("me",me)}}catch{}
const hosting=()=>!!(R&&R.host&&room);
const save=()=>{if(hosting())store.set("save",{room,g,H:H.slice(-6),T})};

/* ---- shifr ---- */
const E8=new TextEncoder(),b64=u=>{let s="";for(const x of u)s+=String.fromCharCode(x);return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function mkKey(code,rid){const k=await crypto.subtle.importKey("raw",E8.encode(code),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:E8.encode(rid),iterations:150000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function seal(key,o){const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+"."+b64(new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,E8.encode(JSON.stringify(o)))))}
async function unseal(key,s){const[a,b]=s.split(".");return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:un64(a)},key,un64(b))))}
const cleanCode=c=>c.trim().toUpperCase().replace(/\s+/g,"");

/* ---- aloqa ---- */
let cl=[];const subs=new Set(),dup=new Set(),up=()=>cl.some(c=>c.connected);
function connect(){if(!window.mqtt)return;cl=BROKERS.map(u=>{const c=mqtt.connect(u,{protocolVersion:5,clean:true,clientId:"b"+uid(14),reconnectPeriod:3000,connectTimeout:9000,keepalive:30,resubscribe:false});
 c.on("connect",()=>{if(subs.size)c.subscribe([...subs],{qos:1});if(hosting()){lastPub="";sentTo={};push()}else if(R)hello();paintNet();paintRooms()});
 c.on("close",paintNet);c.on("error",()=>{});c.on("message",(tp,b,p)=>onMsg(tp,b,p.retain));return c})}
function sub(x){if(subs.has(x))return;subs.add(x);cl.forEach(c=>c.connected&&c.subscribe(x,{qos:1}))}
function unsub(x){if(subs.delete(x))cl.forEach(c=>c.connected&&c.unsubscribe(x))}
function send(x,o,retain,exp){const b=o===null?"":JSON.stringify({...o,m:uid(10)});cl.forEach(c=>{if(c.connected)c.publish(x,b,{qos:1,retain:!!retain,properties:exp?{messageExpiryInterval:exp}:undefined})})}
const netText=()=>room?.demo?"":!window.mqtt?t("Aloqa moduli yuklanmadi. Internetni tekshirib, sahifani yangilang.","Модуль связи не загрузился. Проверьте интернет и обновите страницу."):up()?R&&!R.host&&Date.now()-R.hostAt>50000?t("Xona egasi aloqadan uzildi. U sahifani ochsa, o'yin davom etadi.","Хозяин комнаты пропал со связи. Когда он откроет страницу, игра продолжится."):"":t("Aloqa o'rnatilmoqda...","Подключаемся...");
const paintNet=()=>{const e=$("#net");if(e)e.textContent=netText()};
async function onMsg(x,b,ret){if(!x.startsWith(PFX)||b.length>120000)return;const p=x.slice(PFX.length).split("/");
 if(p[0]==="l"&&!b.length){if(!ret){delete rooms[p[1]];paintRooms()}return}
 let o;try{o=JSON.parse(b.toString())}catch{return}
 if(!o||typeof o!=="object"||dup.has(o.m))return;dup.add(o.m);if(dup.size>3000)dup.delete(dup.values().next().value);
 if(p[0]==="l"){if(typeof o.name!=="string"||typeof o.chk!=="string")return;const old=rooms[p[1]];if(old&&old.t>o.t||!old&&Object.keys(rooms).length>60)return;
  rooms[p[1]]={name:o.name.slice(0,24),host:String(o.host).slice(0,14),av:(o.av|0)&15,n:o.n|0,st:o.st|0,t:+o.t||0,chk:o.chk,at:Date.now(),live:!ret};
  if(R&&R.rid===p[1]&&!ret)R.hostAt=Date.now();paintRooms();paintNet();return}
 if(!R||p[1]!==R.rid||typeof o.e!=="string")return;const key=R.key;let d;try{d=await unseal(key,o.e)}catch{return}
 if(!R||R.key!==key)return;
 if(p[2]==="i"){if(hosting())fromPlayer(d);return}
 if(R.host)return;
 if(p[2]==="s"){if(d.seq<=sSeq)return;sSeq=d.seq;if(!ret)R.hostAt=Date.now();if(d.closed){leaveLocal();gone=t("Xona egasi xonani yopdi.","Хозяин закрыл комнату.");render(true);return}
  setP(d);T={left:0,end:P.te>Date.now()?P.te:0};safe(jump())}
 else if(p[2]==="p"&&p[3]===me.id){if(d.seq<=pSeq)return;pSeq=d.seq;if(d.i===-1){leaveLocal();gone=t("Xona egasi sizni xonadan chiqardi.","Хозяин удалил вас из комнаты.");render(true);return}my=d;safe()}}
function safe(top){if(scr==="room")try{render(top)}catch(e){console.warn(e)}}
// yangi holat kelganda: ovoz, bildirishnoma, hisob
function setP(d){const o=P;P=d;const x=p=>p?.pl.filter(q=>q.x).length||0;if(o&&x(P)>x(o))slam();
 if(!o||P.gid!==o.gid)seenLog=o?0:(P.log||[]).length;
 const l=P.log||[];if(l.length>seenLog){toast(logText(l[l.length-1]));seenLog=l.length}else if(l.length<seenLog)seenLog=l.length;
 if(P.ph==="end"&&my&&P.pl[my.i]&&!R.demo){const s=store.get("stat")||{g:0,w:0,id:""};if(s.id!==P.gid){store.set("stat",{g:s.g+1,w:s.w+(P.pl[my.i].x?0:1),id:P.gid})}}}

/* ---- xona egasi ---- */
const ON=32000,ph=()=>room?.on&&g?g.ph:"";
async function advert(){if(!hosting()||room.demo)return;send(PFX+"l/"+room.rid,{name:room.name,host:me.name,av:me.av,n:room.pl.length,st:ph()?1:0,t:Date.now(),chk:R.chk},true,120)}
function pub(){const b={name:room.name,ph:ph(),te:T.end,pl:room.pl.map((p,i)=>({n:p.name,av:p.av,on:i===0||Date.now()-(p.at||0)<ON?1:0}))};
 if(!b.ph)return{...b,te:0};const e=g.ph==="end";
 b.pl.forEach((p,i)=>{p.o=g.hand[i].map((v,k)=>g.open[i][k]||e?v:null);p.x=g.out.indexOf(i)+1});
 return Object.assign(b,{gid:g.id,rd:g.rd,cur:g.cur,left:g.left,did:g.did,wait:g.ph==="turn"?waiting():[],dis:g.dis,st:stage(),bun:g.bun.map((x,i)=>i<g.rd||e?x:null),brk:g.brk,add:g.add,ev:g.ev,thr:g.thr.slice(0,e?3:Math.max(0,g.rd-2)),
  cand:g.cand,vt:g.ph==="vote"?voters():[],vd:Object.keys(g.votes).map(Number),tal:g.ph==="tally"?count():null,re:g.re,lot:g.lot,fate:g.fate,log:g.log,tale:g.tale,un:H.length?1:0})}
let chain=Promise.resolve(),st0=0;const stamp=()=>st0=Math.max(st0+1,Date.now());
function push(){if(!hosting())return;const d=pub(),j=JSON.stringify(d);setP(d);
 const mine=i=>({i,c:ph()?g.hand[i]:null,pk:ph()?(g.peek[i]||[]).map(x=>[x,g.hand[x]]):[]});my=mine(0);save();
 if(!up()||room.demo)return;const key=R.key,jobs=[];
 if(j!==lastPub){lastPub=j;jobs.push([PFX+"r/"+room.rid+"/s",{...d,seq:stamp()}])}
 room.pl.forEach((p,i)=>{if(!i)return;const m=mine(i),q=JSON.stringify(m);if(sentTo[p.id]!==q){sentTo[p.id]=q;jobs.push([PFX+"r/"+room.rid+"/p/"+p.id,{...m,seq:stamp()}])}});
 if(jobs.length){chain=chain.then(async()=>{for(const[x,o]of jobs)send(x,{e:await seal(key,o)},true,21600)}).catch(()=>{});advert()}}
const remember=()=>{H.push(JSON.stringify({g,T}));if(H.length>30)H.shift()};
function doPlay(i,a,v){const old=JSON.stringify({g,T});if(!ph()||!play(i,a,v))return false;H.push(old);if(H.length>30)H.shift();return true}
function moved(){render();if(jump())scrollTo(0,0)}
function fromPlayer(d){if(!d||typeof d.id!=="string"||d.id===me.id)return;const l=room.pl;let i=l.findIndex(p=>p.id===d.id);
 if(d.a==="bye"){if(i>0){if(!ph())l.splice(i,1);else l[i].at=0;render()}return}
 if(i<0){if(ph()||l.length>=MAX_P||room.ban.includes(d.id))return;const used=l.map(p=>p.av);let av=(d.av|0)&15;for(let q=0;q<16&&used.some(x=>x%8===av%8);q++)av=(av+1)%16;l.push({id:d.id,name:String(d.name||"?").slice(0,14),av,at:Date.now()});beep();render();return}
 const was=Date.now()-(l[i].at||0)<ON;l[i].at=Date.now();
 if(d.a==="hi"){if(!was)render();return}
 if(doPlay(i,d.a,d.v))moved()}
// sahifa faqat yangi bosqichda yoki navbat sizga kelganda tepaga chiqadi
let lastStage="";
function jump(){if(!P?.ph)return false;const say=P.ph==="turn"&&P.did&&my&&P.cur===my.i,k=[P.gid,P.ph,P.rd,P.pl.filter(p=>p.x).length,P.re,!!say].join(),j=k!==lastStage&&!(P.ph==="turn"&&!say&&lastStage.endsWith("true"));lastStage=k;return j}
// sinov o'yini: 4 ta bot
let botAt=0,botKey="";
setInterval(()=>{if(!hosting()||!room.demo||scr!=="room"||!ph()||$("#dlg").open)return;const now=Date.now();room.pl.forEach(p=>p.at=now);
 const key=[g.ph,g.rd,g.done.length,g.did,g.re,g.left].join();if(key!==botKey){botKey=key;botAt=now+(g.ph!=="turn"?1200:g.did?5000:g.cur<0&&waiting().includes(0)?7000:1500);return}
 if(now<botAt)return;let ok=false;
 if(g.ph==="turn"){if(g.did){if(g.cur>0)ok=doPlay(g.cur,"next")}else if(g.cur!==0){const i=g.cur>0?g.cur:pick(waiting().filter(i=>i>0));if(i)ok=doPlay(i,"open",pick(closed(i)))}}
 else if(g.ph==="vote"){const i=voters().find(i=>i>0&&g.votes[i]===undefined);if(i!==undefined)ok=doPlay(i,"vote",pick(g.cand.filter(c=>c!==i)));botAt=now+900}
 else if(g.ph==="talk"){botAt=now+9000;if(Math.random()<.6){const i=pick(alive().filter(i=>i>0));ok=i!==undefined&&doPlay(i,"sp",{s:rnd(2),t:pick(alive().filter(x=>x!==i))})}}
 if(ok)moved()},300);
async function openRoom(name,code,demo){const rid=uid(9),key=await mkKey(code,rid);R={rid,code,key,host:true,demo,chk:await seal(key,"bunker")};
 room={rid,code,name,demo,on:false,ban:[],pl:[{id:me.id,name:me.name,av:me.av,at:Date.now()}]};g=null;P=my=null;H=[];lastPub="";sentTo={};noT();scr="room";
 if(!demo){store.set("room",{rid,code,host:true});sub(PFX+"r/"+rid+"/i")}awake();render(true)}
function startGame(){const old=store.get("old")||[],rec={};old.forEach(o=>Object.entries(o).forEach(([k,v])=>rec[k]=[...(rec[k]||[]),...v]));newGame(room.pl.length,rec);store.set("old",[usedNow(),...old].slice(0,3));room.on=true;H=[];startRound()}

/* ---- mehmon ---- */
async function act(a,v){if(R.host){if(doPlay(0,a,v))moved();return}send(PFX+"r/"+R.rid+"/i",{e:await seal(R.key,{id:me.id,a,v,name:me.name,av:me.av})})}
const hello=()=>act("hi");
async function enter(rid,code,chk){const key=await mkKey(code,rid);if(chk)try{if(await unseal(key,chk)!=="bunker")return false}catch{return false}
 R={rid,code,key,host:false,hostAt:Date.now()};room=null;P=my=null;sSeq=pSeq=0;store.set("room",{rid,code,host:false});sub(PFX+"r/"+rid+"/s");sub(PFX+"r/"+rid+"/p/"+me.id);scr="room";awake();hello();render(true);return true}
function leaveLocal(){if(R)["s","i","p/"+me.id].forEach(x=>unsub(PFX+"r/"+R.rid+"/"+x));if(R?.host)store.set("save",null);R=room=P=my=g=null;scr="home";store.set("room",null);H=[];noT();try{lock?.release()}catch{}}
let lock;async function awake(){try{lock=await navigator.wakeLock?.request("screen")}catch{}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")return;if(R){awake();cl.forEach(c=>!c.connected&&c.reconnect());R.host?advert():hello()}checkVer()});
setInterval(()=>{if(hosting())advert();else if(R)hello()},12000);
setInterval(()=>{paintRooms();paintNet();if(hosting()&&!room.demo&&up()&&JSON.stringify(pub())!==lastPub)render()},4000);

/* ---- ovoz va vaqt ---- */
let ac;const audio=()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
function slam(){try{const x=ac.currentTime,b=ac.createBuffer(1,ac.sampleRate*1.2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/ac.sampleRate*6);const n=ac.createBufferSource(),f=ac.createBiquadFilter(),o=ac.createOscillator(),v=ac.createGain();n.buffer=b;f.type="lowpass";f.frequency.value=420;o.frequency.setValueAtTime(90,x);o.frequency.exponentialRampToValueAtTime(30,x+.5);v.gain.setValueAtTime(.7,x);v.gain.exponentialRampToValueAtTime(.001,x+1.1);n.connect(f).connect(v);o.connect(v);v.connect(ac.destination);n.start();o.start();o.stop(x+1.1)}catch{}}
function beep(){try{const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=520;v.gain.setValueAtTime(.25,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.7);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+.7)}catch{}try{navigator.vibrate?.(300)}catch{}}
const leftT=()=>T.end?Math.max(0,Math.ceil((T.end-Date.now())/1000)):0,fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
let rang=0;setInterval(()=>{const e=$("#tm");if(!e)return;const l=leftT();e.textContent=fmt(l);e.classList.toggle("end",l<=5);if(T.end&&!l&&rang!==T.end){rang=T.end;beep()}},250);
let toT;function toast(h){const e=$("#toast");e.innerHTML=h;e.hidden=false;clearTimeout(toT);toT=setTimeout(()=>e.hidden=true,6500)}

/* ---- ekran bo'laklari ---- */
const btn=(a,x,c="",v="",y="")=>`<button class="${c}" data-a="${a}" data-v="${v}" ${y}>${x}</button>`;
const langs=s=>`<div class="lang" role="group" aria-label="Til / Язык">${btn("til",s?"UZ":"O'zbekcha","","uz",`aria-pressed="${LANG==="uz"}"`)}${btn("til",s?"RU":"Русский","","ru",`aria-pressed="${LANG==="ru"}"`)}</div>`;
const net=()=>`<p id="net" class="net" role="status">${netText()}</p>`;
const pn=i=>esc(P.pl[i]?.n??"?");
const fill=(s,m)=>esc(s).replace(/\{([ABX])(\d?)\}/g,(_,q,k)=>k===""?`<b>${pn(m[q])}</b>`:`<b>${esc(label(+k,P.pl[m[q]].o[+k]))}</b>`);
const roomList=()=>{const l=Object.entries(rooms).filter(([,r])=>Date.now()-r.at<60000&&(r.live||Math.abs(Date.now()-r.t)<90000)).sort((a,b)=>a[1].st-b[1].st||b[1].t-a[1].t).slice(0,24);
 return l.length?l.map(([id,r])=>`<button class="cell lit" data-a="tap" data-v="${esc(id)}">${mugK(r.av)}<span><strong>${esc(r.name)}</strong><span>${esc(r.host)}, ${r.n}/${MAX_P}</span><em>${r.st?t("O'ynalyapti","Идёт игра"):r.n>=MAX_P?t("To'la","Мест нет"):t("Kirish mumkin","Можно войти")}</em></span></button>`).join(""):`<div class="cell off"><span><strong>${up()?t("Ochiq xona yo'q","Открытых комнат нет"):t("Xonalar qidirilyapti...","Ищем комнаты...")}</strong><span>${t("Do'stingiz xona ochsa, chirog'i shu yerda yonadi.","Когда друг откроет комнату, здесь загорится свет.")}</span></span></div>`};
const paintRooms=()=>{const e=$("#rooms");if(e){const h=roomList();if(e._h!==h){e._h=h;e.innerHTML=h}}if(want&&scr==="code"&&rooms[want]&&!$("#rcode"))render()};
const HATCH=`<svg class="hatch" viewBox="0 0 200 60" aria-hidden="true"><path d="M52 8h96v14H52z" fill="#6d665c"/><path d="M62 0h76l8 8H54z" fill="#8a8274"/><circle cx="100" cy="4" r="3" fill="#2a211b"/><path d="M66 22h68v38H66z" fill="#1a120e"/><path d="M84 22v38M116 22v38M84 32h32M84 42h32M84 52h32" stroke="#a89c86" stroke-width="4"/></svg>`;
const statTxt=()=>{const s=store.get("stat");return s?.g?t(`O'yinlar: ${s.g}. Bunkerda qolgan: ${s.w}`,`Игр: ${s.g}. Остались в бункере: ${s.w}`):""};
const fld=(id,l,v,m,x="")=>`<label class="fld"><span>${l}</span><input type="text" id="${id}" maxlength="${m}" value="${esc(v)}" autocomplete="off" ${x}></label>`;
const CODE='autocapitalize="characters" spellcheck="false" style="text-transform:uppercase"';
const under=(h,k="home")=>`<div class="top small">${sky(k)}</div><div class="soil"><div class="wrap">${h}</div></div>`;

const V={
home:()=>`<header class="top hero">${sky("home")}<div class="sign">${langs()}<h1>${t("BUNKER","БУНКЕР")}</h1><p>${t("Tepada dunyo tugadi. Pastda faqat 2 kishiga joy bor.","Наверху миру конец. Внизу место только для двоих.")}</p></div></header>
<div class="soil">${HATCH}<div class="wrap">${gone?`<p class="warn" role="alert">${esc(gone)}</p>`:""}
<div class="bar"><div class="row">${R?btn("back",t("Xonaga qaytish","Вернуться в комнату"),"go"):btn("create",t("Yangi xona ochish","Открыть комнату"),"go")+btn("demo",t("Botlar bilan sinash","Сыграть с ботами"))}</div>${me?`<button class="who" data-a="prof">${mugK(me.av)}<span><strong>${esc(me.name)}</strong><span>${statTxt()||t("Profilni o'zgartirish","Изменить профиль")}</span></span></button>`:""}</div>
${net()}<section><h2>${t("Ochiq xonalar","Открытые комнаты")}</h2><div id="rooms" class="cells">${roomList()}</div></section>
<section class="rules"><h2>${t("Qanday o'ynaladi","Как играть")}</h2><ol>
<li>${t("3-5 kishi yig'iladi. Har kimga 10 ta yashirin karta va 2 ta maxsus karta tushadi.","Собираются 3-5 игроков. Каждому выпадает 10 тайных карт и 2 особые.")}</li>
<li>${t("O'yin 5 raund. 1-3-raundda har kim xohlagan 2 ta kartasini ochadi, 4-5-raundda bittasini.","В игре 5 раундов. В 1-3 раундах каждый открывает любые 2 свои карты, в 4-5 по одной.")}</li>
<li>${t("Navbat yo'q: kim birinchi ochsa, o'sha 30 soniya o'zini himoya qiladi.","Очереди нет: кто первым открыл карты, тот 30 секунд себя защищает.")}</li>
<li>${t("Bahsdan keyin ovoz berib, odam chiqarasiz. Istasangiz, hech kimni chiqarmay davom etasiz.","После спора голосуете и выгоняете. Можно никого не выгонять и играть дальше.")}</li>
<li>${t("3 va 5-raundda falokat bunkerga kiradi: xona buziladi, kimningdir kartasi o'zgaradi.","В 3 и 5 раундах катастрофа проникает в бункер: ломается комната, у кого-то меняется карта.")}</li>
<li>${t("Maxsus karta istalgan paytda o'ynaladi va o'zi ishlaydi: almashadi, o'g'irlaydi, himoya qiladi.","Особую карту можно сыграть в любой момент, она сработает сама: обменяет, украдёт, защитит.")}</li>
<li>${t("Bunkerda 2 kishi qolganda o'yin tugaydi. Qolish uchun hech qanday shart yo'q.","Игра кончается, когда в бункере осталось двое. Никаких условий, чтобы остаться, нет.")}</li></ol>
<p class="soft">${t("18+. Qo'pol hazillar bor.","18+. Есть грубые шутки.")}</p></section></div></div>`,
prof:()=>under(`${langs()}<h2>${t("Siz kimsiz?","Кто вы?")}</h2>${fld("pname",t("Ism yoki laqab","Имя или прозвище"),me?.name||"",14)}<div class="faces" role="group" aria-label="${t("Yuzingiz","Ваше лицо")}">${[...Array(16).keys()].map(k=>btn("face",mugK(k),"",k,`aria-pressed="${k===draftAv}" aria-label="${k+1}"`)).join("")}</div><p id="err" class="net" role="alert"></p><div class="row">${btn("psave",t("Saqlash","Сохранить"),"go")}${btn("home",t("Ortga","Назад"))}</div><p class="soft">${t("Parol kerak emas. Profil shu telefonda saqlanadi.","Пароль не нужен. Профиль хранится на этом телефоне.")}</p>`),
create:()=>under(`${langs()}<h2>${t("Yangi xona","Новая комната")}</h2>${fld("rname",t("Xona nomi","Название комнаты"),t(me.name+" bunkeri","Бункер: "+me.name).slice(0,24),24)}${fld("rcode",t("Kod o'ylab toping va do'stlaringizga ayting","Придумайте код и скажите его друзьям"),"",12,CODE+` placeholder="${t("Kamida 4 ta belgi","Минимум 4 знака")}"`)}<p id="err" class="net" role="alert"></p><div class="row">${btn("mkroom",t("Xonani ochish","Открыть комнату"),"go")}${btn("home",t("Ortga","Назад"))}</div>${net()}`),
code:()=>{const r=rooms[want];return under(langs()+(r?`<h2>${esc(r.name)}</h2><p>${t("Xona egasi","Хозяин")}: ${esc(r.host)}</p>${fld("rcode",t("Xona kodi","Код комнаты"),"",12,CODE)}<p id="err" class="net" role="alert"></p><div class="row">${btn("rin",t("Kirish","Войти"),"go")}${btn("home",t("Ortga","Назад"))}</div>`:`<h2>${t("Xona qidirilyapti","Ищем комнату")}</h2><p>${t("Xona egasi sahifani ochiq tutgan bo'lsa, bir necha soniyada topiladi.","Если у хозяина открыта страница, комната найдётся за несколько секунд.")}</p><div>${btn("home",t("Ortga","Назад"))}</div>`)+net())},
room:()=>!P?under(`<h2>${t("Eshik taqillatilyapti","Стучимся в дверь")}</h2><p>${t("Xona egasidan javob kutilmoqda.","Ждём ответа хозяина.")}</p>${net()}<div>${btn("leave",t("Chiqish","Выйти"))}</div>`):P.ph?gameV():lobbyV()};

function lobbyV(){const h=R.host,n=P.pl.length;return under(`${langs()}<div class="bar"><h2>${esc(P.name)}</h2>${btn("leave",h?t("Xonani yopish","Закрыть комнату"):t("Chiqish","Выйти"))}</div>${net()}
${h?`<p>${t("Do'stlaringiz saytda shu xonani bosib, kodni yozadi:","Друзья нажимают на эту комнату на сайте и вводят код:")}</p><div class="code">${esc(R.code)}</div><div class="row">${btn("rstart",n<MIN_P?t(`Yana ${MIN_P-n} kishi kerak`,`Нужно ещё: ${MIN_P-n}`):t("O'yinni boshlash","Начать игру"),"go","",n<MIN_P?"disabled":"")}${btn("invite",t("Havolani yuborish","Отправить ссылку"))}</div>`:my?`<p>${t("Siz ichkaridasiz. Xona egasi o'yinni boshlashini kuting.","Вы внутри. Ждите, пока хозяин начнёт игру.")}</p>`:`<p>${n>=MAX_P?t("Xona to'la, joy bo'shashini kuting.","Комната заполнена, ждите места."):t("Ro'yxatga qo'shilyapsiz...","Добавляем вас в список...")}</p>`}
<div class="hall lob">${P.pl.map((p,i)=>`<figure class="${p.on?"":"gone"}">${mugK(p.av)}<figcaption>${esc(p.n)}</figcaption>${p.on?"":`<small>${t("aloqa yo'q","нет связи")}</small>`}${h&&i?btn("kick",t("Chiqarish","Убрать"),"mini",i,`aria-label="${esc(p.n)}: ${t("chiqarish","убрать")}"`):""}</figure>`).join("")}${Array.from({length:MAX_P-n},()=>`<figure class="free"><i></i><figcaption>${t("Bo'sh","Свободно")}</figcaption></figure>`).join("")}</div>`)}

const clock=()=>`<div class="time" id="tm" role="timer">${fmt(leftT())}</div>`;
const canOpen=()=>P.ph==="turn"&&!P.did&&my?.c&&(P.cur<0?P.wait.includes(my.i):P.cur===my.i);
const evText=()=>{const e=P.ev;if(!e)return"";const h=DIS[P.dis].h[e.j],m={A:e.a,B:e.b},c=e.k===undefined?"":CAT[e.k],w=i=>`${pn(i)}: <b>${esc(label(e.k,P.pl[i].o[e.k]))}</b>`;
 const ef=e.f[0]==="k"?t(`Yangi «${c[0]}» kartasi.`,`Новая карта «${c[1]}».`)+" "+w(e.a):e.f[0]==="x"?t(`«${c[0]}» kartalari almashdi.`,`Карты «${c[1]}» поменялись.`)+" "+w(e.a)+", "+w(e.b):e.f==="o"?t(`«${c[0]}» kartasi ochildi.`,`Открыта карта «${c[1]}».`)+" "+w(e.a):e.f==="t30"?t("Bu raundda bahs faqat 30 soniya.","Спор в этом раунде: всего 30 секунд."):t("Bu raundda bahs 90 soniya.","Спор в этом раунде: 90 секунд.");
 return`<div class="alarm"><h3>${t("Falokat bunkerga kirdi","Катастрофа в бункере")}</h3><p>${fill(tp(h[0]),m)}</p><p class="ef">${ef}</p></div>`};
const logText=l=>{const e=SP[l.v];return`<b>${pn(l.i)}</b>${l.t>=0?` → <b>${pn(l.t)}</b>`:""}: ${esc(tp([e[1],e[2]]))}`};
const threat=()=>{const n=P.thr[P.thr.length-1];if(n===undefined)return"";const x=THR[n];return`<p class="thr"><b>${esc(tp(x.n))}.</b> ${esc(tp(x.t))} ${t("Kim hal qiladi?","Кто справится?")}</p>`};
const leftOut=()=>{const n=P.pl.filter(p=>!p.x).length-SEATS;return t(`Yana ${n} kishi chiqishi kerak.`,`Осталось выгнать: ${n}.`)};

function stageV(){const h=R.host,i=my?my.i:-1,d=DIS[P.dis],nx=(a,x,c="go",y="")=>btn("h",x,c,a,y);
 switch(P.ph){
 case"news":return P.rd===1?`<h2>${esc(tp(d.n))}</h2><p>${esc(tp(d.a))}</p><p>${esc(tp(d.b))}</p>${h?nx("go",t("Boshladik","Начинаем")):`<p class="dim">${t("Xona egasi boshlashini kuting.","Ждём, пока хозяин начнёт.")}</p>`}`
  :`<h2>${t(P.rd+"-raund",P.rd+"-й раунд")}</h2><p class="radio">${gl("rad")}<span>${esc(tp(d.r[P.rd-2]))}</span></p>${evText()}<p>${t("Bunkerda yangi xona ochildi","В бункере открылась комната")}: <b>${esc(tp(BUN[P.bun[P.rd-1]]))}</b>. ${leftOut()}</p>${h?nx("go",t("Kartalarni ochamiz","Открываем карты")):`<p class="dim">${t("Xona egasi davom ettirishini kuting.","Ждём хозяина комнаты.")}</p>`}`;
 case"turn":{const w=P.wait.filter(x=>x!==P.cur),rest=w.length?`<p class="dim">${t("Hali ochmaganlar","Ещё не открыли")}: ${w.map(pn).join(", ")}</p>`:"",sk=x=>h?`<div>${nx("skip",x,"")}</div>`:"",q=Math.min(QUOTA[P.rd-1],my&&P.pl[i]?P.pl[i].o.slice(0,KN).filter(v=>v===null).length:9);
  if(P.did)return P.cur===i?`<h2>${t("Gapiring!","Говорите!")}</h2><p>${t("Nega aynan sizni ichkarida qoldirish kerak?","Почему оставить надо именно вас?")}</p>${clock()}${btn("next",t("Gapirib bo'ldim","Я всё сказал"),"go")}`:`<h2>${t("Gapiryapti","Говорит")}: ${pn(P.cur)}</h2>${clock()}${rest}${sk(t("O'tkazib yuborish","Пропустить"))}`;
  if(canOpen())return`<h2>${P.cur===i?t(`Yana ${P.left} ta karta oching`,`Откройте ещё карту: ${P.left}`):t(`Xohlagan ${q} ta kartangizni oching`,q>1?`Откройте любые ${q} карты`:"Откройте любую карту")}</h2><p>${t("Pastdagi kartalaringizdan tanlab bosing.","Нажмите на свои карты ниже.")} ${P.cur<0?t("Navbat yo'q, kim birinchi bossa, o'sha gapiradi.","Очереди нет: кто первый нажал, тот и говорит."):""}</p>${rest}${sk(P.cur<0?t("Kutmasdan bahsga o'tish","К спору, не дожидаясь"):t("O'tkazib yuborish","Пропустить"))}`;
  return P.cur>=0?`<h2>${t("Karta tanlayapti","Выбирает карту")}: ${pn(P.cur)}</h2>${rest}${sk(t("O'tkazib yuborish","Пропустить"))}`:`<h2>${t("Karta ochilishini kutyapmiz","Ждём, кто откроет карту")}</h2>${rest}${sk(t("Kutmasdan bahsga o'tish","К спору, не дожидаясь"))}`}
 case"talk":return`<h2>${t("Bahs","Спор")}</h2><p>${t("Kim qoladi, kim chiqadi?","Кто остаётся, кто уходит?")} ${leftOut()}</p>${threat()}${clock()}${h?`<div class="row">${nx("tovote",t("Ovoz berish","Голосовать"))}${P.rd<ROUNDS?nx("nextr",t("Hech kimni chiqarmay davom etish","Дальше, никого не выгоняя"),""):""}</div>`:""}`;
 case"vote":{const can=P.vt.includes(i),done=P.vd.includes(i),w=P.vt.filter(x=>!P.vd.includes(x));return`<h2>${P.re?t("Qayta ovoz: kim chiqadi?","Переголосование: кто уходит?"):t("Kim chiqadi?","Кто уходит?")}</h2>${can&&!done?`<div class="pick">${P.cand.filter(x=>x!==i).map(x=>`<button data-a="vote" data-v="${x}">${mugK(P.pl[x].av)}<span>${pn(x)}</span></button>`).join("")}</div>`:`<p>${can?t("Ovozingiz qabul qilindi. Uni hech kim ko'rmaydi.","Голос принят. Его никто не увидит."):t("Siz bu safar ovoz bermaysiz.","В этот раз вы не голосуете.")}</p>`}<p class="dim">${t("Ovoz berdi","Проголосовали")}: ${P.vd.length}/${P.vt.length}${w.length?`. ${t("Kutyapmiz","Ждём")}: ${w.map(pn).join(", ")}`:""}</p>${h&&P.vd.length?`<div>${nx("force",t("Kutmasdan sanash","Подсчитать, не дожидаясь"),"")}</div>`:""}`}
 case"tally":{const mx=Math.max(1,...P.cand.map(x=>P.tal[x]));return`<h2>${t("Ovozlar","Голоса")}</h2><div class="tal">${P.cand.map(x=>`<div><span>${pn(x)}</span><i style="--w:${P.tal[x]/mx}"></i><b>${P.tal[x]}</b></div>`).join("")}</div><p>${t("Maxsus kartangiz bo'lsa, oxirgi imkoniyat.","Есть особая карта? Это последний шанс.")}</p>${h?nx("confirm",t("Natijani tasdiqlash","Подтвердить итог")):`<p class="dim">${t("Xona egasi natijani tasdiqlaydi.","Итог подтвердит хозяин комнаты.")}</p>`}`}
 case"tie":return`<h2>${t("Ovozlar teng","Голоса поровну")}: ${P.cand.map(pn).join(", ")}</h2><p>${t("Har biriga oxirgi so'z.","Каждому последнее слово.")}</p>${clock()}${h?nx("revote",t("Qayta ovoz berish","Переголосовать")):""}`;
 case"out":{const n=Math.max(...P.pl.map(p=>p.x)),o=P.pl.findIndex(p=>p.x===n),nd=P.pl.filter(p=>!p.x).length-SEATS;return`<div class="exit">${mugK(P.pl[o].av)}<h2>${o===i?t("Siz tashqaridasiz","Вы снаружи"):t(pn(o)+" tashqarida","За дверью: "+pn(o))}</h2></div><p>${P.lot?t("Ovoz yana teng chiqdi, qur'a hal qildi. ","Снова поровну, решил жребий. "):""}${esc(tp(FATE[P.fate[n-1]]))}</p>${h?`<div class="row">${nd<1?nx("finish",t("Eshikni yopamiz","Закрываем дверь")):(P.rd<ROUNDS?nx("nextr",t("Keyingi raund","Следующий раунд")):"")+nx("again",t("Yana bir kishini chiqarish","Выгнать ещё одного"),P.rd<ROUNDS?"":"go")}</div>`:""}`}
 }return""}

function handV(){if(!my?.c||!P.pl[my.i])return my?"":`<p class="soft">${t("Siz tomoshabinsiz. Keyingi o'yinda joy bo'lsa, qo'shilasiz.","Вы зритель. Если в следующей игре будет место, вы войдёте.")}</p>`;const q=P.pl[my.i],co=canOpen();
 return`<section class="hand"><div class="bar"><h2>${t("Kartalarim","Мои карты")}</h2>${btn("hide",hide?t("Ko'rsatish","Показать"):t("Yashirish","Скрыть"))}</div>${hide?"":`<div class="tiles">${my.c.slice(0,KN).map((v,k)=>{const op=q.o[k]!==null,c=`<span>${esc(tp(CAT[k]))}</span><strong>${esc(label(k,v))}</strong>${op?`<em>${t("Hammaga ochiq","Видят все")}</em>`:""}`;return co&&!op?`<button class="tile can" data-a="open" data-v="${k}">${c}</button>`:`<div class="tile ${op?"op":""}">${c}</div>`}).join("")}</div>
<div class="tiles sps">${[0,1].map(s=>{const v=my.c[10+s],used=q.o[10+s]!==null,ok=!used&&!q.x&&canUse(SP[v][0],P.ph,P.pl.filter(p=>p.x).length,P.brk.length);return`<div class="tile sp ${used?"used":""}"><span>${t("Maxsus karta","Особая карта")}</span><strong>${esc(label(10+s,v))}</strong>${used?`<em>${t("Ishlatilgan","Сыграна")}</em>`:q.x?"":btn("sp",t("Ishlatish","Сыграть"),"mini",s,ok?"":"disabled")}</div>`}).join("")}</div>`}
${my.pk?.length&&!hide?`<div class="spy"><h3>${t("Siz yashirincha ko'rgan kartalar","Карты, которые вы подсмотрели")}</h3>${my.pk.map(([x,h])=>`<p><b>${pn(x)}</b>: ${h.slice(0,KN).map((v,k)=>`${esc(tp(CAT[k]))}: ${esc(label(k,v))}`).join("; ")}</p>`).join("")}</div>`:""}</section>`}
const boardV=()=>`<section><h2>${t("O'yinchilar","Игроки")}</h2><div class="ppl">${P.pl.map((p,i)=>({p,i})).sort((a,b)=>a.p.x-b.p.x).map(({p,i})=>{const n=p.o.slice(0,KN).filter(v=>v===null).length;return`<article class="${p.x?"out":""} ${i===P.cur?"cur":""}"><header>${mugK(p.av)}<div><h3>${esc(p.n)}</h3><span>${p.x?t("Tashqarida","Снаружи"):n?t(`${n} ta karta yopiq`,`Закрыто карт: ${n}`):t("Hammasi ochiq","Всё открыто")}${p.on?"":", "+t("aloqa yo'q","нет связи")}</span></div></header><dl>${p.o.map((v,k)=>v===null||k>=KN?"":`<div><dt>${esc(tp(CAT[k]))}</dt><dd>${esc(label(k,v))}</dd></div>`).join("")}</dl></article>`}).join("")}</div></section>`;
const hallV=()=>{const w=P.wait||[];return`<div class="hall">${P.pl.map((p,i)=>p.x?"":`<figure class="${i===P.cur?"cur":""} ${p.on?"":"gone"}">${i===P.cur?`<i class="say">${P.did?"!":"?"}</i>`:P.ph==="vote"&&P.vd.includes(i)||P.ph==="turn"&&!w.includes(i)?`<i class="ok">✓</i>`:""}${mugK(p.av)}<figcaption>${esc(p.n)}</figcaption></figure>`).join("")}</div>`};
const outsV=()=>{const o=P.pl.filter(p=>p.x);return o.length?`<div class="outs">${o.map(p=>`<figure>${mugK(p.av)}<figcaption>${esc(p.n)}</figcaption></figure>`).join("")}</div>`:""};
const roomsV=()=>{const d=DIS[P.dis],s=d.st[P.ph==="end"?2:P.st],nm=[t("Ovqat","Еда"),t("Havo","Воздух"),t("Tok","Ток")];return`<div class="deep"><div class="met">${s.map((v,k)=>`<div class="${v<35?"low":""}"><span>${nm[k]}</span><i style="--w:${v/100}"></i><b>${v}%</b></div>`).join("")}</div>
<div class="rms">${P.bun.map((x,i)=>x===null?`<div class="rm dark">${gl("q")}<span>${t("Yopiq","Закрыто")}</span></div>`:P.brk.includes(i)?`<div class="rm brk">${gl(BUN[x][2])}<span><s>${esc(tp(BUN[x]))}</s> ${t("buzildi","сломано")}</span></div>`:`<div class="rm ${P.ph==="news"&&i===P.rd-1?"new":""}">${gl(BUN[x][2])}<span>${esc(tp(BUN[x]))}</span></div>`).join("")}${d.h.slice(0,P.add).map(h=>`<div class="rm add">${gl("bug")}<span>${esc(tp(h[1]))}</span></div>`).join("")}</div>
<dl class="facts"><div><dt>${t("Joyi","Место")}</dt><dd>${esc(tp(d.loc))}</dd></div><div><dt>${t("Maydoni","Площадь")}</dt><dd>${d.size} m²</dd></div><div><dt>${t("Muddat","Срок")}</dt><dd>${esc(tp(d.dur))}</dd></div><div><dt>${t("Tirik qolganlar","Выжило")}</dt><dd>${d.left}</dd></div></dl></div>`};
function taleV(){const e=P.tale,[a,b]=e.ab,m={A:a,B:b,X:e.x},ok=e.res.filter(r=>r[1]>=0).length;
 return`<section class="tale"><h2>${t("Keyin nima bo'ldi","Что было потом")}</h2>${HIK.slice(0,2).map((h,q)=>tl(h,e.h[q],e.x)).join("")}
<div class="test"><h3>${t("Bunker sinovi","Испытание бункера")}</h3>${e.res.map(([n,i,k])=>{const x=THR[n];return`<div class="${i<0?"no":"yes"}"><b>${esc(tp(x.n))}</b><p>${i<0?esc(tp(x.f)):`${t("Hal qildi","Справляется")} <b>${pn(i)}</b>: ${esc(label(k,P.pl[i].o[k]))}.`}</p></div>`}).join("")}</div>
${tl(HIK[2],e.h[2],e.x)}<div><h3>${t("Eshik ochilgan kun","День, когда открылась дверь")}</h3><p>${fill(tp(FIN[ok]),m)}</p></div></section>`}
const tl=(h,[v,a,b],x)=>`<div><h3>${esc(tp(h.n))}</h3><p>${fill(tp(h.v[v]),{A:a,B:b,X:x})}</p></div>`;
function gameV(){const h=R.host,e=P.ph==="end",d=DIS[P.dis],win=P.pl.filter(p=>!p.x).map(p=>esc(p.n));
 return`<div class="game"><div class="L"><div class="top cut">${sky(d.sky)}<div class="cap"><strong>${esc(tp(d.n))}</strong><span>${e?t("O'yin tugadi","Игра окончена"):t(`${P.rd}-raund / ${ROUNDS}`,`Раунд ${P.rd} из ${ROUNDS}`)}</span></div>${outsV()}</div><div class="gr">${HATCH}</div>${hallV()}${roomsV()}</div>
<div class="M"><div class="bar tools">${langs(1)}<div class="row">${h&&P.un&&!e?btn("undo",t("Bekor qilish","Отменить"),"mini"):""}${btn("leave",h?t("Yopish","Закрыть"):t("Chiqish","Выйти"),"mini")}</div></div>${net()}
<section class="stage" aria-live="polite">${e?`<h2>${t(win.join(" va ")+" bunkerda qoldi",win.join(" и ")+" остаются в бункере")}</h2><p>${t("Eshik yopildi. Qolganlar tashqaridan qarab turibdi.","Дверь закрыта. Остальные смотрят снаружи.")}</p>${h?btn("ragain",t("Yangi o'yin","Новая игра"),"go"):`<p class="dim">${t("Yangi o'yinni xona egasi boshlaydi.","Новую игру начнёт хозяин.")}</p>`}`:stageV()}</section>
${e?taleV():handV()}${P.log.length?`<section class="log"><h2>${t("Ishlatilgan maxsus kartalar","Сыгранные особые карты")}</h2>${P.log.slice(-6).reverse().map(l=>`<p>${logText(l)}</p>`).join("")}</section>`:""}${boardV()}
${e||P.rd===1&&P.ph==="news"?"":`<details class="story"><summary>${t("Hikoyani qayta o'qish","Перечитать историю")}</summary><p>${esc(tp(d.a))}</p><p>${esc(tp(d.b))}</p>${d.r.slice(0,P.rd-1).map(r=>`<p>${esc(tp(r))}</p>`).join("")}</details>`}</div></div>`}

/* ---- tugmalar ---- */
const dlg=$("#dlg"),pop=h=>{dlg.innerHTML=`<div>${h}</div>`;if(!dlg.open)dlg.showModal();return 1},close=()=>{if(dlg.open)dlg.close();dlg.innerHTML=""};
const err=x=>{const e=$("#err");if(e)e.textContent=x;return 1},no=(x=t("Yo'q","Нет"))=>btn("close",x);
const needMe=then=>{if(me)return false;after=then;draftAv=rnd(16);scr="prof";return true};
const A={
til(v){const o=[...document.querySelectorAll("#app input")].map(e=>[e.id,e.value]);setLang(v);setTimeout(()=>o.forEach(([i,x])=>{const e=document.getElementById(i);if(e&&i!=="rname")e.value=x}));return 2},
home(){scr="home";want="";gone=""},back(){scr="room"},close(){close();return 1},
prof(){after="";draftAv=me.av;scr="prof"},face(v){const n=$("#pname").value;draftAv=+v;setTimeout(()=>{$("#pname").value=n});return 2},
psave(){const n=$("#pname").value.trim();if(n.length<2)return err(t("Ism kamida 2 ta harf bo'lsin.","В имени должно быть хотя бы 2 буквы."));me={id:me?.id||uid(16),name:n,av:draftAv};store.set("me",me);scr=after||"home";after=""},
create(){if(!needMe("create"))scr="create"},
demo(){if(R){scr="room";return}if(!me)me={id:uid(16),name:t("Siz","Вы"),av:3};openRoom(t("Sinov xonasi","Пробная комната"),"SINOV",true).then(()=>{const av=[1,5,8,15,3,12].filter(k=>k%8!==me.av%8);[t("Shavkat","Шавкат"),t("Malika","Малика"),t("Zuhra","Зухра"),t("Rustam","Рустам")].forEach((name,k)=>room.pl.push({id:"bot"+k,name,av:av[k],at:Date.now()}));startGame();render(true)});return 1},
tap(v){want=v;if(R)scr="room";else if(!needMe("code"))scr="code"},
mkroom(){const c=cleanCode($("#rcode").value),n=$("#rname").value.trim()||me.name;if(c.length<4)return err(t("Kod kamida 4 ta belgi bo'lsin.","В коде должно быть минимум 4 знака."));if(!up())return err(t("Aloqa hali yo'q. Bir necha soniyadan keyin qayta bosing.","Связи пока нет. Нажмите ещё раз через несколько секунд."));openRoom(n,c);return 1},
rin(){const c=cleanCode($("#rcode").value),r=rooms[want];if(!c)return err(t("Kodni yozing.","Введите код."));if(!r)return err(t("Xona yopilgan.","Комната закрыта."));err(t("Tekshirilyapti...","Проверяем..."));enter(want,c,r.chk).then(ok=>ok||err(t("Kod noto'g'ri. Xona egasidan qayta so'rang.","Неверный код. Спросите хозяина ещё раз.")));return 1},
leave(){return pop(`<h2>${R.host?t("Xona yopilsinmi?","Закрыть комнату?"):t("Chiqasizmi?","Выйти?")}</h2><p>${R.host?t("O'yin hamma uchun tugaydi.","Игра закончится для всех."):t("Shu kod bilan qaytib kirsa bo'ladi.","С тем же кодом можно вернуться.")}</p><div class="row">${btn("leave2",t("Ha","Да"),"go")}${no()}</div>`)},
leave2(){close();const r=R,l=room;if(r.host&&!l.demo){send(PFX+"l/"+r.rid,null,true);seal(r.key,{closed:1,seq:stamp()}).then(e=>send(PFX+"r/"+r.rid+"/s",{e},true,600));l.pl.slice(1).forEach(p=>send(PFX+"r/"+r.rid+"/p/"+p.id,null,true))}else if(!r.host)act("bye");leaveLocal();me=store.get("me")},
kick(v){const p=room.pl[v];if(!p||ph())return 1;room.pl.splice(v,1);room.ban.push(p.id);delete sentTo[p.id];seal(R.key,{i:-1,seq:stamp()}).then(e=>send(PFX+"r/"+room.rid+"/p/"+p.id,{e},true,600))},
rstart(){if(room.pl.length<MIN_P)return 1;startGame()},
ragain(){if(room.demo){startGame();return}room.on=false;room.ban=[];g=null;H=[]},
invite(){const url=location.origin+location.pathname+"?xona="+R.rid,text=t(`Bunker o'ynaymiz! Havolani bosing, kod: ${R.code}`,`Играем в «Бункер»! Открывайте ссылку, код: ${R.code}`),ok=()=>pop(`<h2>${t("Nusxalandi","Скопировано")}</h2><p>${t("Endi Telegram guruhga qo'ying.","Теперь вставьте в группу Telegram.")}</p><div>${btn("close",t("Yopish","Закрыть"),"go")}</div>`),hand=()=>pop(`<h2>${t("Shuni yuboring","Отправьте это")}</h2><p class="brk-all">${esc(url)}</p><p>${t("Kod","Код")}: ${esc(R.code)}</p><div>${btn("close",t("Yopish","Закрыть"),"go")}</div>`),copy=()=>navigator.clipboard.writeText(text+"\n"+url).then(ok).catch(hand);
 if(navigator.share&&matchMedia("(pointer:coarse)").matches)navigator.share({text,url}).catch(e=>{if(e.name!=="AbortError")copy()});else copy();return 1},
open(v){return pop(`<h2>${t("Hammaga ochilsinmi?","Открыть всем?")}</h2><p class="bigc"><span>${esc(tp(CAT[v]))}</span><strong>${esc(label(+v,my.c[v]))}</strong></p><div class="row">${btn("open2",t("Ochish","Открыть"),"go",v)}${no()}</div>`)},
open2(v){close();act("open",+v);return 1},next(){act("next");return 1},vote(v){act("vote",+v);return 1},hide(){hide=!hide;return 2},
sp(s){const v=my.c[10+ +s],e=SP[v];return pop(`<h2>${t("Maxsus karta","Особая карта")}</h2><p>${esc(label(10,v))}</p>${e[3]?`<p class="soft">${t("Kimga ishlatasiz?","На кого сыграть?")}</p><div class="pick">${P.pl.map((p,i)=>p.x||i===my.i?"":`<button data-a="sp2" data-v="${s}-${i}">${mugK(p.av)}<span>${esc(p.n)}</span></button>`).join("")}</div><div>${no(t("Keyinroq","Позже"))}</div>`:`<div class="row">${btn("sp2",t("Ishlatish","Сыграть"),"go",s+"-")}${no(t("Keyinroq","Позже"))}</div>`}`)},
sp2(v){close();const[s,x]=v.split("-");act("sp",{s:+s,t:x===""?-1:+x});return 1},
h(v){if(!R.host||!HOST[v])return 1;const old=JSON.stringify({g,T});if(!HOST[v]())return 1;H.push(old);if(H.length>30)H.shift()},
undo(){if(!H.length)return 1;({g,T}=JSON.parse(H.pop()));if(T.end&&T.end<Date.now())setT(30)}};
function render(top){if(hosting())push();$("#app").innerHTML=V[scr]();if(top)scrollTo(0,0)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled)return;audio();const key=scr+(P?.ph||"")+(P?.rd||"");const r=A[b.dataset.a](b.dataset.v);
 if(r===1){if(R&&!R.host&&["next","vote"].includes(b.dataset.a)){b.disabled=true;setTimeout(()=>b.disabled=false,3000)}return}
 render(false);if(r!==2&&key!==scr+(P?.ph||"")+(P?.rd||""))scrollTo(0,0);jump()});
document.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const b={rcode:scr==="create"?"mkroom":"rin",rname:"mkroom",pname:"psave"}[e.target.id];if(b)$(`[data-a=${b}]`)?.click()});
function setLang(l){LANG=l;try{localStorage.setItem("bunker-lang",l)}catch{}document.documentElement.lang=l;document.title=t("Bunker: oxirgi 2 joy","Бункер: последние 2 места")}

/* ---- yangi versiya chiqsa, bosh sahifa o'zi yangilanadi ---- */
const VER=/app\.js\?v=(\d+)/,myVer=VER.exec(document.documentElement.innerHTML)?.[1];
async function checkVer(){if(R||scr!=="home")return;try{const v=VER.exec(await(await fetch(location.href,{cache:"reload"})).text())?.[1];if(!v||v===myVer||R||scr!=="home"||sessionStorage.getItem("bk2-ver")===v)return;sessionStorage.setItem("bk2-ver",v);location.reload()}catch{}}

/* ---- boshlash: uzilib qolgan o'yin davom etadi ---- */
(async()=>{setLang(LANG);sub(PFX+"l/+");connect();const q=new URLSearchParams(location.search).get("xona"),s=store.get("room"),w=store.get("save");
 if(q)history.replaceState(null,"",location.pathname+(SK?"?u="+SK:""));
 if(s&&me&&(!q||q===s.rid)){if(s.host&&w?.room?.rid===s.rid){const key=await mkKey(s.code,s.rid);R={rid:s.rid,code:s.code,key,host:true,chk:await seal(key,"bunker")};({room,g,H,T}=w);scr="room";sub(PFX+"r/"+s.rid+"/i");awake()}
  else if(!s.host){await enter(s.rid,s.code);return}else store.set("room",null)}
 else if(q){want=q;if(!needMe("code"))scr="code"}
 render(true);try{sessionStorage.removeItem("bk2-try")}catch{}checkVer()})();
