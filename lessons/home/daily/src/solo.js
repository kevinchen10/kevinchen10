/* =============================== solo: the site's game, on this device =============================== */
// Until the real server is up, the site plays alone. The puzzles come from the schedule (one per
// New York day from launch), the first start of a day is that day's run and later starts are
// practice, and runs are kept in this browser only (localStorage 'quantl:daily:v1', the last 30
// days, no moves). The same rules check a solve (replay, rankedTime). There is no one to rank
// against, so the results show a simulated sample of 300 to 500 times, the same for everyone on a
// given day, and say so.
const SOLO_KEY='quantl:daily:v1',SCHEDULE=/*@SCHEDULE@*/null;
function sampleTimes(date,S){const r=rng(hash('sample|'+date)),n=300+Math.floor(r()*201),med=(30+(6-S)*3)*1000,out=[];
  for(let i=0;i<n;i++){const z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());out.push(Math.round(Math.max(3200,med*Math.exp(.55*z))))}
  return out}
class SoloServer extends Server{
  constructor(sched){super();
    sched.days.forEach((d,i)=>this.puzzles.set(addDays(sched.launch,i),{numbers:d.slice(0,4),target:d[4],S:d[5],no:i+1}));
    this.attempts=this.load();this.id=Math.max(0,...this.attempts.map(a=>a.id))}
  // what's stored is untrusted: keep only well-formed runs for days in the schedule
  load(){let s=null;try{s=JSON.parse(localStorage.getItem(SOLO_KEY))}catch{}
    if(!s||typeof s!=='object'||s.v!==1||!Array.isArray(s.attempts))return[];
    const fin=x=>typeof x==='number'&&Number.isFinite(x);
    return s.attempts.filter(a=>a&&typeof a==='object'&&Number.isInteger(a.id)&&a.id>0&&typeof a.date==='string'&&this.puzzles.has(a.date)
        &&['abandoned','solved','gave_up'].includes(a.status)&&(a.status!=='solved'||fin(a.time_ms)&&a.time_ms>0))
      .slice(-200).map(a=>({id:a.id,date:a.date,player:'me',started_at:fin(a.started_at)?a.started_at:0,finished_at:fin(a.finished_at)?a.finished_at:null,
        moves:null,time_ms:a.status==='solved'?Math.round(a.time_ms):null,input_type:['mouse','touch','keyboard'].includes(a.input_type)?a.input_type:null,
        status:a.status,ranked:a.ranked===true,introMs:fin(a.introMs)?a.introMs:0}))}
  save(){const keep=addDays(etDate(Date.now()),-30),attempts=this.attempts.filter(a=>a.date>=keep).map(({moves,player,...a})=>a);
    try{localStorage.setItem(SOLO_KEY,JSON.stringify({v:1,attempts}))}catch{}}
  start(b){const r=super.start(b);this.save();return r}
  submit(b){const r=super.submit(b);this.save();return r}
  giveup(b){const r=super.giveup(b);this.save();return r}
  stats({date,player}){const p=this.puzzles.get(date),times=sampleTimes(date,p.S),mine=this.attempts.find(a=>a.date===date&&a.player===player&&a.ranked);
    return{sample:true,n:times.length,solveRate:null,me:mine&&mine.status==='solved'?(()=>{const t=mine.time_ms,faster=times.filter(x=>x<t).length,slower=times.filter(x=>x>t).length,of=times.length+1,rank=faster+1;return{time_ms:t,rank,of,fasterThan:Math.round(100*slower/times.length),top:Math.max(1,Math.ceil(100*rank/of))}})():null,myStatus:mine?mine.status:null,curve:binTimes(times)}}}
