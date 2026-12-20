// node build.cjs → self-hosted release. Copy index.html and game/assets/faces together.
const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
const read=x=>fs.readFileSync(x,'utf8');
const cover=fs.readFileSync('assets/cover.webp');
const offline=process.argv.includes('--offline');
const portraits=JSON.parse(read('assets/portraits.json'));
function portraitScript(offline=false){
 const db={};
 for(const [id,p] of Object.entries(portraits)){
  const file='assets/faces/'+id+'.webp';
  const src=offline?'data:image/webp;base64,'+fs.readFileSync(file).toString('base64'):'./game/'+file;
  db[id]={...p,src};
 }
 return 'const MARKET_PHOTOS='+JSON.stringify(db).replaceAll('<','\\u003c')+';\n';
}
const script=read('assets/photos.js')+read('assets/qrcode.js')+'\n'+['season','cards','campaign','squad','debrief','staff','fixtures','league','office','career','draws','tournaments','database','deals','chronicle','room','pressure','dugout','player-path','pro','pro-stories','media','season-effects','engine','board','ui','foil','signing-cards','club-ui','staff-ui','career-ui','season-ui','chronicle-ui','room-ui','pressure-ui','player-path-ui','pro-ui','transfer','control'].map(name=>read(`src/${name}.js`)).join('\n');
new Function(script);
const html=read('src/shell.html')
  .replace('/*STYLES*/',()=>read('src/game.css')+read('src/club.css')+read('src/staff.css')+read('src/career.css')+read('src/season.css')+read('src/chronicle.css')+read('src/room.css')+read('src/pressure.css')+read('src/player-path.css')+read('src/pro.css')+read('src/signing-cards.css').replace('OUTFIELD_KIT_FILE','data:image/webp;base64,'+fs.readFileSync('assets/outfield.webp').toString('base64')).replace('GOALKEEPER_KIT_FILE','data:image/webp;base64,'+fs.readFileSync('assets/goalkeeper.webp').toString('base64')))
  .replace('<!--TITLE-->',()=>read('assets/title.svg'))
  .replace('/*GAME*/',()=>portraitScript(offline)+script);
const dest=path.resolve(offline?'../offline.html':'../index.html');
fs.writeFileSync(dest,html.replace('COVER_FILE','data:image/webp;base64,'+cover.toString('base64')));
console.log('Built',dest);
