/* =============================== exact rationals =============================== */
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const R=(n,d=1)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]};
const OPS={
  '+':(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),
  '-':(a,b)=>R(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),
  '*':(a,b)=>R(a[0]*b[0],a[1]*b[1]),
  '/':(a,b)=>b[0]===0?null:R(a[0]*b[1],a[1]*b[0])};
const SYM={'+':'+','-':'−','*':'×','/':'÷'};
const WORD={'+':'plus','-':'minus','*':'times','/':'divided by'};
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const show=v=>(v[0]<0?'−':'')+Math.abs(v[0])+(v[1]===1?'':'/'+v[1]);
const spoken=v=>(v[0]<0?'minus ':'')+Math.abs(v[0])+(v[1]===1?'':' over '+v[1]);

/* =============================== solver =============================== */
// canonical form: +/− chains become sorted signed terms, ×/÷ chains sorted numerator and
// denominator lists with 1s dropped, so (a+b)+c and a+(c+b) count as one solution
function canon(t){
  if(t.leaf)return String(t.v[0]);
  if(t.op==='+'||t.op==='-'){const terms=[];
    const walk=(n,s)=>{if(!n.leaf&&(n.op==='+'||n.op==='-')){walk(n.l,s);walk(n.r,n.op==='+'?s:-s)}else terms.push((s>0?'+':'-')+canon(n))};
    walk(t,1);return'('+terms.sort().join('')+')'}
  const num=[],den=[];
  const walk=(n,s)=>{if(!n.leaf&&(n.op==='*'||n.op==='/')){walk(n.l,s);walk(n.r,n.op==='*'?s:-s)}else{const c=canon(n);if(c!=='1')(s>0?num:den).push(c)}};
  walk(t,1);if(!num.length&&!den.length)return'1';
  return'['+num.sort().join('*')+(den.length?'/'+den.sort().join('/'):'')+']'}
// hardness of one solution, from the values its steps make
function hardness(steps){let h=0;
  if(steps.some(s=>s.v[1]!==1))h+=3;
  if(steps.some(s=>s.v[0]<0))h+=2;
  const big=Math.max(...steps.map(s=>s.v[0]/s.v[1]));if(big>100)h+=2;else if(big>50)h+=1;
  return h+steps.filter(s=>s.op==='/').length}
function solve(nums,target){const T=R(target),sols=new Map();
  const rec=(items,steps)=>{
    if(items.length===1){const t=items[0];if(eq(t.v,T)){const c=canon(t),h=hardness(steps),p=sols.get(c);if(!p||h<p.h)sols.set(c,{tree:t,h})}return}
    for(let i=0;i<items.length;i++)for(let j=0;j<items.length;j++){if(i===j)continue;
      for(const op of['+','-','*','/']){if((op==='+'||op==='*')&&i>j)continue;
        const v=OPS[op](items[i].v,items[j].v);if(!v)continue;
        rec([...items.filter((_,k)=>k!==i&&k!==j),{op,l:items[i],r:items[j],v}],[...steps,{op,v}])}}};
  rec(nums.map(n=>({leaf:true,v:R(n)})),[]);
  const list=[...sols.values()].sort((a,b)=>a.h-b.h);
  return{S:list.length,H:list.length?list[0].h:Infinity,sols:list}}
function accept(nums,target){const{S,H}=solve(nums,target),sum=nums.reduce((a,b)=>a+b,0);
  const why=S===0?'no solution':S<3?`only ${S} distinct solution${S===1?'':'s'} (needs 3 to 9)`:S>9?`${S} distinct solutions (needs 3 to 9)`:H>1?`easiest solution has hardness ${H} (needs 1 or less)`:sum===target?`the four numbers just add up to ${target}`:'';
  return{ok:!why,why,S,H}}
const showTree=(t,top=true)=>t.leaf?String(t.v[0]):(top?'':'(')+showTree(t.l,false)+' '+SYM[t.op]+' '+showTree(t.r,false)+(top?'':')');

