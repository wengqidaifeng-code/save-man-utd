// 离任后保留曼联赛季快照，另行推演虚构俱乐部的短约。
const JOBS_OPEN=[
 ['北港竞技','英格兰次级联赛 · 保级',0,6,78,48],
 ['河畔青年','荷兰顶级联赛 · 青训',32,8,84,55],
 ['博斯普鲁斯城','土耳其顶级联赛 · 争欧战',52,11,75,63],
 ['曼联','重返老特拉福德 · 临时救火',72,12,71,67]
];
const JOB_PLANS=['回收反击','控球轮换','前场高压'];
const JOB_RIVALS=['高位造越位','密集低位','后场短传'];
function jobOpen(j,i){
 return !!JOBS_OPEN[i]&&j.rep>=JOBS_OPEN[i][2]&&(i!==3||j.history.some(x=>x.ok))&&j.history.at(-1)?.rejected!==i;
}
function nextOpponent(j,seed){
 const t=j.team;
 return Math.floor(roll(seed,1740+j.weeks,t.id+17)*3);
}
function jobStep(j,seed,k,level){
 if(j.finished||!Number.isInteger(k))throw Error('执教履历已结束');
 if(!j.team){
  const i=k-10;
  if(i===4&&j.wait<2){j.wait++;j.weeks+=4;j.rep=bound(j.rep+5);return}
  if(!jobOpen(j,i))throw Error('该岗位尚未开放');
  const [, , ,target,energy,morale]=JOBS_OPEN[i];
  j.team={id:i,target,energy,morale,points:0,results:[],youth:0};
  return;
 }
 const t=j.team,plan=k-15;
 if(plan<0||plan>2)throw Error('无效比赛指令');
 const rival=nextOpponent(j,seed),index=t.results.length;
 const correct=plan===rival,repeat=t.results.slice(-2).filter(x=>x.plan===plan).length;
 const strength=(t.morale-50)*.0015+(t.energy-75)*.002+(.012*t.id)-level*.012;
 const attack=.18+strength+[0,-.02,.093][plan]+(correct?.09:0)-repeat*.025;
 const danger=.2-strength+[-.05,.015,.08][plan]-(correct?.055:0)+repeat*.025;
 let a=0,b=0;
 for(let z=0;z<6;z++){
  if(roll(seed,2200+j.weeks,z+20*t.id)<bound(attack,.05,.56))a++;
  if(roll(seed,2200+j.weeks,z+10+20*t.id)<bound(danger,.05,.56))b++;
 }
 t.results.push({a,b,plan,rival,correct});
 t.points+=points([a,b]);if(plan===1)t.youth++;
 t.energy=bound(t.energy+[3,12,-13][plan]);t.morale=bound(t.morale+Math.sign(a-b)*7);
 j.weeks++;
 if(index===5){
  const ok=t.points>=t.target&&(t.id!==1||t.youth>=2);
  const delta=ok?14+Math.max(0,t.points-t.target):Math.max(-12,t.points-t.target-3);
  j.rep=bound(j.rep+delta);
  j.history.push({...t,ok,delta,rejected:!ok&&t.id!==0?t.id:-1});
  j.wait=0;delete j.team;
  if(j.history.length>=4||ok&&t.id===3)j.finished=true;
 }
}
