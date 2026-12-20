// 照片以 300 × 340 的取景框等比填充。手绘轮廓只用于页面排版，保留原照。
const CUT={
 223:[-339,-175,2.19,'M173 182 L177 176 L179 157 L184 146 L194 138 L208 127 L230 122 L233 113 L230 108 L232 101 Q229 94 244 91 Q258 91 256 106 L254 112 L250 119 L267 129 L276 145 L278 154 L286 166 L288 186 L285 198 L277 197 L275 192 L279 181 L277 171 L263 155 L247 178 L238 210 L220 224 L191 199 L205 178 L209 150 L199 148 L191 164 L184 188 Z'],
 226:[-84,24,1.37,'M166 285 L174 200 L163 156 L148 117 L165 94 L185 81 L192 80 L191 72 L182 64 L178 49 L179 44 Q164 12 196 5 Q228 -3 231 22 L231 42 L235 51 L232 61 L237 68 L261 80 Q276 82 288 113 L300 132 L300 272 L240 310Z'],
 269:[-40,-16,1.52,'M85 319 L91 274 L96 207 L81 175 L97 149 L109 123 L132 102 L130 90 L124 86 L118 62 L124 41 Q144 21 170 37 L181 52 L180 62 L191 78 L185 82 L188 91 L181 105 L169 107 L164 123 L174 153 L174 196 L180 211 L201 229 L242 246 L278 256 L274 277 L254 277 L210 263 L167 244 L170 313 Z'],
 202:[35,25,1,'M37 340 L58 290 L43 276 L54 221 Q57 160 83 153 L128 139 L130 129 L120 117 L115 94 L118 70 Q111 17 152 7 Q202 -4 211 34 L208 78 L213 84 L206 99 L197 104 L190 129 L199 139 L247 184 L273 214 L279 329 L269 335 L268 340Z'],
 7:[-28,-25,1.45,'M22 145 L38 141 L39 124 L53 114 L74 109 L94 92 L126 79 L132 72 L130 65 L133 56 Q130 42 144 39 Q165 32 168 49 L167 66 L163 74 L180 80 L195 88 L215 88 L225 90 L238 84 L238 98 L206 111 L186 117 L174 156 L164 182 L177 188 L193 213 L188 229 L120 247 L111 211 L78 237 L66 207 L83 167 L98 154 L98 145 L106 118 L90 129 L69 134 L61 152 L47 158 L48 167 L33 160 L26 155Z']
};

const ENAMES={1:'S. Lammens',2:'Diogo Dalot',3:'N. Mazraoui',4:'M. de Ligt',5:'Harry Maguire',6:'L. Martínez',7:'Mason Mount',8:'Bruno Fernandes',9:'Marcus Rashford',10:'Matheus Cunha',11:'J. Zirkzee',12:'Karl Darlow',13:'Patrick Dorgu',15:'Leny Yoro',16:'Amad',17:'Andrey Santos',18:'Youri Tielemans',19:'Bryan Mbeumo',20:'Carlos Baleba',22:'Tom Heaton',23:'Luke Shaw',25:'M. Ugarte',26:'Ayden Heaven',30:'B. Šeško',31:'Shea Lacey',37:'Kobbie Mainoo',38:'Jack Fletcher',39:'Tyler Fletcher',41:'Harry Amass',45:'Dermot Mee'};
const CARD_POS={CAM:'AMF',CM:'CMF',CDM:'DMF',LW:'LWF',RW:'RWF',ST:'CF'};
const TIER=['E','D','C','B','A'];
function foilCard(n,slot,large,studio=false){
 const [,pos]=SQUAD[n],p=cardClub().squad[n],hot=!studio&&!!HIGHLIGHTS[n],portrait=PHOTOS[n].img;
 const action=hot&&[7,9,16].includes(n),classic=hot&&[5,8].includes(n),keeper=pos==='GK';
 const [a,b,c]=classic?['#21ffdf','#005849','#ffd177']:hot&&n===7?['#bf87ff','#5013f2','#3ffbff']:hot&&n===9?['#8dff31','#0e881f','#ebff9a']:hot?['#4cbaff','#6314bd','#fa96ff']:keeper?['#4af4fb','#0e5283','#ddffff']:['#ff3649','#9c0717','#ffcd73'];
 const u='fc'+n+(large?'big':'grid'),ref=id=>`url(#${u+id})`;
 const id=SPECIAL[n]||n;
 const [x,y,scale,d]=CUT[id]||[0,0,1,''];
 const pose=action||classic?`<g transform="${n===8?'translate(7 132) scale(.59)':n===5?'translate(6 141) scale(.59)':''}"><g transform="translate(${x} ${y}) scale(${scale})" clip-path="${ref('cut')}"><image href="${n===7?MOUNT:PHOTOS[id].img}" width="${n===7?250:300}" height="${n===7?379:340}" preserveAspectRatio="xMidYMin slice"/></g></g>`:'';
 const injured=screen!=='album'&&g?.career?!!p.med:n===30;
 const lvl=injured?0:bound(Math.round(2.5+readiness(p)/9),0,4);
 const name=ENAMES[n],position=slot<0?pos:POS[slot],stars=HIGHLIGHTS[n]||overall(n)>=83?5:overall(n)>=74?4:3;
 const star=`M0 -10L2.6 -3.4L10 -3.2L4 1.4L6.2 9L0 4.7L-6.2 9L-4 1.4L-10 -3.2L-2.6 -3.4Z`;
 const glint=`M0 -34L2 -4L17 -15L5 -1L37 0L4 2L13 13L2 5L0 36L-2 4L-14 15L-4 2L-33 0L-3 -2L-11 -12L-2 -4Z`;
 return `<svg class="foil" viewBox="0 0 300 426" xmlns="http://www.w3.org/2000/svg" text-anchor="middle" aria-hidden="true">
 <defs>
 <clipPath id="${u}cut"><path d="${d}"/></clipPath>
 <linearGradient id="${u}edge" x2=".8" y2="1"><stop stop-color="${c}"/><stop offset=".14" stop-color="${a}"/><stop offset=".32" stop-color="#fff"/><stop offset=".42" stop-color="${b}"/><stop offset=".72" stop-color="${a}"/><stop offset=".85" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient>
 <linearGradient id="${u}back" x2=".65" y2=".8"><stop stop-color="#08080f"/><stop offset=".45" stop-color="${b}"/><stop offset=".8" stop-color="#12111e"/><stop offset="1" stop-color="${b}"/></linearGradient>
 <linearGradient id="${u}shade" x1="0" x2="0" y2="1"><stop stop-color="#060514" stop-opacity="0"/><stop offset=".71" stop-color="#060514" stop-opacity=".95"/><stop offset="1" stop-color="#09071b" stop-opacity=".68"/></linearGradient>
 <linearGradient id="${u}mask"><stop stop-color="black"/><stop offset=".28" stop-color="white"/><stop offset=".84" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
 <mask id="${u}img"><rect x="35" width="289" height="330" fill="${ref('mask')}"/></mask>
 <radialGradient id="${u}g"><stop stop-color="white"/><stop offset=".28" stop-color="${a}" stop-opacity=".53"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
 <pattern id="${u}dots" patternUnits="userSpaceOnUse" width="8" height="8"><circle cx="2" cy="2" r="1.3" fill="white" opacity=".23"/></pattern>
 </defs>
 <rect width="300" height="426" fill="${ref('back')}"/>
 <path d="M0 168L300 6V205L0 335Z" fill="${ref('dots')}"/>
 ${[0,1,2,3,4,5].map(i=>`<path d="M${205+i*22} 0L${-90+i*23} 426L${-75+i*20} 426Z" fill="${i%2?a:c}" opacity=".28"/>`).join('')}
 ${action?`<image href="${PHOTOS[110].img}" width="300" height="426" preserveAspectRatio="xMidYMid slice" opacity=".16"/>
 ${Array.from({length:8},(_,i)=>`<path d="M235 ${52*i+50}l25 -32l25 18v17l-25 -18l-25 33Z" fill="${a}" opacity=".78"/>`).join('')}
 <text transform="translate(45,390) rotate(-90)" text-anchor="start" font-weight="1000" font-size="37" fill="${a}" opacity=".62">FORM • 26</text>`:
 `<image href="${portrait}" x="${classic?61:37}" y="8" width="${classic?264:285}" height="363" mask="${ref('img')}" preserveAspectRatio="xMidYMin slice"/>
 <path d="M0 284L99 120L0 254Z M300 265L300 133L264 288Z" fill="${b}" opacity=".6"/>
 <path d="M0 243L89 154L0 269Z M300 225L275 262L300 193Z" fill="${a}" opacity=".85"/>
 <path d="M0 303L119 218L0 286Z M300 240L206 286L300 231Z" fill="${ref('edge')}"/>`}
 ${classic?`<path d="M0 246L300 208V426H0Z" fill="${ref('back')}" opacity=".4"/><ellipse cx="144" cy="262" rx="182" ry="77" fill="${ref('g')}" opacity=".74"/>`:''}
 ${pose}
 <rect y="239" width="300" height="187" fill="${ref('shade')}"/>
 <path d="M0 8L6 8V205L0 226Z M300 419H214L256 408H300Z M0 419H86L44 408H0Z" fill="${a}"/>
 <path d="M11 39V11H82 M222 11H289V34 M10 352V411H51 M290 352V411H249" stroke="${c}" fill="none" stroke-width="2"/>
 <g font-family="Arial,sans-serif" font-weight="1000" fill="white" stroke="#111426" stroke-width="4" paint-order="stroke">
  <text x="59" y="77" font-size="72" letter-spacing="-5">${screen!=='album'&&g?.hero?.pro&&g.hero.n===n?proOverall(g.hero):overall(n)}</text>
  <text x="59" y="117" font-size="35">${CARD_POS[position]||position}</text>
  <image href="${BADGE}" x="22" y="124" width="75" height="75"/>
  <rect x="29" y="204" width="56" height="60" fill="#060712" opacity=".89" rx="8" stroke-width="1"/>
  <text x="57" y="250" font-size="${injured?32:45}" fill="${['#ff4262','#ff972b','#ffe952','#75ff2b','#30f3ff'][lvl]}">${injured?'伤':TIER[lvl]}</text>
  <g transform="rotate(${action?-9:0},150,313)">
   <path d="M-8 285H308V336H-8Z" stroke="none" fill="#06060b" opacity="${action?.96:.53}"/>
   <path d="M-5 284H305 M-5 336H305" stroke="${ref('edge')}" stroke-width="2"/>
   <text x="150" y="321" font-size="${Math.min(36,450/name.length)}" font-style="italic" textLength="${Math.min(262,name.length*19)}" lengthAdjust="spacingAndGlyphs">${name}</text>
  </g>
  <path d="M44 424L72 395L84 366H216L228 395L256 424" fill="#080913" stroke="${ref('edge')}" stroke-width="3"/>
  <text x="150" y="390" font-size="18" letter-spacing="1.4" fill="${classic?c:a}">${classic?'CLASSIC':hot?'MOMENT':'UNITED'}</text>
  ${Array.from({length:stars},(_,i)=>`<path d="${star}" transform="translate(${150+(i-(stars-1)/2)*23} 407)" fill="#ffe066" stroke-width="1"/>`).join('')}
 </g>
 <rect x="3" y="3" width="294" height="420" stroke="${ref('edge')}" stroke-width="6" fill="none"/>
 <g class="spark"><circle cx="255" cy="9" r="39" fill="${ref('g')}"/><path d="${glint}" transform="translate(255 9)" fill="white"/></g>
 <g class="spark lower"><circle cx="28" cy="339" r="34" fill="${ref('g')}"/><path d="${glint}" transform="translate(28 339) scale(.72)" fill="white"/></g>
 </svg>`;
}
