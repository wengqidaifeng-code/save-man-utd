// OT26 v1 format, 52 bits for a replay and 8 for transcription checks.
// The site receives no saves. Only the client reads the URL fragment.
const SITE='https://wengqidaifeng-code.github.io/save-man-utd/';
const ALPHABET='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const paths=['corner','rescue','C03','P10'],identities=['coach','player','rookie'];
function checksum(bits,width=52){
  let crc=0x93;
  for(let i=0;i<width;i++){
    crc=((crc<<1)&255)^(((crc>>7)^Number(bits&1n))?7:0);
    bits>>=1n;
  }
  return crc;
}
function encode(a){
  if(a.mode==='summer')return encodeCareer(a);
  if(a.moves)return encodeStaff(a);
  if(a.orders)return encodeClub(a);
  // 七场线的 17 项二选一操作用最高位的 1 标记长度，旧 12 位码按原格式读取。
  if(a.mode==='seven'){
    const moves=a.log.reduce((r,n)=>r*2+n,1);
    const flags=identities.indexOf(a.role)*4+['match','story','result'].indexOf(a.screen);
    let bits=(BigInt(a.seed)<<22n)+BigInt(flags*262144+moves);
    bits=bits*256n+BigInt(checksum(bits,54));
    let code='';
    for(let i=0;i<13;i++){code=ALPHABET[Number(bits&31n)]+code;bits>>=5n}
    return 'S'+code.slice(0,4)+'-'+code.slice(4,9)+'-'+code.slice(9);
  }
  const flags=paths.indexOf(a.mode)*64+identities.indexOf(a.role)*16+a.def*4+Number(a.training)*2+Number(a.screen==='result');
  const moves=a.log.reduce((r,n)=>2*r+n,0);
  let bits=(BigInt(a.seed)<<20n)+BigInt(flags*4096+a.log.length*256+moves);
  bits=bits*256n+BigInt(checksum(bits));
  let code='';
  for(let i=0;i<12;i++){code=ALPHABET[Number(bits&31n)]+code;bits>>=5n}
  return code.match(/.{4}/g).join('-');
}
function decode(raw){
  if(/^L[78]\./.test(raw.trim()))return decodeCareer(raw.trim());
  if(raw.trim().startsWith('M6.'))return decodeStaff(raw.trim());
  const str=raw.toUpperCase().replace(/[-\s]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
  if(str.length>=13&&str[0]==='R')return decodeClub(str);
  if(str.length===14&&str[0]==='S'){
    let n=0n;
    for(const ch of str.slice(1)){
      const v=ALPHABET.indexOf(ch);if(v<0)throw Error();
      n=n*32n+BigInt(v);
    }
    const bits=n>>8n;
    if(checksum(bits,54)!==Number(n&255n))throw Error();
    const flags=Number((bits>>18n)&15n),log=[];
    let history=Number(bits&262143n);if(!history)throw Error();
    while(history>1){log.unshift(history&1);history>>=1}
    return replay({version:VERSION,pack:PACK,mode:'seven',role:identities[flags>>2],
      screen:['match','story','result'][flags&3],seed:Number(bits>>22n),log,def:0,training:false});
  }
  if(str.length!==12)throw Error();
  let bits=0n;
  for(const letter of str){
    const n=ALPHABET.indexOf(letter);if(n===-1)throw Error();
    bits=32n*bits+BigInt(n);
  }
  if(Number(bits&255n)!==checksum(bits>>8n))throw Error();
  bits>>=8n;
  const flags=Number((bits>>12n)&255n),len=Number((bits>>8n)&15n);
  const mode=paths[flags>>6],role=identities[flags>>4&3],training=!!(flags&2),def=flags>>2&3;
  if(len>8||(mode!=='corner'&&(training||def)))throw Error();
  let data=Number(bits&255n);
  const log=[];
  for(let i=0;i<len;i++){log.unshift(i===len-1?data:data%2);data>>=1}
  const a={version:VERSION,pack:PACK,seed:Number(bits>>20n),mode,role,training,def,log,screen:flags&1?'result':'match'};
  const game=replay(a);
  if(encode(archive(game)).replace(/-/g,'')!==str)throw Error();
  return game;
}
function qrGraphic(url){
  const qr=qrcode(0,'M');qr.addData(url);qr.make();
  const n=qr.getModuleCount(),dots=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))dots.push(`M${x} ${y}h1v1h-1Z`);
  return `<svg role="img" aria-label="手机扫码打开游戏" viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path fill="#111" d="${dots.join('')}"/></svg>`;
}
let incoming=null, challenger=null;
function challengeDialog(){
  const url=SITE+'#duel='+encode(archive(g));
  modal('发起角球挑战',`<div class="transfer">
    <div class="scan">${url.length>1600?"赛季进度较长，请复制链接":qrGraphic(url)}</div>
    <b>90+3′　曼联 1–2 水晶宫</b>
    <p>让朋友用相同的身份、站位和随机种子试一次。完成两次选择后，才会看到你的路线和比分。</p>
    ${button('copyDuel','复制挑战链接','red full')}
    <p class="fine">只分享这次角球，不含其他赛程。对方的结果不会自动发回。</p></div>`);
  attachCopy('copyDuel',url);
}
function transferDialog(k){
  const items=Object.keys(saved).sort((a,b)=>saved[b].ts-saved[a].ts);
  const slot=k==='public'?null:k||(['match','result','story','camp','news','touch'].includes(screen)?g.mode:items[0]);
  const a=saved[slot]?.game,code=a?encode(a):'';
  const url=SITE+(code?'#play='+code:'');
  modal(a?'换设备玩':'分享游戏',`<div class="transfer">
    ${a&&items.length>1?`<select aria-label="选择要带走的存档" id="slot">${items.map(i=>`<option value="${i}" ${i===slot?'selected':''}>${MODES[i].name} · ${ROLES[saved[i].game.role]}</option>`).join('')}</select>`:''}
    <div class="scan">${url.length>1600?"赛季进度较长，请复制链接":qrGraphic(url)}</div>
    <b>${a?`${MODES[slot].name} · ${ROLES[a.role]} · ${a.moves?.length??(a.log.length+(a.news?.length||0)+(a.orders?.length||0))} 次决定`:'用手机浏览器扫码打开'}</b>
    ${a?`<div class="passcode">${code}</div>`:''}
    <p class="fine">${a?'此码包含你的对局进度。发给朋友开新局，请选择下方的公开入口。':'任何人都可以扫码开玩。此链接不含个人进度，每位玩家独立存档。'}</p>
    ${button('copyURL',a?'复制带进度的链接':'复制游戏链接','full')}
    ${a?button('sharePlain','分享游戏 · 不带进度','red full'):items.length?button('device','带走我的进度','full'):''}
    <label for="importCode">在这台设备上接着玩</label><form id="importForm"><input id="importCode" autocomplete="off" autocorrect="off" autocapitalize="off" maxlength="16384" placeholder="输入进度码" aria-label="进度码"><button class="btn red" type="submit">读取</button></form>
    <div id="codeError" role="alert"></div></div>`);
  if($('#slot'))$('#slot').onchange=ev=>transferDialog(ev.target.value);
  $('#importForm').onsubmit=ev=>{
    ev.preventDefault();
    try{previewSave($('#importCode').value)}catch{$('#codeError').textContent='进度码有误，请检查字母和数字。'}
  };
  attachCopy('copyURL',url);
}
function attachCopy(id,url){
  $('#pop [data-act='+id+']').onclick=async ev=>{
    ev.stopPropagation();const b=ev.currentTarget;
    try{await navigator.clipboard.writeText(url);b.textContent='已复制'}
    catch{const el=document.createElement('input');el.readOnly=true;el.value=url;b.replaceWith(el);el.select()}
  };
}
function previewSave(code){
  const run=decode(code);
  incoming=run;
  const m=run.current;
  modal('接着这一局玩？',`<h4>${MODES[run.mode].name} · ${ROLES[run.role]}</h4>
    <p>${run.screen==='story'?meeting(run).name:run.screen==='touch'?m.minute+'′ 临场指挥':run.screen==='camp'?'赛前备战 · '+SEASON[m.id].opp:run.screen==='news'?bulletin(run).title:'曼联 '+scoreOf(m).join('–')+' '+SEASON[m.id].opp+'　'+(run.screen==='result'?'已完场':m.clock[m.actions.length])}</p>
    <p>${saved[run.mode]?'确认后将替换这台设备上该赛程的进度。':'确认后会在这台设备上保存一份进度。'}两台设备之后各自存档。</p>
    <div class="row">${button('close','取消')}${button('acceptSave','继续游戏','red')}</div>`);
}
function checkLink(){
  if(['#cards','#signings','#gallery','#bus','#drone','#stories','#pressure','#career','#verdict','#player','#rookie','#media','#coach','#summer'].includes(location.hash)){
    const target=location.hash.slice(1);
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    if(pop.open)pop.close();
    if(target==='coach'||target==='summer'){mode=target==='summer'?'summer':'seven';role='coach';screen='setup';render()}
    else if(['pressure','career','verdict','player','rookie'].includes(target)){dispatch('back');if(['player','rookie'].includes(target)){dispatch('storymode:seven');dispatch('chooseRole:'+target)}else dispatch(target==='pressure'?'pressurestart':'verdict')}
    else if(target==='signings')startSigningBook();
    else if(target==='media'){dispatch('back');dispatch('showmedia')}
    else if(target==='drone'||target==='stories'){dispatch('back');dispatch(target==='drone'?'paper:3':'files')}
    else if(target==='bus'){dispatch('back');dispatch('bus')}
    else {group=target==='gallery'?6:0;screen='album';render()}
    return;
  }
  const duel=location.hash.startsWith('#duel=');
  if(!duel&&!location.hash.startsWith('#play='))return;
  const raw=location.hash.slice(6);
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  try{
    if(!duel){previewSave(raw);return}
    const ref=decode(raw);
    if(ref.mode!=='corner'||ref.screen!=='result')throw Error();
    incoming=ref;
    modal('朋友发来一记角球',`<h4>90+3′　曼联 1–2 水晶宫</h4>
      <p>你是${ROLES[ref.role]}，面对${DEFENCE[ref.def][0]}。做完两次决定，就能对比你和朋友的选择。</p>
      <p class="fine">挑战不会覆盖你的个人进度。中途退出可从原链接重新开始。</p>
      <div class="row">${button('close','取消')}${button('acceptDuel','接受挑战','red')}</div>`);
  }catch{notify('这个进度码无效，原来的存档已保留。')}
}

// 每个符号占五位，按名单索引写入十一人，保留旧码解码器。
const CLUB_SCREENS=['story','camp','match','result','news'];
function clubCheck(s){
 let bits=1n;
 for(const x of s)bits=bits*32n+BigInt(ALPHABET.indexOf(x));
 return checksum(bits,s.length*5+1);
}
function encodeClub(a){
 let s='R'+ALPHABET[(a.mode==='seven'?15:0)+identities.indexOf(a.role)*5+CLUB_SCREENS.indexOf(a.screen)];
 for(let i=0;i<7;i++)s+=ALPHABET[Math.floor(a.seed/32**i)%32];
 const fields=[a.log.length,a.news.length,...a.log,...a.news];
 for(const [p,d,...xi] of a.orders)fields.push(p*3+d,...xi.map(n=>numbers.indexOf(n)));
 s+=fields.map(x=>ALPHABET[x]).join('');
 const crc=clubCheck(s);
 return s+ALPHABET[crc>>5]+ALPHABET[crc%32];
}
function decodeClub(str){
 if(str.length>116||[...str].some(x=>!ALPHABET.includes(x)))throw Error();
 const data=[...str].map(x=>ALPHABET.indexOf(x));
 if(data.pop()+data.pop()*32!==clubCheck(str.slice(0,-2)))throw Error();
 const [,flags,...rest]=data;
 const seed=rest.splice(0,7).reduceRight((v,x)=>32*v+x,0);
 const l=rest.shift(),k=rest.shift(),log=rest.splice(0,l),news=rest.splice(0,k),orders=[];
 if(flags>29||log.length!==l||news.length!==k||rest.length%12)throw Error();
 while(rest.length){
  const v=rest.shift();orders.push([Math.floor(v/3),v%3,...rest.splice(0,11).map(i=>numbers[i])]);
 }
 return replay({version:VERSION,pack:PACK,mode:flags>=15?'seven':'rescue',role:identities[Math.floor(flags%15/5)],screen:CLUB_SCREENS[flags%5],seed,training:false,def:0,log,news,orders});
}
