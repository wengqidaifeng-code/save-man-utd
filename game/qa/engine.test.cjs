'use strict';
// 从任意目录运行 node qa/engine.test.cjs，只依赖 Node。任何断言失败均返回非零退出码。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sources = ['season', 'cards', 'campaign', 'engine'].map(name =>
  fs.readFileSync(path.join(__dirname, '../src', name + '.js'), 'utf8')).join('\n');
const { CARDS, SEASON, RUN, ROLES, CORNER, VERSION, PACK, newGame, commit, advance, archive,
  replay, scoreOf, totals, table, cardFor, games, points } = Function('"use strict";\n' + sources +
  '\nreturn {CARDS, SEASON, RUN, ROLES, CORNER, VERSION, PACK, newGame, commit, advance, archive,' +
  'replay, scoreOf, totals, table, cardFor, games, points};')();

const roles = ['coach', 'player', 'rookie'];
const fixtures = ['C03', 'P10', 'P13', 'P14', 'U06', 'P15'];
const N = 10000;
const report = {
  version: VERSION, pack: PACK, sourceSHA256: crypto.createHash('sha256').update(sources).digest('hex'),
  completedPaths: {}, replayChecks: 0, groups: [], failures: [],
  sampling: {runsPerCombination:N, seeds:'0…9999，同组共用开局种子；救火线此前每场固定选 AA。',
    corner:'每组统计首次开球，理论值依次为 s、s·q、(1−s)·r·0.18。另按相同种子跑两种后续操作。',
    match:'两步选择 A/B 对应卡片顺序。只计干预后进失球与预期进球，保留起始比分做胜平负或晋级判断。',
    comparison:'meanGD 为干预后场均净胜球。deltaVsAA 与 halfWidth95 为同种子相对 AA 的平均净胜球变化、近似 95% 置信区间半宽。'},
  corner: [], matches: [], limitations:[
    '固定教学不计入抽样。抽样误差用于检查代码和数值，不能验证现实概率、手感或新手理解度。',
    '不含未实现的处罚、红黄牌、完整报名、赛程延伸及全联盟排名。'
  ]
};
function check(label,fn) {
  try { fn(); report.groups.push(label); }
  catch(err) {
    const message=err.message.slice(0,500);
    report.failures.push({label,message});
    console.error(label, message, err.stack.split('\n').find(x=>x.includes('engine.test.cjs')));
    process.exitCode=1;
  }
}
function assertRoundTrip(g) {
  const original=JSON.stringify(archive(g));
  const rebuilt=replay(JSON.parse(original));
  assert.deepEqual(rebuilt, g);
  assert.equal(JSON.stringify(archive(rebuilt)),original);
  report.replayChecks++;
  return rebuilt;
}
function ledger(m){
  const calc=[...m.start];
  for(const s of m.shots) {
    assert.ok([0,1].includes(s.side) && s.q>0 && s.q<1);
    assert.ok(['进球','封堵','偏出','扑出'].includes(s.outcome));
    if(s.outcome==='进球') calc[s.side]++;
  }
  assert.deepEqual(scoreOf(m),calc);
  [0,1].forEach(side=>{
    const ss=m.shots.filter(s=>s.side===side);
    const xg=ss.reduce((sum,s)=>sum+Math.round(1000*s.q),0)/1000;
    assert.deepEqual(totals(m,side),[ss.length,ss.filter(s=>['进球','扑出'].includes(s.outcome)).length,xg.toFixed(2)]);
  });
  if(m.id==='C03' && m.actions.length===2){
    assert.equal(!!m.pens, calc[0]===calc[1]);
    const [us,them]=m.pens || calc;
    assert.notEqual(us,them);
    assert.equal(m.nextCup,us>them?'C04':null);
  }
}
function checkLeague(g) {
  let earned=0, base=0, gd=-13;
  for(const m of games(g)){
    if(m.id==='U06')continue;
    const [a,b]=scoreOf(m);
    gd+=a-b;
    earned+=a>b?3:a===b?1:0;
    base+=m.id==='P14'?3:0;
  }
  assert.deepEqual(table(g),{earned,base,delta:earned-base,pts:8+earned,gd});
  if(g.role==='coach'){
    let played=0;
    for(const m of [...g.done,g.current])
      if(['P13','P14'].includes(m.id)&&m.actions[0]?.index===0)played+=m.actions.length===1?22:30;
    assert.equal(g.promise,played);
  }
}
function walk(g) {
  const m=g.current;
  ledger(m);
  if(g.mode==='rescue')checkLeague(g);
  if(g.mode==='corner')assert.equal(m.subs,5);
  if(g.screen==='result'){
    assert.equal(m.actions.length,2);
    assert.throws(()=>commit(g,0));
    if(g.mode==='rescue'&&g.done.length<3){
      const child=assertRoundTrip(g);
      advance(child);
      assert.equal(child.current.id,RUN[child.done.length]);
      assertRoundTrip(child);
      return walk(child);
    }
    assert.throws(()=>advance(g));
    assert.equal(g.log.length,g.mode==='rescue'?8:2);
    return 1;
  }
  const options=cardFor(g).options;
  assert.equal(options.length,g.mode==='corner'&&!m.actions.length?3:2);
  assert.equal(new Set(options.map(o=>o.title)).size, options.length);
  assert.throws(()=>advance(g));
  const before=scoreOf(m);
  let paths=0;
  for(const [i,option] of options.entries()){
    const next=replay(archive(g));
    commit(next,i);
    const after=next.current;
    const last=after.actions.at(-1);
    assert.equal(last.title,option.title);
    assert.deepEqual(last.before,before);
    assert.deepEqual(last.after,scoreOf(after));
    assert.deepEqual(after.shots.slice(0,m.shots.length),m.shots);
    assertRoundTrip(next);
    paths+=walk(next);
  }
  return paths;
}
check('角色、比赛、动作和权限',()=>{
  assert.deepEqual(Object.keys(ROLES),roles);
  assert.deepEqual(RUN,fixtures.slice(2));
  assert.deepEqual([points([2,1]),points([0,0]),points([1,2])],[3,1,0]);
  for(const id of fixtures){
    const titles=new Set();
    for(const role of roles){
      const pair=CARDS[id][role];
      assert.equal(pair.length,2);
      for(const c of pair){
        assert.ok(c.title&&c.body);
        assert.equal(c.options.length,2);
        assert.notEqual(c.options[0].style,c.options[1].style);
        for(const o of c.options){
          assert.ok(o.title && o.gain && o.risk && o.note);
          assert.ok(['attack','cover','control'].includes(o.style));
          assert.ok(['far','wide','edge','guard','box','press'].includes(o.zone));
          titles.add(o.title);
          if(id==='U06'&&role==='rookie')assert.match(o.title,/提醒|提示|建议|传话|观察/);
        }
      }
    }
    assert.ok(titles.size>=9);
  }
  for(let d=0;d<3;d++){
    const prompts=roles.map(role=>cardFor(newGame('corner',role,0,true,d)));
    assert.equal(new Set(prompts.map(c=>c.options[0].title)).size,3);
  }
});
check('固定教学三种防守，正确路线可追平，未进仍需决策',()=>{
  for(let d=0;d<3;d++)for(let i=0;i<3;i++){
    const g=newGame('corner','coach',1,true,d);
    commit(g,i);
    assert.deepEqual(scoreOf(g.current),d===i?[2,2]:[1,2], 'def='+d+', route='+i);
    assert.equal(cardFor(g).options.length,2);
    const again=newGame('corner','coach',297,true,d);
    commit(again,i);
    assert.deepEqual(again.current.shots,g.current.shots);
  }
});
check('教学追平后再压会遇到绝杀、反击失球、扑救三种分支',()=>{
  for(let d=0;d<3;d++){
    const g=newGame('corner','coach',93,true,d);
    commit(g,d);
    const protect=replay(archive(g));
    commit(protect,0);
    assert.deepEqual(scoreOf(protect.current),[2,2]);
    commit(g,1);
    assert.deepEqual(scoreOf(g.current),[[3,2],[2,3],[2,2]][d]);
  }
});
check('同一脚球按职责分别记录样本，新援不冒领欧冠出场',()=>{
  for(const id of ['C03','P10']){
    const a=newGame(id,'player',44), b=newGame(id,'rookie',44);
    commit(a,0);commit(b,0);
    assert.notEqual(a.current.actions[0].job,b.current.actions[0].job);
  }
  const g=newGame('rescue','rookie',44);
  for(let i=0;i<2;i++){commit(g,0);commit(g,1);advance(g)}
  commit(g,0);commit(g,1);
  assert.equal(g.current.id,'U06');
  assert.ok(g.current.actions.every(a=>a.job.startsWith('观察')));
});
for (const role of roles) for(const mode of ['corner','C03','P10','rescue']){
  const key=mode+'/'+role;
  check('全部路径及存档 '+key,()=>{
    let paths=0;
    for(const training of mode==='corner'?[true,false]:[false]){
      for(const def of mode==='corner'?[0,1,2]:[0]){
        const start=newGame(mode,role,42,training,def);
        paths+=walk(assertRoundTrip(start));
      }
    }
    assert.equal(paths,({corner:36,C03:4,P10:4,rescue:256})[mode]);
    report.completedPaths[key]=paths;
  });
}
check('中场换人不占窗口、轮换按分钟累计、旧记录不串局',()=>{
  // 只改变最后一轮，以原稿前三场为对照。欧冠比分的变动不应改变联赛总表。
  for(const [goals,pts,gd,delta] of [[1,11,-13,0],[2,12,-12,1],[3,14,-11,3]]){
    const done=RUN.slice(0,3).map(id=>({id,start:id==='U06'?[8,0]:SEASON[id].base,shots:[]}));
    const current={id:'P15',start:[goals,2],shots:[]};
    assert.deepEqual(table({done,current,screen:'result'}),{earned:pts-8,base:3,pts,gd,delta});
  }
  for(const role of roles) for(const i of [0,1]){
    const c=newGame('C03',role,17);
    commit(c,i);
    assert.equal(c.current.subs,Number(role==='rookie'||role==='coach'&&i===0));
    assert.equal(c.current.windows,0);
  }
  for(const a of [0,1])for(const b of [0,1]){
    const g=newGame('rescue','coach',0xffffffff);
    const original=archive(g);
    for(const i of [a,b]){
      commit(g,i);
      assert.deepEqual([g.current.subs,g.current.windows],i?[0,0]:[1,1]);
      commit(g,0);advance(g);
    }
    assert.equal(g.promise,30*(2-a-b));
    const prior=table(g);
    commit(g,0);commit(g,1);
    assert.deepEqual(table(g),prior);
    assert.equal(replay(original).promise,0);
    assertRoundTrip(g);
  }
});
check('拒绝错版、损坏存档和越界操作',()=>{
  const a=archive(newGame('corner','coach',0));
  for(const bad of [{pack:'old'},{version:'2'},{mode:'foo'},{role:'x'},{role:['coach']},
      {screen:'unknown'},{seed:-1},{seed:2**32},{seed:'0'},{seed:0.5},{training:1},{def:3},
      {log:['0']},{log:[-1]},{log:[3]},{log:[0,2]},{log:[0,1,1]},{log:new Array(9).fill(0)},
      {screen:'result',log:[0]},{mode:'C03',log:[2]}]){
    assert.throws(()=>replay({...a,...bad}),JSON.stringify(bad));
  }
  assert.throws(()=>replay(null));
  const g=newGame('corner','coach',0);
  assert.throws(()=>commit(g,3));
  assert.deepEqual(a,archive(g));
});
const round = x => Number(x.toFixed(5));
function paired(sum, sq) {
  const mean=sum/N;
  const variance=Math.max(0,(sq-sum*mean)/(N-1));
  return {deltaVsAA:round(mean),halfWidth95:round(1.96*Math.sqrt(variance/N))};
}
check('九组角球理论概率、反击、二次选择',()=>{
  for(const [d,def] of CORNER.entries()){
    for(const [i,[s,q,r]] of def.entries()){
      const expected=[s,s*q,(1-s)*r*.18];
      const observed=[0,0,0];
      const endings=[0,0];
      for(let seed=0;seed<N;seed++){
        for(const follow of [0,1]){
          const g=newGame('corner','coach',seed,false,d);
          commit(g,i);
          if(!follow){
            const first=g.current.shots[0];
            if(first?.side===0)observed[0]++;
            if(first?.outcome==='进球')observed[first.side+1]++;
          }
          commit(g,follow);
          const [us,them]=scoreOf(g.current);
          endings[follow]+=us-them;
        }
      }
      const actual=observed.map(n=>n/N);
      const errors=expected.map((p,k)=>(actual[k]-p)/Math.sqrt(p*(1-p)/N));
      report.corner.push({def:d,route:i,expected:expected.map(round),actual:actual.map(round),z:errors.map(round),
        finalGDByFollow:endings.map(x=>round(x/N))});
      assert.ok(errors.every(x=>Math.abs(x)<5),'角球频率偏离理论超过五倍标准误，def='+d+', route='+i);
    }
  }
});
function prefix(id,role,seed){
  if(!RUN.includes(id))return newGame(id,role,seed);
  const g=newGame('rescue',role,seed);
  for(let j=0;j<RUN.indexOf(id);j++){
    commit(g,0);commit(g,0);advance(g);
  }
  return g;
}
const combos=[[0,0],[0,1],[1,0],[1,1]];
for(const id of fixtures)for(const role of roles){
  check('成对模拟 '+id+'/'+role,()=>{
    const stats=combos.map(()=>({gf:0,ga:0,xgf:0,xga:0,w:0,d:0,psWin:0,psLoss:0,diff:0,sq:0}));
    let balancedPens=false;
    for(let seed=0;seed<N;seed++){
      const g=prefix(id,role,seed);
      const base=g.current;
      const [initial,against]=scoreOf(base);
      let gdAA=0;
      for(let k=0;k<combos.length;k++){
        const [a,b]=combos[k];
        // 各选项从同一时点开球，仅拷贝引擎会追加内容的数组。每次模拟的积分与负荷独立。
        const run={...g,current:{...base,shots:base.shots.slice(),actions:[]},log:g.log.slice(),done:g.done.slice()};
        commit(run,a);commit(run,b);
        const m=run.current;
        const [us,them]=scoreOf(m);
        const t=stats[k];
        t.gf+=us-initial;t.ga+=them-against;
        for(let i=base.shots.length;i<m.shots.length;i++){
          const s=m.shots[i];
          if(s.side)t.xga+=s.q;
          else t.xgf+=s.q;
        }
        if(us>them)t.w++;
        if(us===them)t.d++;
        if(id==='C03'){
          if(m.pens){
            assert.equal(us,them);
            const [home,away]=m.pens;
            assert.notEqual(home,away);
            if(home>away)t.psWin++;
            else t.psLoss++;
          }
          const qualify=us>them||(us===them&&m.pens[0]>m.pens[1]);
          assert.equal(m.nextCup,qualify?'C04':null);
        }
        const gd=(us-initial)-(them-against);
        if(k===0)gdAA=gd;
        t.diff+=gd-gdAA;
        t.sq+=(gd-gdAA)**2;
      }
      assert.equal(base.actions.length,0);
    }
    const rows=stats.map((t,k)=>{
      const [a,b]=combos[k];
      const names=[a,b].map((n,p)=>CARDS[id][role][p].options[n]);
      if(id==='C03'){
        assert.equal(t.psWin+t.psLoss,t.d);
        if(t.psWin&&t.psLoss)balancedPens=true;
      }
      return {
        actions:['AA','AB','BA','BB'][k],styles:names.map(o=>o.style),
        meanGD:round((t.gf-t.ga)/N),xGF:round(t.xgf/N),xGA:round(t.xga/N),
        WDL:[t.w,t.d,N-t.w-t.d],
        ...(id==='C03'?{shootoutWL:[t.psWin,t.psLoss],advancing:t.w+t.psWin}:{}),
        ...paired(t.diff,t.sq)
      };
    });
    if(id==='C03')assert.ok(balancedPens);
    report.matches.push({id,role,rows});
  });
}
report.totalPaths=Object.values(report.completedPaths).reduce((a,b)=>a+b,0);
report.simulatedMatches=report.matches.length*combos.length*N;
report.simulatedCorners=report.corner.length*2*N;
report.ok=!report.failures.length;
fs.writeFileSync(path.join(__dirname,'simulation.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({ok:report.ok,groups:report.groups.length,failed:report.failures.length,
  paths:report.totalPaths,replayChecks:report.replayChecks,matches:report.simulatedMatches,corners:report.simulatedCorners,
  path:'qa/simulation.json'}));
