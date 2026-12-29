const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
/* 색종이: [이름, 바탕색, 무늬 SVG] */
const dots='<circle cx="6" cy="6" r="3.5" fill="#fff"/><circle cx="18" cy="18" r="3.5" fill="#fff"/>';
const PAPERS=[['다홍','#d9413f'],['귤색','#ee8a2f'],['개나리','#f2c422'],['연두','#86b83f'],['청록','#1f9a92'],['하늘','#4a9bd8'],['남색','#33458f'],['보라','#8a5bb5'],
['물방울','#d45079',dots],
['줄무늬','#2d7fb8','<path d="M-6 6L6-6M0 24L24 0M18 30L30 18" stroke="#fff" stroke-width="5"/>'],
['체크','#3f8f5f','<path d="M0 0H12V24H0z" fill="#fff" opacity=".3"/><path d="M0 0H24V12H0z" fill="#fff" opacity=".3"/>'],
['벚꽃','#f0a0b8','<g fill="#fff"><circle cx="12" cy="7" r="3.5"/><circle cx="17" cy="11" r="3.5"/><circle cx="15" cy="17" r="3.5"/><circle cx="9" cy="17" r="3.5"/><circle cx="7" cy="11" r="3.5"/></g><circle cx="12" cy="12" r="2.5" fill="#d45079"/>'],
['별밤','#27305f','<path d="M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe27a"/>'],
['물결','#27798c','<path d="M0 8q6-8 12 0t12 0M0 20q6-8 12 0t12 0" fill="none" stroke="#d7f3f0" stroke-width="2.5"/>']];
const SHADE='<linearGradient id="shade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1c2b4a" stop-opacity=".22"/></linearGradient><filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>';
$('defs').innerHTML=SHADE+PAPERS.map((p,i)=>`<pattern id="p${i}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${p[1]}"/>${p[2]||''}</pattern>`).join('');
let paper=0;
const box=$('papers');
PAPERS.forEach((p,i)=>{
 const c=document.createElement('button');c.className='sheet';c.setAttribute('aria-label',p[0]+' 색종이');
 c.innerHTML=`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="url(#p${i})"/><rect width="100" height="100" fill="url(#shade)"/><path d="M100 72V100H72Z" fill="#1c2b4a" opacity=".2"/><path d="M100 72L72 100V72Z" fill="#fff"/></svg>`;
 c.onclick=()=>select(i);box.appendChild(c);
});
const left=c=>c.offsetLeft-(box.clientWidth-c.clientWidth)/2;
function mark(i){
 paper=i;$('paperName').textContent=PAPERS[i][0];$('count').textContent=`${i+1} / ${PAPERS.length}`;
 [...box.children].forEach((c,j)=>c.classList.toggle('on',i==j));
}
function select(i){i=(i+PAPERS.length)%PAPERS.length;mark(i);box.scrollTo({left:left(box.children[i]),behavior:'smooth'})}
let settle;
box.onscroll=()=>{clearTimeout(settle);settle=setTimeout(()=>{
 if(!box.clientWidth)return;
 const d=c=>Math.abs(left(c)-box.scrollLeft),all=[...box.children];
 mark(all.indexOf(all.reduce((a,b)=>d(b)<d(a)?b:a)));
},80)};
$('left').onclick=()=>select(paper-1);$('right').onclick=()=>select(paper+1);
box.onkeydown=e=>{if(e.key=='ArrowLeft'){e.preventDefault();select(paper-1)}if(e.key=='ArrowRight'){e.preventDefault();select(paper+1)}};
mark(0);

/* 접기 도면. 면 = [시작 점들, 끝 점들, 시작 면, 끝 면]  c=색 면, w=흰 면 */
const S=(a,f='c')=>[a,a,f,f], M=(a,b,f='c',g=f)=>[a,b,f,g];
const O=[0,0],N=[0,-170],E=[170,0],So=[0,170],W=[-170,0];
const a1=[-85,-85],a2=[85,-85],a3=[85,85],a4=[-85,85];
const T=[0,-120],R=[120,0],B=[0,120],L=[-120,0];
const P=[70.3,-49.7],p=[-70.3,-49.7],Mm=[0,-49.7],D=[0,20.6],Top=[0,-219.4];
const Q=[33.8,-49.7],q=[-33.8,-49.7],K=[0,-63.7];
const square=S([T,R,B,L]);
const kite=[square,S([T,P,Mm,p],'c'),S([B,Mm,P],'w'),S([B,Mm,p],'w')];
const wing=S([p,Top,P],'w'), wideLegs=S([p,P,B]);
const legsN=[S([q,Mm,B]),S([Mm,Q,B])];
/* 목·꼬리(안으로 뒤집어 접기) */
const neck0=[q,Mm,B], neck1=[[-45,-45],[-5,5],[-170,-170]];
const tail0=[Q,Mm,B], tail1=[[45,-45],[5,5],[175,-160]];
const n1=[-138.8,-138.8], n2=[-128.8,-126.2];
const neckBase=S([[-45,-45],[-5,5],n2,n1]), head0=[n1,n2,[-170,-170]], head1=[n1,n2,[-182,-98]];
const body=S([[-48,-45],[48,-45],[5,8],[-5,8]]);
const backUp=[p,Top,P], frontUp=[p,Top,P];
const backW=[[-42,-45],[-105,-195],[38,-45]], frontW=[[-46,-45],[92,-178],[46,-45]];

/* 단계: [제목, 설명, 면들, 접는 선, 점 시작, 점 끝, 옵션] 옵션 u=접었다 펴기, f=뒤집기 */
const STEPS=[
['대각선 접었다 펴기','색 면이 위로 오게 놓고, 위 꼭짓점을 아래 꼭짓점에 맞춰 접었다 펴요.',[S([W,E,So]),M([W,E,N],[W,E,So],'c','w')],[[W,E]],N,So,'u'],
['다른 대각선 접었다 펴기','오른쪽 꼭짓점을 왼쪽에 맞춰 접었다 펴요.',[S([N,So,W]),M([N,So,E],[N,So,W],'c','w')],[[N,So]],E,W,'u'],
['뒤집기','종이를 뒤집어 흰 면이 위로 오게 해요.',[M([N,E,So,W],[N,W,So,E],'c','w')],[],E,W,'f'],
['반으로 접었다 펴기','변과 변이 만나게 반으로 접었다 펴요.',[S([a1,a3,So,W],'w'),M([a1,N,E,a3],[a1,W,So,a3],'w','c')],[[a1,a3]],a2,a4,'u'],
['반대쪽도 반으로','다른 방향으로도 반으로 접었다 펴요.',[S([a4,a2,E,So],'w'),M([a4,W,N,a2],[a4,So,E,a2],'w','c')],[[a4,a2]],a1,a3,'u'],
['사각주머니 접기','접은 선을 따라 왼쪽·위·오른쪽 꼭짓점을 아래 꼭짓점으로 모아 눌러요.',[M([O,W,So],[T,L,B],'w','c'),M([O,E,So],[T,R,B],'w','c'),M([O,W,N],[T,L,B],'w','c'),M([O,N,E],[T,B,R],'w','c')],[[O,N],[O,W],[O,E]],N,B,''],
['아래 가장자리를 가운데로','막힌 끝이 위, 벌어진 끝이 아래예요. 앞 한 겹의 양쪽 아래 변을 가운데 선에 맞춰 접어요.',[square,M([B,R,P],[B,Mm,P],'c','w'),M([B,L,p],[B,Mm,p],'c','w')],[[B,P],[B,p]],R,Mm,''],
['윗삼각형 접었다 펴기','위 꼭짓점을 두 날개 끝을 잇는 선에서 아래로 접었다 펴요.',[square,...kite.slice(2),M([p,T,P],[p,D,P],'c','c')],[[p,P]],T,D,'u'],
['양옆 다시 펴기','7단계에서 접은 양옆을 펼쳐요. 접은 자국은 남아요.',[square,M([B,Mm,P],[B,R,P],'w','c'),M([B,Mm,p],[B,L,p],'w','c')],[[B,P],[B,p]],Mm,R,''],
['꽃잎 접기','앞 한 겹의 아래 꼭짓점을 위로 들어 올리고, 양옆은 자국을 따라 안쪽으로 모아 납작하게 눌러요.',[square,M([p,B,P],[p,Top,P],'c','w')],[[p,P],[B,P],[B,p]],B,Top,''],
['뒤집기','종이를 뒤집어요.',[M([p,Top,P,R,B,L],[P,Top,p,L,B,R])],[],R,L,'f'],
['뒷면도 꽃잎 접기','뒷면에도 7~10단계를 똑같이 해요. 자국을 낸 뒤 아래 꼭짓점을 올리면 새 기본형이 돼요.',[wing,square,M([p,B,P],[p,Top,P],'c','w')],[[p,P],[B,P],[B,p]],B,Top,''],
['다리 좁게 접기','갈라진 아래쪽에서, 앞 한 겹의 바깥 변을 가운데 선에 맞춰 접어요.',[wing,wideLegs,M([B,P,Q],[B,K,Q]),M([B,p,q],[B,K,q])],[[B,Q],[B,q]],P,K,''],
['뒤집기','종이를 뒤집어요.',[M([p,Top,P,B],[P,Top,p,B])],[],P,p,'f'],
['뒷면 다리도 좁게','뒤쪽 면도 똑같이 가운데로 접어요.',[wing,wideLegs,M([B,P,Q],[B,K,Q]),M([B,p,q],[B,K,q])],[[B,Q],[B,q]],P,K,''],
['목 접기','왼쪽 다리를 벌려 안으로 뒤집어 접으며 위로 올려요.',[S(backUp),legsN[1],M(neck0,neck1),S(frontUp,'w')],[[q,[0,0]]],B,neck1[2],''],
['꼬리 접기','오른쪽 다리도 안으로 뒤집어 접어 올려요.',[S(backUp),S(neck1),M(tail0,tail1),S(frontUp,'w')],[[Q,[0,0]]],B,tail1[2],''],
['머리 접기','목 끝을 안으로 뒤집어 접어 머리를 만들어요.',[S(backUp),S(tail1),neckBase,M(head0,head1),S(frontUp,'w')],[[n1,n2]],head0[2],head1[2],''],
['날개 펴기','두 날개를 앞뒤로 내려 펴요. 색 면이 다시 나타나요.',[M(backUp,backW,'w','c'),S(tail1),neckBase,S(head1),body,M(frontUp,frontW,'w','c')],[[p,P]],Top,frontW[1],'']
];

const el=(tag,at,par)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);par&&par.appendChild(e);return e};
const fill=f=>f=='c'?`url(#p${paper})`:'#fffdf6';
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
let step=0,hands=[],busy=false,done=false,grab=null,stickers=[],pick='⭐';
const SPLIT=[6,8,12,14,18]; /* 양쪽을 따로 접는 단계 */
const clamp=x=>Math.max(0,Math.min(1,x));
function setup(){
 const s=STEPS[step],mv=s[2].map((q,i)=>q[0]!==q[1]?i:-1).filter(i=>i>=0);
 hands=(SPLIT.includes(step)?mv.map(i=>({idx:[i],A:s[2][i][0][1],Z:s[2][i][1][1]})):[{idx:mv,A:s[4],Z:s[5]}])
  .map(x=>({...x,t:0,back:false,ok:false}));
}
const inside=(c,pts)=>pts.reduce((r,a,i)=>{const b=pts[(i+1)%pts.length];return (a[1]>c[1])!=(b[1]>c[1])&&c[0]<(b[0]-a[0])*(c[1]-a[1])/(b[1]-a[1])+a[0]?!r:r},false);
const txt=([ch,x,y])=>`<text x="${x}" y="${y}" font-size="28" text-anchor="middle" dominant-baseline="central">${ch}</text>`;
function draw(){
 const s=STEPS[step],bd=$('board');bd.textContent='';
 const model=el('g',{class:'model'},bd);
 s[2].forEach(([a,b,f,g],i)=>{
  const hd=hands.find(x=>x.idx.includes(i)),t=done?1:hd?hd.t:0;
  const points=a.map((v,j)=>mix(v,b[j],t)).join(' ');
  const lift=a!==b?Math.sin(Math.PI*t):0;
  if(lift>.02)el('polygon',{points,fill:'#1c2b4a',opacity:.35*lift,filter:'url(#blur)',transform:`translate(${14*lift} ${22*lift})`},model);
  el('polygon',{points,class:'face',fill:fill(t<.5?f:g),stroke:'#4a5a78','stroke-width':1.2,'stroke-linejoin':'round'},model);
  el('polygon',{points,fill:'url(#shade)'},model);
  if(lift>.02)el('polygon',{points,fill:t<.5?'#1c2b4a':'#fff',opacity:.3*lift},model);
 });
 if(done){stickers.forEach(k=>bd.insertAdjacentHTML('beforeend',txt(k)));return}
 for(const [a,b] of s[3])el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#e0245e','stroke-width':2.5,'stroke-dasharray':'8 6'},bd);
 for(const x of hands){
  if(x.ok)continue;
  const A=x.back?x.Z:x.A,Z=x.back?x.A:x.Z,mx=(A[0]+Z[0])/2+(Z[1]-A[1])*.25,my=(A[1]+Z[1])/2-(Z[0]-A[0])*.25;
  el('path',{d:`M${A}Q${mx} ${my} ${Z}`,fill:'none',stroke:'#e0245e','stroke-width':2,opacity:.7},bd);
  el('circle',{cx:Z[0],cy:Z[1],r:8,fill:'none',stroke:'#e0245e','stroke-width':3},bd);
  const c=mix(x.A,x.Z,x.t);
  el('circle',{cx:c[0],cy:c[1],r:13,fill:'#e0245e',stroke:'#fff','stroke-width':3},bd);
 }
}
function ui(){
 const s=STEPS[step];
 $('title').textContent=done?'종이학 꾸미기':`${step+1}/${STEPS.length} ${s[0]}`;
 $('desc').textContent=done?'스티커를 고르고 학을 눌러 붙이세요. 붙인 스티커는 끌어서 옮길 수 있어요.':s[1];
 $('hint').textContent=done?'':s[6]=='f'?'종이를 화살표 방향으로 쓸어 넘겨 뒤집어요.':s[6]=='u'?'종이를 잡고 끌어 접은 다음, 다시 끌어서 펴요.':'접을 부분을 잡고 화살표를 따라 끌어요.';
 $('next').hidden=$('undo').hidden=$('stick').hidden=!done;
 $('next').textContent='호수에 띄우기';
 $('prev').disabled=!step&&!done;
 draw();
}
function tween(x,to,then){
 const from=x.t,t0=performance.now();busy=true;
 (function f(now){
  const k=Math.min(1,Math.max(0,(now-t0)/280));x.t=from+(to-from)*(k*k*(3-2*k));draw();
  k<1?requestAnimationFrame(f):(busy=false,then&&then());
 })(t0);
}
function finish(x){
 if(STEPS[step][6]=='u'&&!x.back){x.back=true;draw();return}
 x.ok=true;draw();
 if(!hands.every(y=>y.ok))return;
 busy=true;
 setTimeout(()=>{busy=false;if(step<STEPS.length-1){step++;setup()}else done=true;ui()},350);
}
const pos=e=>{const m=$('board').getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[q.x,q.y]};
$('board').onpointerdown=e=>{
 if(busy||grab)return;const c=pos(e);
 if(done){
  let i=stickers.findIndex(k=>Math.hypot(k[1]-c[0],k[2]-c[1])<22);
  if(i<0){
   if(stickers.length>=30||!STEPS[step][2].some(q=>inside(c,q[1])))return;
   i=stickers.push([pick,...c])-1;
  }
  grab={k:stickers[i]};draw();
 }else{
  const list=hands.filter(x=>!x.ok&&(Math.hypot(...mix(x.A,x.Z,x.t).map((v,j)=>v-c[j]))<45||x.idx.some(i=>{const q=STEPS[step][2][i];return inside(c,q[0].map((v,j)=>mix(v,q[1][j],x.t)))})));
  if(!list.length)return;
  grab={c,list};
 }
 $('board').setPointerCapture(e.pointerId);
};
$('board').onpointermove=e=>{
 if(!grab)return;const c=pos(e);
 if(grab.k){grab.k[1]=c[0];grab.k[2]=c[1];draw();return}
 const d=[c[0]-grab.c[0],c[1]-grab.c[1]];
 const dot=x=>d[0]*(x.Z[0]-x.A[0])+d[1]*(x.Z[1]-x.A[1]),len=x=>Math.hypot(x.Z[0]-x.A[0],x.Z[1]-x.A[1]);
 if(!grab.h){
  if(Math.hypot(...d)<8)return;
  const score=x=>(x.back?-1:1)*dot(x)/len(x);
  grab.h=grab.list.reduce((a,b)=>score(b)>score(a)?b:a);
 }
 const x=grab.h;x.t=clamp((x.back?1:0)+dot(x)/len(x)**2);draw();
};
$('board').onpointerup=$('board').onpointercancel=()=>{
 const g=grab;grab=null;
 if(!g||!g.h)return;
 const x=g.h,goal=x.back?0:1;
 if(Math.abs(goal-x.t)<.45)tween(x,goal,()=>finish(x));else tween(x,1-goal);
};
['⭐','❤️','🌸','🎀','👑','👀','🌙','🦋','🍀','🌈','✨','🍓'].forEach(ch=>{
 const b=document.createElement('button');b.textContent=ch;b.setAttribute('aria-label',ch+' 스티커');
 b.style.borderColor=ch==pick?'var(--acc)':'transparent';
 b.onclick=()=>{pick=ch;[...$('palette').children].forEach(o=>o.style.borderColor=o==b?'var(--acc)':'transparent')};
 $('palette').appendChild(b);
});
$('undo').onclick=()=>{stickers.pop();draw()};

function show(id){['pick','fold','water'].forEach(s=>$(s).hidden=s!=id);closeInfo();scrollTo(0,0);if(id=='pick')select(paper)}
function begin(){step=0;done=busy=false;grab=null;stickers=[];$('name').value=$('trait').value='';setup();show('fold');ui()}
$('start').onclick=begin;
$('quit').onclick=$('again').onclick=()=>{if(!busy)show('pick')};
$('prev').onclick=()=>{if(busy)return;if(done){done=false;stickers=[]}else step--;setup();ui()};
$('next').onclick=()=>{
 if(!done)return;
 cranes.push(newCrane(paper,stickers,$('name').value.trim(),$('trait').value.trim()));save();openLake();done=false;show('water');
};

/* 호수 */
let cranes=[],ripples=[],W0=600,H0=500;
const newCrane=(i,s=[],n='',d='')=>({i,s,n,d,x:.15+Math.random()*.7,y:.3+Math.random()*.6,v:(Math.random()<.5?-1:1)*(.012+Math.random()*.015),vy:0,k:Math.random()*7});
try{cranes=JSON.parse(localStorage.getItem('cranes')||'[]').filter(c=>PAPERS[c.i]).map(c=>newCrane(c.i,c.s,c.n,c.d))}catch(e){}
function save(){try{localStorage.setItem('cranes',JSON.stringify(cranes.map(c=>({i:c.i,s:c.s,n:c.n,d:c.d}))))}catch(e){}}
const craneArt=i=>[[backW,.3],[tail1,.15],[neckBase[0],0],[head1,.1],[body[0],.2],[frontW,0]]
 .map(([a,d])=>`<polygon points="${a.join(' ')}" fill="url(#p${i})" stroke="#17384a" stroke-width="2.5"/><polygon points="${a.join(' ')}" fill="#000" opacity="${d}"/><polygon points="${a.join(' ')}" fill="url(#shade)"/>`).join('');
let chosen=null;
function closeInfo(){chosen=null;$('info').hidden=true}
function openInfo(c){
 chosen=c;$('iName').textContent=c.n||'이름 없는 학';$('iTrait').textContent=c.d||'아직 적어 둔 특징이 없어요.';$('info').hidden=false;
}
$('close').onclick=closeInfo;
function openLake(){
 closeInfo();
 const l=$('lake');
 l.innerHTML='<defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f6ff"/><stop offset=".45" stop-color="#a9def0"/><stop offset="1" stop-color="#63b4d6"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#wg)"/><g id="rip"></g><g id="fleet"></g>';
 cranes.forEach(c=>{c.g=el('g',{},$('fleet'));c.g.innerHTML=`<g opacity=".25" transform="translate(0 16) scale(1 -.5)">${craneArt(c.i)+c.s.map(txt).join('')}</g><ellipse cy="10" rx="80" ry="10" fill="none" stroke="#fff" opacity=".5" stroke-width="3"/><g>${craneArt(c.i)+c.s.map(txt).join('')}</g>`});
}
let last=0;
function swim(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!$('water').hidden){
  W0=$('lake').clientWidth;H0=$('lake').clientHeight;
  cranes.forEach(c=>{
   if(c!==chosen){c.x+=c.v*dt;c.y+=c.vy*dt}c.vy*=.97;
   if(c.x<.1)c.v=Math.abs(c.v);if(c.x>.9)c.v=-Math.abs(c.v);
   c.y=Math.max(.25,Math.min(.95,c.y));
   const z=.18+c.y*.22,bob=Math.sin(now/600+c.k)*3;
   c.g&&c.g.setAttribute('transform',`translate(${c.x*W0} ${c.y*H0+bob}) scale(${c.v>0?-z:z} ${z}) rotate(${Math.sin(now/900+c.k)*3})`);
  });
  [...cranes].sort((a,b)=>a.y-b.y).forEach((c,n)=>{const f=$('fleet');if(f.children[n]!==c.g)f.insertBefore(c.g,f.children[n])});
  if(Math.random()<.02)ripples.push({x:Math.random()*W0,y:Math.random()*H0,r:2});
  const rp=$('rip');rp.textContent='';
  ripples=ripples.filter(r=>(r.r+=35*dt)<60);
  ripples.forEach(r=>el('ellipse',{cx:r.x,cy:r.y,rx:r.r,ry:r.r*.35,fill:'none',stroke:'#fff',opacity:1-r.r/60},rp));
 }
 requestAnimationFrame(swim);
}
requestAnimationFrame(swim);
$('lake').onpointerdown=e=>{
 const b=$('lake').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
 ripples.push({x,y,r:2},{x,y,r:18});
 const hit=[...cranes].sort((a,b)=>b.y-a.y).find(c=>{const z=.18+c.y*.22,cx=c.x*W0,cy=c.y*H0;return Math.abs(x-cx)<Math.max(30,180*z)&&y>cy-215*z-8&&y<cy+22});
 if(hit)return openInfo(hit);
 closeInfo();
 cranes.forEach(c=>{const dx=c.x*W0-x,dy=c.y*H0-y;if(Math.hypot(dx,dy)<130){c.v=(dx<0?-1:1)*Math.abs(c.v);c.x+=(dx<0?-.03:.03);c.vy=dy<0?-.06:.06}});
};
$('toLake').onclick=()=>{openLake();show('water')};
let sure=0;
$('clear').onclick=()=>{
 if(Date.now()-sure>3000){sure=Date.now();$('clear').textContent='한 번 더 누르면 비워져요';setTimeout(()=>$('clear').textContent='호수 비우기',3000);return}
 sure=0;cranes=[];save();openLake();$('clear').textContent='호수 비우기';
};
