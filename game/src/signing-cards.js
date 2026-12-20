// A signing belongs to the current career. Market IDs deliberately overlap some photo IDs.
const signedIds=run=>Object.keys(run?.career?.contracts||{}).map(Number).filter(n=>RECRUITS[n]&&!run.career.sold[n]);
const kitEscape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const legacyNames=['Nolan','Ortiz','Pereira','Leon Weber','Ellis','Mateo'];
const backNames={'Alexis Mac Allister':'Mac Allister','Enzo Le Fée':'Le Fée','Micky van de Ven':'Van de Ven','Frenkie de Jong':'De Jong','Robin Le Normand':'Le Normand','Milan van Ewijk':'Van Ewijk'};
function signingData(run,n){
 const d=SCOUT[n],full=d?.en||legacyNames[n-50],p=run?.club?.squad[n],t=run?.career?.contracts[n];
 const signed=!!(t&&p&&!run.career.sold[n]),pos=SQUAD[n][1],rating=overall(n);
 const surname=(backNames[full]||full.split(' ').at(-1)).toUpperCase();
 const crest=signed?shirt(run,n):null;
 const played=signed?games(run).filter(m=>m.ratings?.some(r=>r.n===n&&r.mins>0)):[];
 const first=played[0],goal=played.find(m=>m.ratings.some(r=>r.n===n&&r.goals)),assist=played.find(m=>m.ratings.some(r=>r.n===n&&r.assists));
 const clean=pos==='GK'&&played.find(m=>scoreOf(m)[1]===0&&m.ratings.some(r=>r.n===n&&r.mins>=60));
 const milestones=[['首秀',first],['首球',goal],['首次助攻',assist],['首次零封',clean],['十场里程碑',played[9]]].filter(x=>x[1]);
 const phase=played.length>=10?'十场纪念':clean?'零封纪念':goal?'首球纪念':assist?'助攻纪念':first?'首秀纪念':signed?t.loan?'租借加盟':'签约纪念':'球探预览';
 const level=!signed?'':t.joined===run.current.id?'–':p.med||ruledOut(run,n)?'E':TIER[bound(Math.round(2.5+readiness(p)/9),0,4)];
 const colors=played.length>=10||goal||clean?['#ffe184','#e88019']:t?.loan?['#78f6fd','#3470e6']:pos==='GK'?['#81ffc4','#138479']:rating>=85?['#ffe398','#eb9436']:pos.endsWith('B')?['#93ceff','#3167ed']:pos.endsWith('M')?['#efabff','#9940ff']:['#ffac97','#ff2547'];
 return {n,d,full,club:d?.club||RECRUITS[n][2],p,t,signed,pos,rating,surname,number:crest,played,milestones,phase,level,colors};
}
let signingSerial=0;
function signingFace(x){
 const {n,full,surname,pos,rating,number,phase,signed,level,t,colors:[ice,deep]}=x;
 const id='sg'+(++signingSerial),ref=s=>`url(#${id+s})`;
 const letters=full.split(' ').map(w=>w[0]).filter((_,i,a)=>!i||i===a.length-1).join('').toUpperCase();
 const label=number??letters;
 const tags=pos==='GK'?['扑救','手型','开球','反应','出击','站位']:['速度','射门','传球','盘带','防守','身体'];
 const width=(s,len,size)=>`textLength="${Math.min(len,s.length*size)}" lengthAdjust="spacingAndGlyphs"`;
 const accent=signed?t.loan?'ON LOAN':'UNITED':'SCOUT';
 return `<svg class="foil signed-face ${pos==='GK'?'keeper':''}" viewBox="0 0 300 426" xmlns="http://www.w3.org/2000/svg" text-anchor="middle" role="img" aria-label="${kitEscape(full)} · ${phase} · ${number?number+' 号':'尚未加盟'}" data-player="${n}">
 <defs>
 <linearGradient id="${id}rim" x1="0" x2=".9" y2="1"><stop stop-color="${deep}"/><stop offset=".18" stop-color="#fff"/><stop offset=".35" stop-color="${ice}"/><stop offset=".52" stop-color="${deep}"/><stop offset=".73" stop-color="#fff"/><stop offset="1" stop-color="${deep}"/></linearGradient>
 <linearGradient id="${id}base" x2="0" y2="1"><stop stop-color="#080811" stop-opacity="0"/><stop offset=".29" stop-color="#0a0a13" stop-opacity=".88"/><stop offset=".55" stop-color="#0c0d17"/><stop offset="1" stop-color="#06070c"/></linearGradient>
 <linearGradient id="${id}tag"><stop stop-color="${deep}" stop-opacity=".2"/><stop offset=".5" stop-color="${ice}" stop-opacity=".45"/><stop offset="1" stop-color="${deep}" stop-opacity=".2"/></linearGradient>
 <path id="${id}arc" d="M54 141 Q150 99 246 141"/>
 </defs>
 <image class="sign-photo" width="300" height="315" preserveAspectRatio="xMidYMid slice"/>
 <g fill="#fff" font-family="Arial, sans-serif" font-weight="900">
 <path d="M0 0H300V47L264 87H237L260 9H96L72 95H0Z" fill="#090914" opacity=".79"/>
 <path d="M0 95H72L96 9H260L237 87H264L300 47M7 295V166L18 151V106M293 295V166L282 151V106" stroke="${ref('rim')}" stroke-width="2" fill="none"/>
 <text x="44" y="53" font-size="49" letter-spacing="-2">${rating}</text>
 <text x="42" y="82" fill="${ice}" font-size="24">${CARD_POS[pos]||pos}</text>
 ${signed?`<image href="${BADGE}" x="240" y="16" width="51" height="51"/><path d="M245 70H296L282 104H232Z" fill="#101014" stroke="${ice}"/><text x="264" y="96" font-size="26" fill="${ice}">${level}</text>`:`<text x="272" y="42" font-size="19" fill="${ice}">26</text><text x="265" y="65" font-size="19">27</text>`}
 <g class="sign-print" stroke="#0005" stroke-width="2" paint-order="stroke" fill="#fff8e9">
 <text font-size="25" letter-spacing="1.1"><textPath href="#${id}arc" startOffset="50%" ${width(surname,164,17)}>${kitEscape(surname)}</textPath></text>
 <text x="150" y="243" font-size="130" letter-spacing="3" ${width(String(label),155,76)} stroke-width="3" font-family="Bahnschrift,Arial,sans-serif">${kitEscape(label)}</text></g>
 ${signed?`<text class="sign-no" x="149" y="224" font-size="18">#${number}</text>`:''}
 <path d="M0 217H300V426H0Z" fill="${ref('base')}"/>
 <path d="M12 282H288L275 340H25Z" fill="${ref('tag')}"/>
 <path d="M10 282H290M23 340H277" stroke="${ref('rim')}" fill="none" stroke-width="2"/>
 <path d="M68 283L86 253H214L232 283Z" fill="#100f16" stroke="${ice}" stroke-width="1.6"/>
 <text x="150" y="275" fill="${ice}" font-size="18" letter-spacing="2">${phase}</text>
 <text x="150" y="319" font-size="29" ${width(full,245,16)}>${kitEscape(full)}</text>
 ${tags.map((tag,i)=>`<text x="${40+44*i}" y="363" fill="${ice}" font-size="16">${tag}</text><text x="${40+44*i}" y="387" font-size="22">${SQUAD[n][2+i]}</text>`).join('')}
 <text x="150" y="412" font-size="14" letter-spacing="2.2" fill="${ice}">${accent}　/　${String(n).padStart(3,'0')}</text>
 <path d="M5 5H295V421H5Z" fill="none" stroke="${ref('rim')}" stroke-width="7"/>
 <path d="M5 327L21 344V394L44 420M295 327L279 344V394L256 420" fill="none" stroke="${ice}" stroke-width="2"/>
 </g></svg>`;
}
function signingTile(run,n,large=false,act='profile:'+n){
 const x=signingData(run,n);
 const face=`<span class="laminate" style="--delay:-${n%7*.51}s">${signingFace(x)}</span>`;
 if(large)return `<div class="pcard jumbo signing-large">${face}</div>`;
 const line=x.signed?`${x.t.loan?'租借':'曼联'} · ${x.number} 号`:x.club;
 return `<button class="pcard signing-tile" data-act="${act}">${face}<span class="cnname">${SQUAD[n][0]}</span><span class="fitness">${line}</span></button>`;
}
function signingNotes(run,n){
 const x=signingData(run,n);
 if(!x.signed)return `<p class="fine">球探预览 · ${x.club} · ${x.d.born} 年生。签约后显示队徽和正式号码。</p>`;
 const record=x.milestones.map(([label,m])=>`<div><b>${label}</b><span>${SEASON[m.id].date}　${SEASON[m.id].opp}</span><b>${scoreOf(m).join('–')}</b></div>`).join('');
 return `<section class="sign-notes"><b>${x.t.loan?'租自':'来自'}${x.club} · ${x.number} 号 · ${x.t.window||'签约'} ${x.t.joined?SEASON[x.t.joined].date:''}</b>
 <p>${x.played.length} 场　${x.p.mins} 分钟　${x.p.goals} 球　${x.p.assists} 助攻</p>${record||'<small>等待曼联首秀</small>'}</section>`;
}
let signingRun=null;
const signingFilter={page:0,query:'',scope:'all'};
function startSigningBook(){
 signingRun=null;
 if(saved.summer?.game){
  try{signingRun=replay(saved.summer.game)}catch{notify('本机赛季暂时无法读取，展示球探预览。')}
 }
 Object.assign(signingFilter,{page:0,query:'',scope:signedIds(signingRun).length?'signed':'all'});
 group=7;screen='album';render();
}
function signingBook(){
 const total=signedIds(signingRun).length;
 return `${head('转会卡册')}<section class="roster"><div class="albumhead"><div><small>SCOUTING　 /　26–27</small><h2>转会卡册</h2></div>${button('group:0','一线队')}</div>
 <p>本机夏天存档 · ${total} 张加盟卡。未签约时展示姓名缩写，签约后印上号码，记录首秀与高光。</p>
 <div class="sign-search"><input id="sign-search" type="search" aria-label="搜索转会卡" placeholder="搜中英文姓名、俱乐部、位置" autocomplete="off">${chip('bookfilter:all','全部 '+MARKET_DATA.length,signingFilter.scope==='all')}${chip('bookfilter:signed','已签 '+total,signingFilter.scope==='signed')}</div><div id="sign-grid"></div></section>`;
}
function showSigningPage(){
 const f=signingFilter,box=$('#sign-search');
 box.value=f.query;
 box.oninput=()=>{f.query=box.value;f.page=0;showSigningPage()};
 const q=f.query.trim().toLowerCase(),own=signedIds(signingRun);
 const list=(f.scope==='signed'?own:MARKET_DATA.map(d=>d.id)).filter(n=>!q||[SQUAD[n][0],SCOUT[n]?.en||legacyNames[n-50],RECRUITS[n][2],SQUAD[n][1]].some(s=>s.toLowerCase().includes(q)));
 list.sort((a,b)=>Number(own.includes(b))-Number(own.includes(a))||overall(b)-overall(a)||a-b);
 const max=Math.max(1,Math.ceil(list.length/12));f.page=bound(f.page,0,max-1);
 const nav=`<div class="sign-nav"><button data-act="bookpage:-1" ${f.page?'':'disabled'}>‹ 上页</button><span>${f.page+1} / ${max}　·　${list.length} 人</span><button data-act="bookpage:1" ${f.page+1<max?'':'disabled'}>下页 ›</button></div>`;
 $('#sign-grid').innerHTML=nav+(list.length?`<div class="cardgrid">${list.slice(f.page*12,f.page*12+12).map(n=>signingTile(signingRun,n,false,'bookcard:'+n)).join('')}</div>`:'<p>暂无匹配卡片。可以切换到全部或更改搜索条件。</p>')+(max>1?nav:'');
 hydrateSigningPhotos($('#sign-grid'));
}
function signingDetail(n){
 const x=signingData(signingRun,n);
 modal(`${SQUAD[n][0]} · ${x.pos}`,signingTile(signingRun,n,true)+signingPhotoControls(n)+signingNotes(signingRun,n)+`<p class="fine">球衣为游戏纪念设计。${x.d?external(x.d.sourceValue,'球员资料 · FotMob'):'旧存档虚构球员'}</p>`+button('close','回到转会卡册','full'));
}
function signDesk(){
 const ids=signedIds(g);
 if(!ids.length)return '';
 return `<details class="sign-desk"><summary>新援卡册 · ${ids.length} 人　查看球员与加盟记录</summary><div class="cardgrid">${ids.map(n=>signingTile(g,n)).join('')}</div></details>`;
}
function unveilSigning(n){
 const x=signingData(g,n);
 modal(`${x.t.loan?'租借加盟':'签约完成'} · ${SQUAD[n][0]}`,`<p class="negotiation">${g.career.message}</p>${signingTile(g,n,true)}${signingNotes(g,n)}${signingPhotoControls(n)}
 <div class="row">${button('office:0','继续引援','red')}${button('office:1','查看合同')}</div><div class="row">${button('finance','预算与报名')}${button('profile:'+n,'球员详情')}</div>`);
}
// Optional user photos stay in IndexedDB, outside the shared save code.
let signingStore;
const signingPhotos=new Map();
function photoStorage(n,file){
 if(!signingStore)signingStore=new Promise((resolve,reject)=>{
  const open=indexedDB.open('united-signing-photos',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('portraits');
  open.onsuccess=()=>resolve(open.result);
  open.onerror=()=>reject(open.error);
 });
 return signingStore.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction('portraits',file===undefined?'readonly':'readwrite'),store=tx.objectStore('portraits');
  const request=file===undefined?store.get(n):file===null?store.delete(n):store.put(file,n);
  tx.oncomplete=()=>resolve(request.result);
  tx.onabort=()=>reject(tx.error);
 }));
}
function signingPhotoControls(n){
 return `<div class="sign-custom"><label>本机换照<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="选择曼联球衣照片" data-sign-photo="${n}"></label><button data-act="resetkit:${n}" hidden>恢复球衣卡</button><small role="status">可选用你有权使用的曼联球衣照片，限 8 MB。仅存本机浏览器，进度码不含图片。</small></div>`;
}
function paintSigningPhoto(n){
 const url=signingPhotos.get(n);
 document.querySelectorAll(`.signed-face[data-player="${n}"]`).forEach(svg=>{
  const img=svg.querySelector('.sign-photo');
  if(url)img.setAttribute('href',url);else img.removeAttribute('href');
  svg.classList.toggle('has-photo',!!url);
 });
 document.querySelectorAll(`[data-act="resetkit:${n}"]`).forEach(b=>b.hidden=!url);
}
function hydrateSigningPhotos(root){
 for(const svg of root.querySelectorAll('.signed-face')){
  const n=+svg.dataset.player;
  if(signingPhotos.has(n)){paintSigningPhoto(n);continue}
  signingPhotos.set(n,null);
  photoStorage(n).then(file=>{
   if(file&&!signingPhotos.get(n)){signingPhotos.set(n,URL.createObjectURL(file));paintSigningPhoto(n)}
  }).catch(()=>{});
 }
}
async function changeSigningPhoto(n,file){
 if(!RECRUITS[n])return;
 const status=document.querySelector('.sign-custom small');
 const report=msg=>{if(status)status.textContent=msg};
 if(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8388608)return report('请选 8 MB 以内的 JPG、PNG 或 WebP 照片。');
  const src=URL.createObjectURL(file);
  try{const img=new Image();img.src=src;await img.decode()}catch{return report('无法读取照片，原卡面已保留。')}
  finally{URL.revokeObjectURL(src)}
 }
 try{
  await photoStorage(n,file);
  const old=signingPhotos.get(n);
  signingPhotos.set(n,file?URL.createObjectURL(file):null);
  paintSigningPhoto(n);
  if(old)URL.revokeObjectURL(old);
  report(file?'已保存到本机。点恢复球衣卡可移除这张照片。':'已移除本机照片，恢复球衣卡。');
 }catch{report('本机暂时无法保存照片，请检查浏览器存储权限或空间。')}
}
document.addEventListener('change',e=>{
 const input=e.target;
 if(input.dataset?.signPhoto&&input.files?.length){
  changeSigningPhoto(+input.dataset.signPhoto,input.files[0]);input.value='';
 }
});
