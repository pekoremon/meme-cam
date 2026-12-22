// Small cartoon of every move, taken from the project's meme collection page.
// a=[L elbow x,y, L hand x,y, R elbow x,y, R hand x,y]; h=hand kinds; d=finger angles; f=face; o=head offset x,y,tilt
const REST=[52,152,60,196,148,152,140,196];
const FIGURES={
  '67': {ms:380,p:[{a:[46,150,34,108,154,152,166,160],h:'__',f:'grin'},{a:[46,152,34,160,154,150,166,108],h:'__',f:'grin'}]},
  'cinema': {ms:900,p:[{a:[38,142,34,88,162,142,166,88],h:'**',f:'flat'},{a:[38,140,32,80,162,140,168,80],h:'**',f:'flat',b:[4,4]}]},
  'shh': {ms:800,p:[{a:[52,152,60,196,156,150,102,94],h:'.p',d:[0,-90],f:'flat'},{a:[52,152,60,196,164,140,144,86],h:'.p',d:[0,190],f:'flat',o:[-3,-3,-6]}]},
  'monkey': {ms:1100,p:[{a:[52,152,60,196,152,152,116,92],h:'.p',d:[0,-125],f:'o',e:[-5,-5],o:[0,0,-4]},{a:[52,152,60,196,152,152,116,90],h:'.p',d:[0,-125],f:'o',e:[-5,-6],o:[-2,-2,-9]}]},
  'nerd': {ms:600,x:'glasses',p:[{a:[52,152,60,196,164,142,160,92],h:'.p',d:[0,-90],f:'teeth',b:[4,4]},{a:[52,152,60,196,164,140,160,82],h:'.p',d:[0,-90],f:'teeth',b:[6,6]}]},
  'rollsafe': {ms:420,p:[{a:[52,152,60,196,174,112,150,58],h:'.p',d:[0,200],f:'smirk'},{a:[52,152,60,196,174,112,155,56],h:'.p',d:[0,200],f:'smirk',b:[0,5]}]},
  'dab': {ms:700,p:[{a:[40,88,12,56,96,94,50,68],h:'oo',f:'flat',o:[-4,12,-22]},{a:REST,h:'..',f:'smile'}]},
  'tpose': {ms:1200,p:[{a:[38,108,10,108,162,108,190,108],h:'oo',f:'flat'},{a:[38,107,10,105,162,107,190,105],h:'oo',f:'flat'}]},
  'leo': {ms:900,x:'cup',p:[{a:[48,152,62,140,160,130,166,100],h:'op',d:[0,-40],f:'flat'},{a:[48,152,62,140,166,116,176,88],h:'op',d:[0,-30],f:'o',b:[5,5],e:[4,0]}]},
  'drake': {ms:1100,p:[{a:[52,152,60,196,168,128,152,74],h:'.*',f:'frown',o:[-8,2,-14]},{a:[52,152,60,196,164,132,172,92],h:'.p',d:[0,-60],f:'smile',o:[2,-4,8]}]},
  'khaby': {ms:800,p:[{a:[50,150,82,150,150,150,118,150],h:'__',f:'flat'},{a:[44,150,34,152,156,150,166,152],h:'__',f:'flat',b:[4,4],o:[0,0,6]}]},
  'clap': {ms:300,x:'cat',p:[{a:[50,154,72,140,150,154,128,140],h:'oo',f:'flat'},{a:[54,156,93,140,146,156,107,140],h:'oo',f:'flat'}]},
  'hips': {ms:1100,p:[{a:[28,148,66,184,172,148,134,184],h:'oo',f:'frown',b:[-3,-3]},{a:[28,146,66,184,172,146,134,184],h:'oo',f:'frown',b:[-4,-4],o:[-2,2,-6]}]},
  'floss': {ms:300,full:1,p:[{a:[34,146,16,184,92,150,56,186],h:'oo',f:'flat',s:12,l:[78,240,76,300,122,240,124,300]},{a:[108,150,144,186,166,146,184,184],h:'oo',f:'flat',s:-12,l:[78,240,76,300,122,240,124,300]}]},
  'griddy': {ms:340,full:1,p:[{a:[44,150,34,186,130,152,112,188],h:'oo',f:'grin',l:[70,238,54,292,122,242,124,300]},{a:[70,152,88,188,156,150,166,186],h:'oo',f:'grin',l:[78,242,76,300,130,238,146,292]},{a:[44,150,34,186,130,152,112,188],h:'oo',f:'grin',l:[70,238,54,292,122,242,124,300]},{a:[44,106,84,56,156,106,116,56],h:'gg',f:'grin',l:[78,242,76,300,130,238,146,292]}]},
  'gangnam': {ms:240,full:1,x:'shades',p:[{a:[56,146,108,150,144,146,92,150],h:'oo',f:'flat',l:[60,240,74,300,140,240,126,300]},{a:[56,150,108,162,144,150,92,162],h:'oo',f:'flat',y:9,l:[54,244,74,300,146,244,126,300]}]},
  'siu': {ms:560,full:1,p:[{a:[44,80,38,40,156,80,162,40],h:'oo',f:'flat',y:-22,l:[80,232,70,272,120,232,130,272]},{a:[38,142,16,178,162,142,184,178],h:'oo',f:'O',l:[62,244,40,300,138,244,160,300]},{a:[38,142,16,178,162,142,184,178],h:'oo',f:'O',l:[62,244,40,300,138,244,160,300]}]},
  'chill': {ms:1400,p:[{a:[46,152,66,190,154,152,134,190],h:'..',f:'smirk',o:[0,0,4]},{a:[46,152,66,190,154,152,134,190],h:'..',f:'smirk',o:[1,1,7]}]}
};
const MO={flat:'M90 74H110',smile:'M88 71Q100 82 112 71',frown:'M89 78Q100 69 111 78',grin:'M87 69H113Q110 84 100 84Q90 84 87 69Z',teeth:'M90 72H110V80H90ZM100 72V80',smirk:'M90 76Q104 78 112 69',o:'M96 75A4 4 0 1 0 104 75A4 4 0 1 0 96 75Z',O:'M91 76A9 10 0 1 0 109 76A9 10 0 1 0 91 76Z'};
const SK='#ffd23f',SH='#7a2f8f',DK='#2a1233',lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const ln=(p,c,w)=>`<path d="M${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ray=(x,y,a,r)=>{a*=Math.PI/180;return[(x+Math.cos(a)*r).toFixed(1),(y+Math.sin(a)*r).toFixed(1)]};
function hand(k,x,y,d){
 if(k=='.')return'';
 const f=(a,r,w=6)=>ln(`${x} ${y}L${ray(x,y,a,r)}`,DK,w+3)+ln(`${x} ${y}L${ray(x,y,a,r)}`,SK,w);
 const c=(r=9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${SK}" stroke="${DK}" stroke-width="2"/>`;
 if(k=='o')return c();
 if(k=='p')return f(d,23)+c(8.5);
 if(k=='*')return[-150,-112,-90,-68,-40].map(a=>f(a,19,4.5)).join('')+c(9.5);
 if(k=='_')return`<rect x="${x-17}" y="${y-5}" width="34" height="10" rx="5" fill="${SK}" stroke="${DK}" stroke-width="2"/>`;
 if(k=='c')return[-24,-8,8,24].map(a=>{const t=ray(x,y,d,21),s=ray(x,y,d+a*4,8);return ln(s+'L'+t,DK,7)+ln(s+'L'+t,SK,4.5)}).join('')+c(8);
 if(k=='g')return`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${DK}" stroke-width="9"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${SK}" stroke-width="5.5"/>`;
 if(k=='w')return[-27,-5,5,27].map(q=>{const p=`${x+q*.4} ${y}L${x+q} ${y-46}`;return ln(p,DK,9)+ln(p,SK,6)}).join('')+c(13);
}
function figure(id,t){
 const r=FIGURES[id];
 const n=r.p.length,i=Math.floor(t)%n,A=r.p[i],B=r.p[(i+1)%n],u=t%1,e=u<.45?0:(q=>q*q*(3-2*q))((u-.45)/.55),N=e<.5?A:B,x=r.x||'';
 const a=mix(A.a,B.a,e),z=[0,0,0],o=mix(A.o||z,B.o||z,e),ey=mix(A.e||[0,0],B.e||[0,0],e),b=mix(A.b||[0,0],B.b||[0,0],e),s=lerp(A.s||0,B.s||0,e),y=lerp(A.y||0,B.y||0,e),d=N.d||[0,0];
 const cat=x.includes('cat'),skin=cat?'#3a2a44':SK,ink=cat?'#ffd23f':DK;
 let g='';
 if(r.full){const l=mix(A.l,B.l,e);for(const q of[[88,l[0],l[1],l[2],l[3]],[112,l[4],l[5],l[6],l[7]]]){const p=`${q[0]+s} ${192+y}L${q[1]} ${q[2]+(y<0?y:0)}L${q[3]} ${q[4]+(y<0?y:0)}`;g+=ln(p,DK,21)+ln(p,'#3f6fd8',17)}}
 g+=`<path d="M66 100Q100 90 134 100L${r.full?`${126+s} 200H${74+s}`:'138 215H62'}Z" fill="${SH}" stroke="${DK}" stroke-width="2.5" stroke-linejoin="round" transform="translate(0 ${y})"/>`;
 g+=`<g transform="translate(${o[0]} ${o[1]+y}) rotate(${o[2]} 100 90)">`+(cat?`<path d="M74 44L72 14L94 30ZM126 44L128 14L106 30Z" fill="${skin}" stroke="${DK}" stroke-width="2.5"/>`:'')+`<circle cx="100" cy="58" r="32" fill="${skin}" stroke="${DK}" stroke-width="2.5"/>`;
 g+=[89,111].map((c,j)=>(N.k?ln(`${c-6} 55H${c+6}`,ink,3):`<ellipse cx="${c}" cy="54" rx="7.5" ry="8" fill="#fff"/><circle cx="${c+ey[0]*.7}" cy="${54+ey[1]*.7}" r="4" fill="${DK}"/>`)+ln(`${c-7} ${41-b[j]+(b[j]<0?(j?3:-1):0)}L${c+7} ${41-b[j]+(b[j]<0?(j?-1:3):0)}`,ink,3.5)).join('');
 const fl=/^(grin|O|o)$/.test(N.f);g+=`<path d="${MO[N.f]}" fill="${N.f=='teeth'?'#fff':fl?'#8c1c3a':'none'}" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(x.includes('glasses'))g+=`<g fill="none" stroke="${DK}" stroke-width="3"><rect x="77" y="44" width="21" height="20" rx="4"/><rect x="102" y="44" width="21" height="20" rx="4"/><path d="M98 53h4"/></g>`;
 if(x.includes('shades'))g+=`<path d="M74 47H126V52Q124 66 113 66Q104 66 101 54H99Q96 66 87 66Q76 66 74 52Z" fill="${DK}"/>`;
 g+='</g>';
 if(x.includes('toy'))g+=`<g fill="#c4703a" stroke="${DK}" stroke-width="2.5"><ellipse cx="100" cy="162" rx="25" ry="30"/><circle cx="100" cy="124" r="19"/></g><circle cx="94" cy="121" r="2.5" fill="${DK}"/><circle cx="106" cy="121" r="2.5" fill="${DK}"/>`;
 if(x.includes('oar'))g+=ln(`20 ${a[3]+2}H180`,DK,10)+ln(`20 ${a[3]+2}H180`,'#d99a5b',6);
 if(x.includes('cup'))g+=`<rect x="${a[2]-9}" y="${a[3]-26}" width="18" height="30" rx="3" fill="#f3b13c" stroke="${DK}" stroke-width="2"/><rect x="${a[2]-9}" y="${a[3]-29}" width="18" height="8" rx="4" fill="#fff" stroke="${DK}" stroke-width="2"/>`;
 [[68,a[0],a[1],a[2],a[3]],[132,a[4],a[5],a[6],a[7]]].forEach((q,j)=>{const p=`${q[0]} ${110+y}L${q[1]} ${q[2]+y}`,p2=`${q[1]} ${q[2]+y}L${q[3]} ${q[4]+y}`;g+=ln(p+'L'+p2.split('L')[1],DK,20)+ln(p2,skin,12)+ln(p,SH,16);const h=hand(N.h[j],q[3],q[4]+y,d[j]);g+=cat?h.replaceAll(SK,skin):h});
 if(x.includes('salt'))for(let k=0;k<9;k++){const v=(t*.5+k/9)%1;g+=`<circle cx="${a[6]-3+Math.sin(k*5)*9}" cy="${a[7]+20+v*95}" r="2.4" fill="#fff" stroke="${DK}"/>`}
 return g;
}
// viewBox that frames each figure
const figureBox=id=>FIGURES[id].full?'-90 0 380 318':'-30 4 260 196';
