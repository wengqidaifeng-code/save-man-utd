'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const source=['season','cards','campaign','engine','transfer'].map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
const {newGame,commit,advance,table,scoreOf,archive,replay,encode,decode,seasonRecap,cardFor,meeting,progressNote,SEASON}=new Function(source+';return {newGame,commit,advance,table,scoreOf,archive,replay,encode,decode,seasonRecap,cardFor,meeting,progressNote,SEASON}')();
let paths=0,checks=0,won=0,miss=0;
const games=['P11','U05','P12','P13','P14','U06','P15'];
function restore(g){
  const a=archive(g);const code=encode(a);
  assert.deepEqual(replay(JSON.parse(JSON.stringify(a))),g);
  assert.deepEqual(decode(code),g);
  assert.throws(()=>decode(code.slice(0,-1)+(code.endsWith('0')?'1':'0')));
  checks++;
}
for(const role of ['coach','player','rookie']){
  const stats=[];
  for(let k=0;k<2048;k++){
    const seed=k===0?0xffffffff:k;
    for(let version=0;version<4;version++){
      const g=newGame('seven',role,seed);
      let earned=0,gd=-5;
      for(const [n,id] of games.entries()){
        let m=g.current;
        assert.equal(m.id,id);
        if([0,3,6].includes(n)){
          assert.equal(g.screen,'story');assert.equal(m.shots.length,0);
          assert.equal(meeting(g).options.length,2);
          if(k<3)restore(g);
          commit(g,(version+(k>>n))%2);
          m=g.current;
        }
        if(k<3)restore(g);
        const before=table(g);
        for(let j=0;j<2;j++){
          assert.equal(g.screen,'match');assert.equal(cardFor(g).options.length,2);
          const i=((k>>((2*n+j)%11))+(version>>j))%2;
          if(role==='rookie'&&id[0]==='U')assert.ok(cardFor(g).options.every(o=>/提醒|提示|标出/.test(o.title)));
          commit(g,i);
          if(k<3)restore(g);
          if(id==='U05'&&role==='coach'){assert.equal(m.windows,0);assert.equal(m.subs,m.actions[0].index?0:2)}
          if(id==='P12'&&role==='coach')assert.deepEqual([m.subs,m.windows],[4+j,2+j]);
          if(n<3)assert.equal(g.promise,0);
          if(id[0]==='U'&&role==='rookie')assert.ok(m.actions[j].job.includes('观察'));
        }
        const [a,b]=scoreOf(m);
        assert.equal(g.screen,'result');
        if(id[0]==='P'){earned+=a>b?3:a===b?1:0;gd+=a-b}
        else assert.deepEqual(before,table(g));
        assert.equal(table(g).pts,8+earned);
        assert.equal(table(g).gd,gd);
        assert.ok(g.load>=0&&g.load<=2);
        assert.ok(seasonRecap(g).every(x=>x&&!x.includes('undefined')));
        if(n<6){advance(g);if(k<3)restore(g)}
      }
      assert.equal(g.log.length,17);assert.equal(g.notes.length,3);
      assert.equal(table(g).base,3);
      if(g.role==='coach')assert.equal(g.promise,30*g.done.slice(3,5).filter(m=>!m.actions[0].index).length);
      if(role==='rookie')assert.ok(progressNote(g).includes('/10'));
      if(k<3)assert.throws(()=>advance(g));
      if(earned>=6)won++;else miss++;
      stats[version]=(stats[version]||0)+earned;
      paths++;
    }
  }
  console.log(role,stats.map(x=>(x/2048).toFixed(2)));
}
assert.ok(won&&miss);
assert.equal(decode('0000-0Q82-200K').mode,'corner');
console.log('PASS',paths,'campaigns',checks,'local and code restores',won,'target met',miss,'review');
