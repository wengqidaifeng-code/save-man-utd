// 球场是局部站位示意图。预览用箭头标明意图，虚线圈出可能的空当。
const LANES={
  far:[160,86,271,253,'后点'],wide:[442,113,402,255,'边路'],
  edge:[270,205,176,103,'弧顶'],box:[278,104,206,254,'门前'],
  guard:[349,265,236,91,'留守'],press:[357,111,360,249,'压迫']
};
const forms=[
  [[184,96],[278,72],[326,64],[344,103],[379,76],[213,164],[388,191],[142,265]],
  [[135,84],[179,73],[249,112],[309,82],[340,128],[227,173],[395,227],[126,253]],
  [[198,115],[311,83],[457,56],[428,105],[248,134],[360,153],[174,229],[405,274]]
];
function pitch(g,opt) {
  const m=g.current,first=!m.actions.length;
  const kick=(g.mode==='corner'&&first)||(g.mode==='rescue'&&m.id==='P15'&&!first);
  const def=kick?g.def:(g.done.length+Number(!first))%3;
  const zone=opt?.zone;
  const [x,y,hx,hy,tag]=LANES[zone]||[];
  const [bx,by]=kick?[516,30]:m.id==='P10'&&first?[437,196]:[303,232];
  const start=g.role==='rookie'&&kick?[303,232]:[bx,by];
  const seats=[[158,106,5],[230,119,9],[344,75,11],[424,135,16],[279,184,37],[182,259,6],[369,245,4],
               [kick?504:277,kick?51:231,8]];
  if(m.xi){
    const xi=g.staff?activeXI(m):onPitch(m,SEASON[m.id].span?.[m.actions.length]??(first?60:82));
    seats.forEach((v,i)=>v[2]=xi[[2,8,9,10,6,3,5,7][i]]);
  }
  const arc=kick&&zone==='far'?`Q 326 -12 ${x} ${y}`:`Q ${(start[0]+x)/2+16} ${(start[1]+y)/2-18} ${x} ${y}`;
  function marker(a,b,no,side){
    return `<g transform="translate(${a} ${b})"><circle cy="3" r="13" fill="#061c1c" opacity=".5"/><circle r="${side?10:13}" stroke="${side?'#d0e4f9':'#fff5e9'}" stroke-width="2" fill="${side?'#30486e':'#db2230'}"/>${side?'<path d="M-4 0H4" stroke="#dceaf8" stroke-width="2.5"/>':`<text y="4.6" text-anchor="middle" fill="white" font-family="Arial" font-size="13" font-weight="900">${shirt(g,no)}</text>`}</g>`;
  }
  const trail=opt?`<ellipse cx="${hx}" cy="${hy}" rx="44" ry="25" fill="#fc9c75" fill-opacity=".18" stroke="#ffaf85" stroke-width="2.5" stroke-dasharray="5 4"/>
      <circle cx="${x}" cy="${y}" r="26" fill="#ffc854" opacity=".22" stroke="#ffdc84" stroke-width="3"/>
      <path d="M${start.join(' ')}${arc}" stroke="#ffdc80" stroke-width="4" stroke-dasharray="8 5" marker-end="url(#arr)" fill="none"/>
      <g transform="translate(${x-27},${y-44})"><rect width="54" height="24" rx="4" fill="#ffda7a"/><text x="27" y="17" text-anchor="middle" font-size="15" font-weight="900" fill="#23221f">${tag}</text></g>`:'';
  return `<svg class="pitch" viewBox="0 0 540 309" role="img" aria-label="战术板，红色为曼联，向上进攻。${opt?`箭头指向${tag}，橙色虚线圈出可能的空当。`:''}">
    <defs>
      <pattern id="turf" width="108" height="40" patternUnits="userSpaceOnUse"><rect width="108" height="40" fill="#16453d"/><rect width="54" height="40" fill="#1c5044"/></pattern>
      <pattern id="net" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5V0H5" fill="none" stroke="white" opacity=".7"/></pattern>
      <radialGradient id="light" r=".68"><stop stop-color="#92d591" stop-opacity=".22"/><stop offset="1" stop-color="#061918" stop-opacity=".44"/></radialGradient>
      <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10L2.5 5Z" fill="#ffdc80"/></marker>
    </defs>
    <rect width="540" height="309" fill="url(#turf)"/><rect width="540" height="309" fill="url(#light)"/>
    <g fill="none" stroke="#cfebd6" stroke-opacity=".65" stroke-width="2">
      <path d="M24 310V30H516V310M106 30V163H434V30M194 30V80H346V30M209 163Q270 240 331 163M24 43A13 13 0 0 0 37 30M503 30Q503 43 516 43"/>
      <circle cx="270" cy="118" r="2.5" fill="#fff"/><path d="M238 30L234 8H306L302 30Z" fill="url(#net)" stroke="white" stroke-width="3"/>
      <path d="M516 30V5" stroke="#f2efd9"/><path d="M515 5L493 11L515 16" stroke="none" fill="#ff3e40"/>
    </g>
    <g font-family="Arial" font-size="14" fill="#d1ebdf" opacity=".85" text-anchor="middle"><path d="M60 172V137L54 144M60 137L66 144" stroke="currentColor" stroke-width="2" fill="none"/><text x="60" y="192">进攻</text></g>
    <circle cx="270" cy="49" r="11" stroke="#fff" fill="#d6a040" stroke-width="2"/>
    ${forms[def].map(([a,b])=>marker(a,b,0,1)).join('')}
    ${seats.map(([a,b,num])=>num?marker(a,b,num,0):'').join('')}
    ${trail}
    <g transform="translate(${bx} ${by})"><circle r="8" fill="#fff" stroke="#162123" stroke-width="1.5"/><path d="M0 -4L4 -1L3 3H-3L-4 -1Z" fill="#1e2929"/></g>
  </svg>`;
}
