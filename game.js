// O'yin qoidalari. Faqat xona egasining telefonida ishlaydi, ekranga hech narsa chizmaydi.
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const MAX_P=5,MIN_P=3,SEATS=2,ROUNDS=5,QUOTA=[2,2,2,1,1],KN=10; // KN - oddiy karta turlari soni
let g=null,T={left:0,end:0};
const setT=s=>T={left:0,end:Date.now()+s*1000};
const noT=()=>T={left:0,end:0};

/* ---- karta tarqatish. recent - oldingi o'yinlarda chiqqanlar, ular eng oxirida tushadi ---- */
function draw(k){const q=Math.min(k,KN),n=DECK[q].length;if(!g.d[q].length)g.d[q]=shuf([...Array(n).keys()]);const v=g.d[q].pop();return q===1?v*100+18+Math.floor(Math.random()*Math.random()*62):v}
function newGame(n,recent={}){
 const deck=(key,len)=>{const r=new Set(recent[key]||[]),a=shuf([...Array(len).keys()]);return[...a.filter(x=>r.has(x)),...a.filter(x=>!r.has(x))]};
 g={id:Date.now().toString(36)+rnd(1e6).toString(36),n,rd:1,ph:"news",d:DECK.slice(0,KN+1).map((d,k)=>deck(k,d.length)),open:Array.from({length:n},()=>Array(12).fill(false)),peek:{},out:[],fate:[],fd:deck("f",FATE.length),
  dis:deck("dis",DIS.length).pop(),bun:deck("b",BUN.length).slice(-5),brk:[],add:0,thr:deck("t",THR.length).slice(-3),ev:null,cur:-1,left:0,did:false,done:[],votes:{},cand:[],mod:{},re:false,lot:false,tal:null,log:[],tale:null};
 g.hand=Array.from({length:n},()=>Array.from({length:12},(_,k)=>draw(k)));
 noT();return g}
// keyingi o'yinda takrorlanmasligi uchun
const usedNow=()=>{const o={dis:[g.dis],b:g.bun,t:g.thr,f:[]};for(let k=0;k<=KN;k++)o[k]=g.hand.flatMap(h=>k===KN?[h[10],h[11]]:[k===1?Math.floor(h[1]/100):h[k]]);return o};

const alive=()=>[...Array(g.n).keys()].filter(i=>!g.out.includes(i));
const need=()=>alive().length-SEATS;
const closed=i=>[...Array(KN).keys()].filter(k=>!g.open[i][k]);
const waiting=()=>alive().filter(i=>!g.done.includes(i)&&closed(i).length);
const voters=()=>[...alive(),...g.out.slice(-1)].filter(i=>!(g.mod.mute||[]).includes(i));
const stage=()=>g.rd>=5?2:g.rd>=3?1:0;

/* ---- raund boshi: yangi xona ochiladi, 3 va 5-raundda voqea bo'ladi ---- */
function startRound(){Object.assign(g,{ph:"news",cur:-1,left:0,did:false,done:[],ev:null});noT();
 if(g.rd!==3&&g.rd!==5)return;
 const j=g.rd===3?0:1,f=DIS[g.dis].h[j][2],al=shuf(alive()),ev={j,f,a:al[0],b:al[1]};
 if(f[0]==="k"){const k=+f.slice(1);g.hand[ev.a][k]=draw(k);g.open[ev.a][k]=true;ev.k=k}
 else if(f[0]==="x"){const k=+f.slice(1),h=g.hand;[h[ev.a][k],h[ev.b][k]]=[h[ev.b][k],h[ev.a][k]];g.open[ev.a][k]=g.open[ev.b][k]=true;ev.k=k}
 else if(f==="o"){const c=closed(ev.a);if(c.length)ev.k=pick(c);else{ev.k=rnd(KN);g.hand[ev.a][ev.k]=draw(ev.k)}g.open[ev.a][ev.k]=true}
 g.ev=ev;g.brk.push(j);g.add=j+1}
const talkS=()=>g.ev?.f==="t30"?30:g.ev?.f==="t90"?90:60;
const toTalk=()=>{g.cur=-1;g.did=false;g.ph="talk";setT(talkS())};
const toVote=c=>{g.votes={};g.cand=c;g.tal=null;g.ph="vote";noT()};

/* ---- ovozlar ---- */
function count(){const m=g.mod,r={};g.cand.forEach(c=>r[c]=0);
 for(const[v,c]of Object.entries(g.votes))if(!(m.mute||[]).includes(+v)&&c in r)r[c]+=(m.dbl||[]).includes(+v)?2:1;
 for(const[c,n]of Object.entries(m.add||{}))if(c in r)r[c]=Math.max(0,r[c]+n);
 (m.shield||[]).forEach(c=>{if(c in r)r[c]=0});return r}
function eject(i,lot){g.out.push(i);g.lot=lot;if(!g.fd.length)g.fd=shuf([...FATE.keys()]);g.fate.push(g.fd.pop());g.mod={};g.re=false;g.ph="out";noT()}
function confirm(){const r=count(),sh=g.mod.shield||[],pool=g.cand.some(c=>!sh.includes(c))?g.cand.filter(c=>!sh.includes(c)):g.cand,m=Math.max(...pool.map(c=>r[c])),t=pool.filter(c=>r[c]===m);
 if(t.length===1)eject(t[0],false);else if(g.re)eject(pick(t),true);else{g.cand=t;g.ph="tie";setT(30)}}

/* ---- maxsus kartalar ---- */
const VOTEMOD=new Set(["shield","guard","dbl","mute","add1","add2","minus"]);
// holatga qarab ishlatsa bo'ladimi: ph - bosqich, o - chiqarilganlar soni, b - buzilgan xonalar soni
function canUse(c,ph,o,b){if(ph==="end"||!ph)return false;if(c==="cancel")return ph==="tally";if(c==="more"||c==="less")return ph==="talk";if(c==="back")return o>0&&(ph==="turn"||ph==="talk");if(c==="fix")return b>0;if(VOTEMOD.has(c))return ph!=="out";return true}
function special(i,s,t){if(g.open[i][10+s]||g.out.includes(i))return false;const v=g.hand[i][10+s],[c,,,tg]=SP[v];
 if(!canUse(c,g.ph,g.out.length,g.brk.length))return false;if(tg&&!(alive().includes(t)&&t!==i))return false;
 const h=g.hand,o=g.open,m=g.mod,k=+(/\d+$/.exec(c)||[0])[0],on=(i,k)=>o[i][k]=true,put=(n,x)=>(m[n]??=[]).push(x),add=(x,n)=>{m.add??={};m.add[x]=(m.add[x]||0)+n};
 on(i,10+s);
 if(c.startsWith("swap")){[h[i][k],h[t][k]]=[h[t][k],h[i][k]];on(i,k);on(t,k)}
 else if(c.startsWith("shuf")){const a=alive(),b=shuf(a.map(x=>h[x][k]));a.forEach((x,q)=>h[x][k]=b[q])}
 else if(c.startsWith("all"))alive().forEach(x=>on(x,k));
 else if(c.startsWith("me"))h[i][k]=draw(k);
 else if(c.startsWith("him")){h[t][k]=draw(k);on(t,k)}
 else if(c.startsWith("take")){h[i][k]=h[t][k];h[t][k]=draw(k);on(i,k);on(t,k)}
 else if(c==="show")shuf(closed(t)).slice(0,2).forEach(x=>on(t,x));
 else if(c==="peek")(g.peek[i]??=[]).push(t);
 else if(c==="shield")put("shield",i);else if(c==="guard")put("shield",t);
 else if(c==="dbl")put("dbl",i);else if(c==="mute"){put("mute",t);delete g.votes[t]}
 else if(c==="add1")add(t,1);else if(c==="add2")add(t,2);else if(c==="minus")add(i,-2);
 else if(c==="cancel")toVote(g.cand);
 else if(c==="back"){g.out.pop();g.fate.pop()}
 else if(c==="more")T={left:0,end:Math.max(T.end,Date.now())+60000};else if(c==="less")setT(10);
 else if(c==="fix")g.brk.pop();
 g.log.push({i,v,t:tg?t:-1,r:g.rd});return true}

/* ---- yakun: xavflarni kim hal qildi va keyin nima bo'ldi ---- */
function finale(){const a=shuf(alive()),x=pick(g.out);
 const res=g.thr.map(n=>{const s=new Set(THR[n].s),who=[];a.forEach(i=>[0,2,3,4,5,6,7,9].forEach(k=>{const v=g.hand[i][k];if(s.has(DECK[k][v][0]))who.push([i,k])}));return[n,...(who.length?pick(who):[-1,0])]});
 g.tale={x,h:HIK.map((h,q)=>[rnd(h.v.length),a[q%a.length],a[(q+1)%a.length]]),res,ab:a};g.ph="end";noT()}

/* ---- o'yinchi harakati (egasi ham shu yo'ldan o'tadi) ---- */
function play(i,a,v){if(!g||i<0||i>=g.n)return false;
 switch(a){
 case"open":if(g.ph!=="turn"||g.did||!Number.isInteger(v)||v<0||v>=KN||g.open[i][v]||(g.cur<0?!waiting().includes(i):g.cur!==i))return false;
  if(g.cur<0){g.cur=i;g.left=Math.min(QUOTA[g.rd-1],closed(i).length)}
  g.open[i][v]=true;if(--g.left<1){g.did=true;g.done.push(i);setT(30)}return true;
 case"next":if(g.ph!=="turn"||g.cur!==i||!g.did)return false;nextTurn();return true;
 case"sp":if(!v||!(v.s===0||v.s===1)||!special(i,v.s,v.t))return false;tryTally();settle();return true;
 case"vote":if(g.ph!=="vote"||!voters().includes(i)||!g.cand.includes(v)||v===i)return false;g.votes[i]=v;tryTally();return true}
 return false}
function nextTurn(){if(g.cur>=0&&!g.done.includes(g.cur))g.done.push(g.cur);g.cur=-1;g.did=false;g.left=0;noT();if(!waiting().length)toTalk()}
// maxsus karta oxirgi yopiq kartani ochib yuborsa, navbat qotib qolmasin
function settle(){if(g.ph!=="turn"||g.did)return;if(g.cur<0){if(!waiting().length)toTalk()}else if(!closed(g.cur).length){g.did=true;g.done.push(g.cur);setT(30)}}
const tryTally=()=>{if(g.ph==="vote"&&voters().every(i=>g.votes[i]!==undefined))g.ph="tally"};
// xona egasining tugmalari
const HOST={
 go(){if(g.ph!=="news")return false;g.ph="turn";if(!waiting().length)toTalk();return true},
 skip(){if(g.ph!=="turn")return false;g.cur>=0?nextTurn():toTalk();return true},
 tovote(){if(g.ph!=="talk"||!need())return false;g.re=false;toVote(alive());return true},
 nextr(){if(!(g.ph==="talk"||g.ph==="out")||g.rd>=ROUNDS||!need())return false;g.rd++;g.mod={};startRound();return true},
 force(){if(g.ph!=="vote"||!Object.keys(g.votes).length)return false;g.ph="tally";return true},
 confirm(){if(g.ph!=="tally")return false;confirm();return true},
 revote(){if(g.ph!=="tie")return false;g.re=true;toVote(g.cand);return true},
 again(){if(g.ph!=="out"||!need())return false;toTalk();return true},
 finish(){if(g.ph!=="out"||need())return false;finale();return true}};
