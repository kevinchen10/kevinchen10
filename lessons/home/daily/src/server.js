/* =============================== the simulated server =============================== */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
class Server{
  constructor(){this.puzzles=new Map();this.attempts=[];this.sims=new Map();this.crowd=1840;this.id=0}
  now(){return Date.now()}
  start({player,date,intro}){const p=this.puzzles.get(date);if(!p)return{ok:false,error:'no puzzle'};
    // a started attempt is the day's ranked one, even if it's never finished
    const prior=this.attempts.some(a=>a.date===date&&a.player===player);
    const a={id:++this.id,date,player,started_at:this.now(),finished_at:null,moves:null,time_ms:null,input_type:null,status:'abandoned',ranked:!prior,introMs:intro==='instant'?0:CONFIG.server.introMs};
    this.attempts.push(a);
    return{ok:true,attempt:a.id,date,no:p.no,numbers:p.numbers.slice(),target:p.target,ranked:a.ranked}}
  submit({attempt,moves,client_ms,input_type}){const a=this.attempts.find(x=>x.id===attempt);
    if(!a||a.finished_at)return{ok:false,error:'unknown or finished attempt'};
    const p=this.puzzles.get(a.date),fin=this.now(),server_ms=fin-a.started_at,rep=replay(p.numbers,p.target,moves);
    if(!rep.ok)return{ok:false,error:rep.error,steps:rep.steps};
    const t=rankedTime(client_ms,server_ms,a.introMs);if(!t.ok)return{ok:false,error:t.error,server_ms,client_ms};
    Object.assign(a,{finished_at:fin,moves,time_ms:t.time_ms,input_type,status:'solved'});
    return{ok:true,ranked:a.ranked,time_ms:t.time_ms,used:t.use,client_ms,server_ms,intro_ms:a.introMs,gap_ms:Math.round(t.gap),steps:rep.steps}}
  giveup({attempt}){const a=this.attempts.find(x=>x.id===attempt);if(!a||a.finished_at)return{ok:false};
    a.finished_at=this.now();a.status='gave_up';return{ok:true,ranked:a.ranked}}
  pop(date,more){const key=date+'|'+this.crowd;let s=this.sims.get(key);
    if(!s){const r=rng(hash(key)),p=this.puzzles.get(date),med=(30+(6-p.S)*3)*1000,solves=[];
      const add=k=>{for(let i=0;i<k;i++){const u=r(),input=u<.55?'touch':u<.9?'mouse':'keyboard';
        const z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
        solves.push({ms:Math.round(Math.max(3200,med*(input==='touch'?1.08:input==='keyboard'?.9:1)*Math.exp(.55*z))),input})}};
      s={solves,gaveUp:Math.round(this.crowd*.24),add,r};add(this.crowd);this.sims.set(key,s)}
    if(more){const k=1+Math.floor(s.r()*3);s.add(k);if(s.r()<.3)s.gaveUp++}
    return s}
  stats({date,player,more}){const s=this.pop(date,more);
    const real=this.attempts.filter(a=>a.date===date&&a.ranked&&a.status==='solved').map(a=>({ms:a.time_ms,input:a.input_type}));
    const rows=s.solves.concat(real),gave=s.gaveUp+this.attempts.filter(a=>a.date===date&&a.ranked&&a.status==='gave_up').length;
    const mine=this.attempts.find(a=>a.date===date&&a.player===player&&a.ranked);
    // one leaderboard: every ranked solve, whatever the input; input_type is still stored
    const times=rows.map(r=>r.ms);
    return{n:times.length,solveRate:Math.round(100*rows.length/(rows.length+gave)),
      me:mine&&mine.status==='solved'?{...rankOf(times,mine.time_ms),time_ms:mine.time_ms}:null,
      myStatus:mine?mine.status:null,curve:times.length>=20?binTimes(times):null}}}

