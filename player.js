// The puzzle table. Same engine as the MJM Aloft puzzles, for photos and short video clips.
{
document.getElementById('player').innerHTML=`
<header><button class="btn" id="bBack">Back to shelf</button><div id="stats" hidden></div>
<div class="tools" id="tools" hidden><button class="btn" id="bPause">Pause</button><button class="btn" id="bHint" aria-pressed="true">Hint</button><button class="btn" id="bLid" aria-pressed="false">Box lid</button><button class="btn" id="bScatter">Scatter</button><button class="btn" id="bInvite" hidden>Invite</button><button class="btn" id="bFit">Fit</button><button class="btn" id="bNew">Settings</button></div></header>
<main><div id="vhold" aria-hidden="true"></div><canvas id="board" aria-label="Puzzle board"></canvas>
<div class="overlay" id="setup"><div class="card"><h2 id="setupTitle" style="padding:0"></h2><p id="setupText"></p><div id="saved" hidden><p id="savedTxt"></p><button class="btn go" id="bCont">Continue</button></div><div id="preview"></div><p id="err" class="err" role="alert"></p>
<div class="lbl">Pieces <output id="oGrid"></output></div><div class="seg" id="count"></div>
<div class="lbl">Piece shape</div><div class="seg" id="shape"><button class="btn" data-v="jigsaw">Jigsaw</button><button class="btn" data-v="rect">Rectangles</button><button class="btn" data-v="square">Squares</button></div>
<div class="lbl">Difficulty</div><div class="seg" id="rotate"><button class="btn" data-v="off">Easy: pieces upright</button><button class="btn" data-v="on">Hard: pieces turned</button></div>
<p id="rotNote" style="margin:8px 0 0" hidden>Tap a piece to turn it, or press R on a keyboard.</p>
<div class="lbl">Picture help</div><div class="seg" id="help"><button class="btn" data-v="hint">Hint on the board</button><button class="btn" data-v="lid">Box lid</button><button class="btn" data-v="none">Mystery</button></div>
<p id="helpNote" style="margin:8px 0 0"></p>
<div class="lbl" id="timesLbl"></div><ul id="times"></ul>
<p id="joinNote" hidden></p>
<div class="row"><button class="btn" id="bCancel" hidden>Back to puzzle</button><button class="btn" id="bTeam">Work on it together</button><button class="btn go" id="bStart">Start puzzle</button></div></div></div>
<div class="overlay" id="paused" hidden><div class="card"><h2>Paused</h2><p id="pausedTxt"></p><div class="row"><button class="btn go" id="bResume">Keep going</button><button class="btn" id="bLeave">Back to shelf</button></div></div></div>
<div class="overlay win" id="win" hidden><div class="card"><button class="btn x" id="bWinX" aria-label="Close">&times;</button><h2>Puzzle solved!</h2><p id="winTxt"></p>
<div class="row"><button class="btn go" id="bBrag">Challenge the family</button><button class="btn" id="bBack2">Back to shelf</button></div>
<div class="row"><button class="btn" id="bAgain">Play again</button><button class="btn" id="bDlPhoto">Save photo</button><button class="btn" id="bDlKeep">Save keepsake</button></div></div></div>
<button id="lid" hidden aria-label="The finished picture. Tap to resize, drag to move."></button>
<div id="crew" hidden aria-label="Who is working on it"></div>
<div class="mini tip" id="tip" hidden role="status"></div>
<div class="mini" id="winMini" hidden role="status"><span id="miniTxt"></span><button class="btn" id="bMiniShare">Challenge</button><button class="btn" id="bMiniDl">More</button><button class="btn" id="bAgain2">Play again</button><button class="btn" id="bMore">Shelf</button></div></main>
`;
const $=id=>document.getElementById(id);
const cv=$('board'),ctx=cv.getContext('2d'),hctx=document.createElement('canvas').getContext('2d');
const COUNTS=[12,24,48,100,150,200,300];
const TAB=[[0,0],[.30,0],[.45,.05],[.40,.10],[.30,.20],[.40,.26],[.50,.26],[.60,.26],[.70,.20],[.60,.10],[.55,.05],[.70,0],[1,0]];
const D=[[-1,0],[1,0],[0,-1],[0,1]];
const st={count:'24',shape:'jigsaw',rotate:'off',help:'hint',mode:'move',start:0,end:0};
let src=null,game=null,view={s:1,x:0,y:0},dirty=true,dpr=1,hint=true,drag=null,pan=null,pinch=null,lastSec=-1,cur=null;
const fmt=s=>{s=Math.max(0,s);return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
const fmtT=s=>(+s).toFixed(1)+'s';

function mark(el,v){for(const b of el.children)b.setAttribute('aria-pressed',String(b.dataset.v==v))}
function seg(el,key,fn){el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st[key]=b.dataset.v;mark(el,st[key]);fn()})}
$('count').innerHTML=COUNTS.map(n=>`<button class="btn" data-v="${n}">${n}</button>`).join('');
seg($('count'),'count',info);seg($('shape'),'shape',info);seg($('rotate'),'rotate',info);seg($('help'),'help',info);

function grid(){const a=src.w/src.h,n=+st.count;
  if(st.rotate==='on'){let best=null; /* near-square cells, so a piece's outline never gives away which way is up */
    for(let rows=2;rows<=40;rows++)for(let cols=2;cols<=40;cols++){const e=Math.abs(Math.log(cols*rows/n))+1.5*Math.abs(Math.log(a*rows/cols));if(!best||e<best.e)best={e,cols,rows}}
    return{cols:best.cols,rows:best.rows}}
  const rows=Math.max(2,Math.round(Math.sqrt(n/a)));return{cols:Math.max(2,Math.round(n/rows)),rows}}
function info(){const rot=st.rotate==='on';if(rot&&st.shape==='rect')st.shape='square';mark($('rotate'),st.rotate);mark($('help'),st.help);$('helpNote').textContent={hint:'A faint copy of the picture shows where pieces go.',lid:'A small copy of the picture sits beside the puzzle, like the lid of the box.',none:'No picture at all once you start.'}[st.help];$('rotNote').hidden=!rot;$('shape').querySelector('[data-v=rect]').hidden=rot;mark($('count'),st.count);mark($('shape'),st.shape);times();if(!src)return;const g=grid();$('oGrid').textContent=`${g.cols} × ${g.rows} = ${g.cols*g.rows}`}
function showPreview(){if(src)$('preview').replaceChildren(src.el)}

function loadClip(p){
  $('err').textContent='';const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.poster=p.thumb;v.setAttribute('aria-label',p.title);
  v.onloadeddata=()=>{if(cur!==p||src)return;src={kind:'video',el:v,w:v.videoWidth,h:v.videoHeight};ready()};
  v.onerror=()=>{if(cur!==p)return;$('setup').classList.remove('joining');$('err').textContent='That clip did not open. Go back and try again.'};
  $('preview').replaceChildren(v);v.src=p.clip;v.play().catch(()=>{})}
function loadURL(url,name){
  $('err').textContent='';const im=new Image();im.alt=name;
  im.onload=()=>{src={kind:'image',el:im,w:im.naturalWidth,h:im.naturalHeight};showPreview();ready()};
  im.onerror=()=>{$('setup').classList.remove('joining');$('err').textContent='That picture did not open. Go back and try again.'};
  im.src=url}

let hooks={},auto=false;
function ready(){$('bStart').disabled=$('bTeam').disabled=$('bCont').disabled=false;info();if(auto){auto=false;cont()}}
function times(){const l=hooks.times?hooks.times({set:+st.count,rotate:st.rotate==='on',shape:st.shape,help:st.help}):[],o=$('times');
  $('timesLbl').textContent='Times to beat with these settings';
  o.replaceChildren(...(l.length?l:[{name:'Nobody yet. Be the first!',secs:0}]).map(t=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');a.textContent=t.name;b.textContent=t.secs?fmt(t.secs):'';li.append(a,b);return li}))}
function openPuzzle(p,url,h){
  hooks=h;cur=p;src=null;game=null;dirty=true;$('stats').hidden=$('tools').hidden=true;hideWin();
  $('setupTitle').textContent=p.title;$('setupText').textContent=['From '+p.byName,p.note].filter(Boolean).join(' · ');
  const d=h.dare||{};st.count=String(COUNTS.includes(+d.n)?+d.n:COUNTS.includes(+p.pieces)?+p.pieces:24);
  st.shape=['jigsaw','rect','square'].includes(d.s)?d.s:p.shape||'jigsaw';st.rotate=d.r?'on':'off';st.help=['hint','lid','none'].includes(d.h)?d.h:'hint';
  {const l=h.tables?h.tables():[],j=$('joinNote');j.hidden=!l.length;j.replaceChildren(...l.slice(0,2).flatMap(d=>{const a=document.createElement('a');a.className='btn';a.href='#t-'+d.id;a.textContent=`Join the one in progress (${Together.placed(d)} of ${d.pieces} placed)`;return[a]}))}
  $('preview').replaceChildren();$('bStart').disabled=$('bTeam').disabled=$('bCont').disabled=true;info();openSetup();
  auto=!!h.resume&&!!mine();$('setup').classList.toggle('joining',auto);if(auto)$('setupText').textContent='Getting your puzzle back out…';if(p.clip)loadClip(p);else loadURL(url,p.title)}
function challenge(){const g=game;if(!g||!g.done)return;clearTimeout(winT);if(g.T)return hooks.brag(`We solved "${g.title}" together in ${fmt(g.T.secs())}, ${hooks.describe({pieces:g.pieces.length,rotate:g.rotate,shape:g.setS,help:g.help})}! ${Together.crew(g.T.d).filter(c=>c.c).map(c=>`${c.n} placed ${c.c}`).join(', ')}.`);const n=hooks.describe({pieces:g.pieces.length,rotate:g.rotate,shape:g.setS,help:g.help});
  hooks.share({text:`I solved "${g.title}" in ${fmt(secs(g))} (${n}). Can you beat me?`,n:g.setN,s:g.setS,r:g.rotate,h:g.help})}
/* picture help: the easiest help used at any point is what counts for the time */
const EASE={hint:0,lid:1,none:2};
function useHelp(h){const g=game;if(!g||g.done||EASE[h]>=EASE[g.help])return;g.help=h;if(g.T)g.T.help(h);if(g.T?g.T.d.rev:g.t0)tip(h==='hint'?g.T?'The team is now using the hint':'This solve now counts as using the hint':g.T?'The team is now using the box lid':'This solve now counts as using the box lid')}
function showHint(on){hint=on;$('bHint').setAttribute('aria-pressed',String(on));if(on)useHelp('hint');dirty=true}
function showLid(on){const l=$('lid');l.hidden=!on;$('bLid').setAttribute('aria-pressed',String(on));if(on)useHelp('lid')}
{const l=$('lid');let d=null;
  l.addEventListener('pointerdown',e=>{l.setPointerCapture(e.pointerId);d={x:e.clientX,y:e.clientY,l:l.offsetLeft,t:l.offsetTop,moved:false}});
  l.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<8)return;d.moved=true;const m=l.parentElement;
    l.style.left=Math.max(0,Math.min(m.clientWidth-l.offsetWidth,d.l+dx))+'px';l.style.top=Math.max(0,Math.min(m.clientHeight-l.offsetHeight,d.t+dy))+'px';l.style.bottom='auto'});
  l.addEventListener('pointercancel',()=>{d=null});
  l.addEventListener('pointerup',()=>{if(d&&!d.moved)big();d=null});
  l.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();big()}});
  function big(){l.classList.toggle('big');const m=l.parentElement;if(l.style.left){l.style.left=Math.max(0,Math.min(m.clientWidth-l.offsetWidth,l.offsetLeft))+'px';l.style.top=Math.max(0,Math.min(m.clientHeight-l.offsetHeight,l.offsetTop))+'px'}}}


let rnd=Math.random;
function edge(ax,ay,bx,by,straight,S){
  if(straight)return[[ax,ay],[ax,ay],[bx,by],[bx,by]];
  const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,nx=uy,ny=ux;
  const sg=rnd()<.5?1:-1,sc=S*(.88+rnd()*.2),off=(rnd()-.5)*.12*S;
  const p=TAB.map(([t,h])=>{const a=L/2+off+(t-.5)*sc,q=h*sc*sg;return[ax+ux*a+nx*q,ay+uy*a+ny*q]});
  return[[ax,ay],[ax,ay],p[0],p[0],...p.slice(1),p[12],[bx,by],[bx,by]];
}

/* taking a break. The clock only runs while someone is playing, and one unfinished puzzle per person is kept on
   their account: its cut (seed), settings, clock, and where every piece sits. */
const secs=g=>!g.t0?0:g.done?(g.t1-g.t0)/1000:(g.held!==null?g.held:performance.now()-g.t0)/1000;
const saved=()=>hooks.solo?hooks.solo.get():null,mine=()=>{const s=saved();return s&&cur&&s.puzzle===cur.id?s:null};
const live=()=>!!(game&&!game.T&&game.t0&&!game.done);
function snap(){const G=game,ix=p=>p.r*G.cols+p.c,seen=new Set(),grps=[];for(const p of G.order){if(p.locked||seen.has(p.g))continue;seen.add(p.g);const a=p.g.pieces[0];grps.push([p.g.rot,Math.round(a.x*10)/10,Math.round(a.y*10)/10,...p.g.pieces.map(ix)])}
  return{puzzle:G.pid,seed:G.seed,ca:G.ca,set:+G.setN,shape:G.setS,rotate:G.rotate,help:G.help,ms:Math.round(secs(G)*1000),placed:G.lockedN,pieces:G.pieces.length,locked:G.pieces.filter(p=>p.locked).map(ix),grps}}
function keep(send){if(!live()||!hooks.solo)return true;if(game.parked)return game.kept; /* once put away, an old copy must never overwrite newer play from another device */game.unsaved=false;game.sentAt=send?performance.now():game.sentAt||0;return game.kept=hooks.solo.put(snap(),send)}
function pause(){const G=game;if(!live()||G.held!==null)return;if(drag){const g=drag.g;drag=null;ptrs.clear();cv.style.cursor='';drop(g);if(G.done)return}pan=pinch=null;ptrs.clear();
  G.held=performance.now()-G.t0;stopped()}
function stopped(){const G=game,ok=keep(true);G.parked=true;if(G.v)G.v.pause();hideTip();$('setup').hidden=true;$('tools').hidden=true;$('lid').hidden=true;stats();
  $('pausedTxt').textContent=`${G.lockedN} of ${G.pieces.length} pieces placed, ${fmt(secs(G))} on the clock. The clock is stopped. `+(ok?'Your puzzle is saved, so you can close this and come back another day.':'This browser could not save it, so keep this page open.');
  $('paused').hidden=false;$('bResume').focus({preventScroll:true})}
async function resume(){const G=game;if(!G||G.held===null)return;$('bResume').disabled=true;const other=await hooks.solo.moved();$('bResume').disabled=false;if(game!==G)return;
  if(other){game=null;$('paused').hidden=true;return hooks.solo.reopen(true)}
  G.t0=performance.now()-G.held;G.held=null;G.parked=false;$('paused').hidden=true;$('tools').hidden=false;if(G.v)G.v.play().catch(()=>{});$('lid').hidden=$('bLid').getAttribute('aria-pressed')!=='true';dirty=true}
/* back to a saved puzzle */
function cont(){const s=mine();if(!s){const o=saved();if(o)hooks.solo.reopen();return}if(!src)return;Object.assign(st,{count:String(s.set),shape:s.shape,rotate:s.rotate?'on':'off',help:s.help});startGame(null,s)}
/* starting over throws away the unfinished one, so it takes a second tap */
let armT=0;function disarm(){clearTimeout(armT);armT=0;$('bStart').textContent='Start puzzle'}
function fresh(){const s=saved();if((s||live())&&!armT){$('bStart').textContent=s&&s.puzzle!==cur.id?'Tap again to give up the other one':'Tap again to lose your progress';armT=setTimeout(disarm,5000);return}disarm();if(s||live())hooks.solo.drop();startGame(false)}

function startGame(T,R){
  if(!src)return;const forRec=false;T=T&&T.d?T:null;const seed=T?T.d.seed:R?R.seed:Math.floor(Math.random()*2**31);rnd=Together.seeded(seed);$('setup').classList.remove('joining');$('paused').hidden=true;
  if(game&&game.v&&game.v!==src.el)game.v.pause();
  const s=src,v=s.kind==='video'?s.el:null;if(v&&!(T&&T.plan)){$('vhold').replaceChildren(v);v.play().catch(()=>{})}
  const{cols,rows}=grid(),shape=st.shape,rotate=st.rotate==='on',crop={x:0,y:0,w:s.w,h:s.h};
  if(shape==='square'||rotate){const a=cols/rows;if(s.w/s.h>a){crop.w=s.h*a;crop.x=(s.w-crop.w)/2}else{crop.h=s.w/a;crop.y=(s.h-crop.h)/2}}
  const PW=1200,PH=PW*crop.h/crop.w,cw=PW/cols,ch=PH/rows,S=Math.min(cw,ch),pad=shape==='jigsaw'?S*.32:0;
  const k=Math.min(crop.w,v?1600:2400)/PW;
  const fc=document.createElement('canvas');fc.width=Math.ceil((PW+2*pad)*k);fc.height=Math.ceil((PH+2*pad)*k);const fx=fc.getContext('2d');
  const paint=()=>fx.drawImage(v||s.el,crop.x,crop.y,crop.w,crop.h,pad*k,pad*k,PW*k,PH*k);
  const H=[],V=[],jig=shape==='jigsaw';
  for(let r=0;r<=rows;r++){H[r]=[];for(let c=0;c<cols;c++)H[r][c]=edge(c*cw,r*ch,(c+1)*cw,r*ch,!jig||r===0||r===rows,S)}
  for(let r=0;r<rows;r++){V[r]=[];for(let c=0;c<=cols;c++)V[r][c]=edge(c*cw,r*ch,c*cw,(r+1)*ch,!jig||c===0||c===cols,S)}
  const piecePath=(r,c)=>{const x0=c*cw,y0=r*ch,p=new Path2D(),es=[H[r][c],V[r][c+1],[...H[r+1][c]].reverse(),[...V[r][c]].reverse()];
    p.moveTo(es[0][0][0]-x0,es[0][0][1]-y0);
    for(const e of es)for(let j=1;j<e.length;j+=3)p.bezierCurveTo(e[j][0]-x0,e[j][1]-y0,e[j+1][0]-x0,e[j+1][1]-y0,e[j+2][0]-x0,e[j+2][1]-y0);
    p.closePath();return p};
  const bb=cv.getBoundingClientRect();
  let ca=forRec?(RW-40)/(RH-RTOP-RBOT):bb.width/Math.max(1,bb.height);if(T)ca=1.35;ca=Math.min(3,Math.max(.35,ca));if(R)ca=R.ca;
  let th=Math.sqrt((forRec?2.6:3.4)*PW*PH/ca),tw=th*ca;
  if(tw<PW*1.25){tw=PW*1.25;th=tw/ca}if(th<PH*1.25){th=PH*1.25;tw=th*ca}
  const slotsFor=(tw,th)=>{const ox=(tw-PW)/2,oy=(th-PH)/2,m=pad+6,sx=cw*.82+pad,sy=ch*.82+pad,out=[];
    for(let y=m;y<=th-ch-m;y+=sy)for(let x=m;x<=tw-cw-m;x+=sx)if(x+cw+pad<ox-4||x-pad>ox+PW+4||y+ch+pad<oy-4||y-pad>oy+PH+4)out.push([x,y]);return out};
  for(let i=0;i<14&&slotsFor(tw,th).length<cols*rows*.9;i++){tw*=1.07;th*=1.07}
  const ox=(tw-PW)/2,oy=(th-PH)/2,pieces=[],slots=slotsFor(tw,th);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const p={r,c,path:piecePath(r,c),hx:ox+c*cw,hy:oy+r*ch,x:0,y:0,locked:false};p.g={pieces:[p],locked:false,rot:rotate&&!T?Math.floor(rnd()*4):0};pieces.push(p)}
  game={seed,ca,held:null,help:st.help,setN:st.count,setS:st.shape,rotate,wrongTips:0,v,start:st.start,end:st.end,cols,rows,cw,ch,S,pad,k,fc,paint,PW,PH,ox,oy,tw,th,pieces,slots,order:pieces.slice(),locked:new Path2D(),lockedN:0,t0:0,t1:0,done:false,flashes:[],noAdd:false,title:cur&&cur.title||'',srcEl:v||s.el,crop,sw:s.w,sh:s.h,print:'',place:cur&&cur.place||'',pid:cur&&cur.id||'my-puzzle',brand:false};
  if(!v||v.readyState>=2)paint();
  if(T&&T.plan){scatter();const pos={};pieces.forEach((p,i)=>{pos[i]=[Math.round(p.x),Math.round(p.y),rotate?Math.floor(Math.random()*4):0]});game.plan={pos};return}
  if(T){game.T=T;game.grps=new Map();for(const p of pieces)p.g=null;sync(true)}else if(R)unpack(R);else scatter();fit();
  $('setup').hidden=true;hideWin();$('tools').hidden=false;$('stats').hidden=false;for(const id of['bScatter','bNew','bPause'])$(id).hidden=!!T;$('bInvite').hidden=!T||T.d.done>0;$('crew').hidden=!T;for(const id of['bAgain','bAgain2'])$(id).hidden=!!T;
  lastSec=-1;stats();dirty=true;
  {const im=new Image();im.alt='';im.draggable=false;im.src=v?cur.thumb:src.el.src;$('lid').replaceChildren(im);$('lid').classList.remove('big');$('lid').removeAttribute('style')}
  {const h=T&&game.done?'none':st.help;showHint(h==='hint');showLid(h==='lid')}
  if(game.done)hideTip();else if(rotate)tip(matchMedia('(pointer:coarse)').matches?'Tap a piece to turn it':'Click a piece to turn it, or press R');else hideTip();
}

function unpack(R){const G=game,left=new Set(G.pieces);for(const i of R.locked){into(G.pieces[i]);left.delete(G.pieces[i])}G.order=[];
  for(const[rot,x,y,...l]of R.grps){const g={pieces:l.map(i=>G.pieces[i]),locked:false,rot},a=g.pieces[0];for(const p of g.pieces){const[dx,dy]=turned((p.c-a.c)*G.cw,(p.r-a.r)*G.ch,rot);p.x=x+dx;p.y=y+dy;p.g=g;left.delete(p);G.order.push(p)}}
  G.order.push(...left);G.t0=performance.now()-R.ms;G.kept=true;G.sentAt=performance.now()}
function scatter(){
  const g=game;if(!g||g.done||g.T)return;const singles=[],rest=[],sl=g.slots.slice().sort(()=>Math.random()-.5),j=()=>(Math.random()-.5)*g.S*.25;
  let n=0;
  for(const p of g.order){if(p.g.pieces.length>1){rest.push(p);continue}
    const s=sl.length?sl[n++%sl.length]:[Math.random()*(g.tw-g.cw),Math.random()*(g.th-g.ch)];
    p.x=Math.max(0,Math.min(g.tw-g.cw,s[0]+j()));p.y=Math.max(0,Math.min(g.th-g.ch,s[1]+j()));singles.splice(Math.floor(Math.random()*(singles.length+1)),0,p)}
  g.order=singles.concat(rest);g.unsaved=true;dirty=true;
}
function resize(){const b=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(b.width*dpr));cv.height=Math.max(1,Math.round(b.height*dpr));if(game)fit();dirty=true}
function fit(){const b=cv.getBoundingClientRect(),g=game,s=Math.min(b.width/g.tw,b.height/g.th);view={s,x:(b.width-g.tw*s)/2,y:(b.height-g.th*s)/2};dirty=true}
const ro=new ResizeObserver(resize);ro.observe(cv);

function stats(){const g=game;if(!g)return;const t=g.T?g.T.secs():secs(g);
  $('stats').textContent=`${g.lockedN} / ${g.pieces.length} placed · ${fmt(t)}`}

function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);if(game)drawTo(ctx,view,dpr)}
function drawTo(C,V,px){
  const g=game;C.setTransform(px*V.s,0,0,px*V.s,px*V.x,px*V.y);
  const lw=1/V.s,P=g.pad,k=g.k,now=performance.now();
  C.fillStyle='#1a4a45';C.beginPath();C.roundRect?C.roundRect(0,0,g.tw,g.th,28):C.rect(0,0,g.tw,g.th);C.fill();
  C.fillStyle='#0b2b28';C.fillRect(g.ox,g.oy,g.PW,g.PH);
  if(g.done)C.drawImage(g.fc,P*k,P*k,g.PW*k,g.PH*k,g.ox,g.oy,g.PW,g.PH);
  else{
    if(hint){C.globalAlpha=.2;C.drawImage(g.fc,P*k,P*k,g.PW*k,g.PH*k,g.ox,g.oy,g.PW,g.PH);C.globalAlpha=1}
    if(g.lockedN){
      if(!g.noAdd){C.save();C.translate(g.ox,g.oy);C.clip(g.locked);C.drawImage(g.fc,0,0,(g.PW+2*P)*k,(g.PH+2*P)*k,-P,-P,g.PW+2*P,g.PH+2*P);C.restore()}
      else for(const p of g.pieces)if(p.locked)img(C,p);
    }
  }
  C.strokeStyle='rgba(255,255,255,.2)';C.lineWidth=2*lw;C.strokeRect(g.ox,g.oy,g.PW,g.PH);
  const dg=drag?drag.g:null;
  for(const p of g.order)if(p.g!==dg)piece(C,p,lw);
  if(dg){for(const p of dg.pieces){C.save();place(C,p);C.shadowColor='rgba(0,0,0,.55)';C.shadowBlur=22*px*V.s;C.shadowOffsetY=10*px*V.s;C.fillStyle='#000';C.fill(p.path);C.restore()}
    for(const p of dg.pieces)piece(C,p,lw)}
  if(g.T&&!g.done)for(const[id,h]of g.T.held()){const G=g.grps.get(id);if(!G||!G.pieces.length)continue;const col=g.T.color(h.id),fs=15/V.s,m=mid(G);C.strokeStyle=col;C.lineWidth=3.5*lw;for(const p of G.pieces){C.save();place(C,p);C.stroke(p.path);C.restore()}
    C.font=`600 ${fs}px Park, sans-serif`;C.textAlign='center';C.textBaseline='middle';const w=C.measureText(h.name).width+fs;C.fillStyle=col;C.beginPath();C.roundRect?C.roundRect(m.x-w/2,m.y-fs*.8,w,fs*1.6,fs*.4):C.rect(m.x-w/2,m.y-fs*.8,w,fs*1.6);C.fill();C.fillStyle='#0b2b28';C.fillText(h.name,m.x,m.y)}
  for(const f of g.flashes){const a=1-(now-f.t)/500;if(a<=0)continue;C.globalAlpha=a;C.strokeStyle=f.c||'#e8a33a';C.lineWidth=4*lw;
    for(const p of f.ps){C.save();place(C,p);C.stroke(p.path);C.restore()}C.globalAlpha=1}
}
function img(C,p){const g=game,P=g.pad,k=g.k;C.save();place(C,p);C.clip(p.path);
  C.drawImage(g.fc,p.c*g.cw*k,p.r*g.ch*k,(g.cw+2*P)*k,(g.ch+2*P)*k,-P,-P,g.cw+2*P,g.ch+2*P);C.restore()}
function piece(C,p,lw){img(C,p);C.save();place(C,p);C.lineWidth=1.5*lw;C.strokeStyle='rgba(0,0,0,.55)';C.stroke(p.path);C.restore();
  C.save();C.translate(-.9*lw,-.9*lw);place(C,p);C.lineWidth=1.5*lw;C.strokeStyle='rgba(255,255,255,.3)';C.stroke(p.path);C.restore()}

/* rotate mode: a group shares one quarter-turn count; p.x,p.y stay the corner of the unturned cell and pieces turn about their centers */
const SPIN=170,WIG=520,GLIDE=320,calm=matchMedia('(prefers-reduced-motion: reduce)');
function place(C,p){const g=p.g,G=game;
  if(g.glide&&!calm.matches){const t=Math.min(1,(performance.now()-g.glide.t)/GLIDE),e=(1-t)*(1-t);C.translate(g.glide.x*e,g.glide.y*e)}
  if(!G.rotate||p.locked){C.translate(p.x,p.y);return}
  const now=performance.now();
  if(g.spin&&!calm.matches){const t=Math.min(1,(now-g.spin.t)/SPIN),a=-g.spin.d*Math.PI/2*(1-t)*(1-t);C.translate(g.spin.x,g.spin.y);C.rotate(a);C.translate(-g.spin.x,-g.spin.y)}
  if(g.wig&&!calm.matches){const t=(now-g.wig)/WIG;if(t<1){const m=mid(g);C.translate(m.x,m.y);C.rotate(Math.sin(t*Math.PI*6)*.13*(1-t));C.translate(-m.x,-m.y)}}
  C.translate(p.x+G.cw/2,p.y+G.ch/2);C.rotate(g.rot*Math.PI/2);C.translate(-G.cw/2,-G.ch/2)}
const mid=g=>{let x=0,y=0;for(const p of g.pieces){x+=p.x;y+=p.y}const n=g.pieces.length;return{x:x/n+game.cw/2,y:y/n+game.ch/2}};
const turned=(x,y,rot)=>{for(let i=0;i<rot;i++)[x,y]=[-y,x];return[x,y]};
const local=(p,w)=>{const G=game,[x,y]=turned(w.x-p.x-G.cw/2,w.y-p.y-G.ch/2,(4-p.g.rot)%4);return[x+G.cw/2,y+G.ch/2]};
function turn(g,d,at){const G=game;if(!G||!G.rotate||G.done||g.locked)return;if(G.T){if(G.T.held().has(g.gid))return taken(g);if(!drag)G.T.grab(g.gid)}else if(!G.t0)G.t0=performance.now();
  const m=at||mid(g),n=(d+4)%4;
  for(const p of g.pieces){const[x,y]=turned(p.x+G.cw/2-m.x,p.y+G.ch/2-m.y,n);p.x=m.x+x-G.cw/2;p.y=m.y+y-G.ch/2}
  g.rot=(g.rot+n)%4;g.wig=0;g.spin={t:performance.now(),d,x:m.x,y:m.y};
  G.order=G.order.filter(o=>o.g!==g).concat(g.pieces);G.unsaved=true;dirty=true}
/* in the right spot but turned the wrong way? */
function wrongWay(g){const G=game;if(!G.rotate||g.locked)return false;const th=G.S*.3;
  if(g.rot){const m=mid(g);let x=0,y=0;for(const p of g.pieces){x+=p.hx;y+=p.hy}const n=g.pieces.length;
    if(Math.hypot(m.x-x/n-G.cw/2,m.y-y/n-G.ch/2)<th)return true}
  if(g.pieces.length===1){const p=g.pieces[0];for(const[dr,dc]of D){const q=at(p.r+dr,p.c+dc);if(!q||q.g===g||q.g.rot===g.rot)continue;
    const[vx,vy]=turned(-dc*G.cw,-dr*G.ch,q.g.rot);if(Math.hypot(q.x+vx-p.x,q.y+vy-p.y)<th)return true}}
  return false}
let tipT=0;
function tip(t){clearTimeout(tipT);$('tip').textContent=t;$('tip').hidden=false;tipT=setTimeout(hideTip,3500)}
function hideTip(){clearTimeout(tipT);$('tip').hidden=true}

const at=(r,c)=>r>=0&&c>=0&&r<game.rows&&c<game.cols?game.pieces[r*game.cols+c]:null;
const shift=(g,dx,dy)=>{for(const p of g.pieces){p.x+=dx;p.y+=dy}};
const flash=(ps,c)=>game.flashes.push({ps:ps.slice(),t:performance.now(),c});
function pick(w){const g=game;
  for(let i=g.order.length-1;i>=0;i--){const p=g.order[i],[lx,ly]=local(p,w);
    if(lx<-g.pad||ly<-g.pad||lx>g.cw+g.pad||ly>g.ch+g.pad)continue;if(hctx.isPointInPath(p.path,lx,ly))return p}
  for(let i=g.order.length-1;i>=0;i--){const p=g.order[i],[lx,ly]=local(p,w);if(lx>=0&&ly>=0&&lx<=g.cw&&ly<=g.ch)return p}
  return null}
/* shared tables: redraw everything from the newest version of the table, leaving alone what this person has in hand */
function taken(g){const h=game.T.held().get(g.gid);if(h)tip(`${h.name} has that piece`)}
function sync(first){
  const G=game,T=G.T;if(G.done)return;
  if(T.d.done){for(const p of G.pieces)if(!p.locked)into(p);G.order=[];G.done=true;G.t0=1;G.t1=1+T.d.work;G.help=T.d.help;finish(first);return}
  const s=T.view(G),mem=new Map(),fresh=[],moved=[],grown=new Set();
  if(EASE[T.d.help]<EASE[G.help])G.help=T.d.help;
  const spot=i=>i in s.grp?s.grp[i]:i;
  /* a piece that looked placed here but was not, once everyone's moves were in: take the placed ones up and lay them again */
  if(G.pieces.some((p,i)=>p.locked&&spot(i)!==-1)){G.locked=new Path2D();G.lockedN=0;G.pieces.forEach((p,i)=>{if(!p.locked)return;p.locked=false;if(spot(i)===-1)into(p);else G.order.push(p)})}
  G.pieces.forEach((p,i)=>{const a=spot(i);if(a===-1){if(!p.locked)fresh.push(p);return}if(!mem.has(a))mem.set(a,[]);mem.get(a).push(p)});
  if(drag){const h=T.beaten(drag.g.gid);if(h||!s.pos[drag.g.gid]){T.letGo();drag=null;cv.style.cursor='';tip(h?`${h.name} got that piece first`:'Someone else placed that piece')}}
  for(const p of fresh)into(p);
  for(const[a,ps]of mem){let g=G.grps.get(a),A=G.pieces[a];if(!g){g={gid:a,pieces:[],locked:false,rot:0};G.grps.set(a,g)}
    const mine=(drag&&drag.g===g)||g.spin,at=mine?[A.x,A.y,g.rot]:s.pos[a],ox=A.x,oy=A.y,had=g.pieces.length;
    if(!mine){const d=Math.hypot(ox-at[0],oy-at[1]);if(!first&&(d>2||g.rot!==at[2])){moved.push(g);if(d>2&&g!==G.put)g.glide={x:ox-at[0],y:oy-at[1],t:performance.now()}}g.rot=at[2]}
    if(ps.length>had&&had&&!first)grown.add(g);g.pieces=ps;
    for(const p of ps){p.g=g;const[x,y]=T.where(G,a,at,p.r*G.cols+p.c);p.x=x;p.y=y}}
  const top=new Set([...moved,...grown]);G.order=G.order.filter(p=>!p.locked);if(top.size)G.order=G.order.filter(p=>!top.has(p.g)).concat(...[...top].map(g=>g.pieces));if(drag)G.order=G.order.filter(p=>p.g!==drag.g).concat(drag.g.pieces);
  if(!first){if(fresh.length)flash(fresh);for(const g of grown)flash(g.pieces)}else G.order=G.pieces.filter(p=>!p.locked).map((p,i)=>[(i*7919)%G.pieces.length,p]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  stats();seats();dirty=true}
function into(p){const G=game;p.x=p.hx;p.y=p.hy;p.locked=true;p.g=G.placed||(G.placed={pieces:[],locked:true,rot:0});G.lockedN++;if(!G.noAdd)try{G.locked.addPath(p.path,new DOMMatrix([1,0,0,1,p.c*G.cw,p.r*G.ch]))}catch(e){G.noAdd=true}}
function seats(){const G=game;if(!G||!G.T)return;$('crew').replaceChildren(...G.T.here().filter(c=>c.on||c.c).slice(0,8).map(c=>{const s=document.createElement('span'),i=document.createElement('i');i.style.background=G.T.color(c.id);s.append(i,`${c.id===G.T.me.id?'You':c.n} ${c.c}`);if(!c.on)s.className='off';s.title=c.on?'At the table':'Not here right now';return s}))}
function finish(first){const G=game,T=G.T,l=Together.crew(T.d).filter(c=>c.c);G.place=Together.and(l.slice(0,5).map(c=>c.n));drag=null;hideTip();stats();seats();$('lid').hidden=true;$('bInvite').hidden=true;
  $('winTxt').textContent=`${l.length>1?'Team effort! ':''}${fmt(T.secs())} at the table, ${hooks.describe({pieces:G.pieces.length,rotate:G.rotate,shape:G.setS,help:G.help})}. ${l.map(c=>`${c.id===T.me.id?'You':c.n} placed ${c.c}`).join(', ')}.`;
  $('bBrag').textContent=$('bMiniShare').textContent='Brag about it';dirty=true;if(first)setTimeout(()=>{if(game===G)showWin()},50);else showWin()}
function put(g){const G=game,T=G.T,a=g.gid,p=G.pieces[a];g.spin=null;G.put=g;const n=T.move(G,a,p.x,p.y,g.rot);sync();G.put=null;
  if(!n&&!G.done&&wrongWay(g)){g.wig=performance.now();flash(g.pieces,'#7cc6ff');if(G.wrongTips++<2)tip('Right spot, wrong way. Give it a turn!')}dirty=true}
function drop(g){
  if(game.T)return put(g);
  const G=game,th=G.S*.3;let changed=true,merged=false;g.spin=null;G.unsaved=true;
  while(changed&&!g.locked){changed=false;const p0=g.pieces[0];
    if(!g.rot&&Math.hypot(p0.x-p0.hx,p0.y-p0.hy)<th){shift(g,p0.hx-p0.x,p0.hy-p0.y);lock(g);break}
    outer:for(const p of g.pieces)for(const[dr,dc]of D){const q=at(p.r+dr,p.c+dc);if(!q||q.g===g||q.g.rot!==g.rot)continue;
      const[vx,vy]=turned(dc*G.cw,dr*G.ch,g.rot),dx=q.x-(p.x+vx),dy=q.y-(p.y+vy);
      if(Math.hypot(dx,dy)<th){shift(g,dx,dy);
        if(q.g.locked)lock(g);
        else{const t=q.g;t.spin=null;t.wig=0;for(const r of g.pieces){r.g=t;t.pieces.push(r)}g=t;G.order=G.order.filter(o=>o.g!==t).concat(t.pieces);changed=true;merged=true}
        break outer}}
  }
  if(merged&&!g.locked)flash(g.pieces);
  if(!merged&&wrongWay(g)){g.wig=performance.now();flash(g.pieces,'#7cc6ff');if(G.wrongTips++<2)tip('Right spot, wrong way. Give it a turn!')}
  dirty=true;
}
function lock(g){const G=game;g.locked=true;
  for(const p of g.pieces){p.x=p.hx;p.y=p.hy;p.locked=true;
    if(!G.noAdd)try{G.locked.addPath(p.path,new DOMMatrix([1,0,0,1,p.c*G.cw,p.r*G.ch]))}catch(e){G.noAdd=true}}
  G.lockedN+=g.pieces.length;G.order=G.order.filter(o=>!o.locked);flash(g.pieces);stats();
  if(G.lockedN===G.pieces.length){hideTip();G.done=true;G.t1=performance.now();if(!G.t0)G.t0=G.t1;stats();$('lid').hidden=true;hooks.solo.drop();const word=hooks.solved({secs:Math.max(1,Math.round((G.t1-G.t0)/1000)),set:+G.setN,pieces:G.pieces.length,rotate:G.rotate,shape:G.setS,help:G.help});
    $('bBrag').textContent='Challenge the family';$('bMiniShare').textContent='Challenge';$('winTxt').textContent=`${fmt((G.t1-G.t0)/1000)} with ${hooks.describe({pieces:G.pieces.length,rotate:G.rotate,shape:G.setS,help:G.help})}. ${word}`;
    showWin()}}

const ptrs=new Map();let hover=null;
const pos=e=>{const b=cv.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
const toW=q=>({x:(q.x-view.x)/view.s,y:(q.y-view.y)/view.s});
const clampS=s=>{const b=cv.getBoundingClientRect(),f=Math.min(b.width/game.tw,b.height/game.th);return Math.min(f*8,Math.max(f*.6,s))};
cv.addEventListener('pointerdown',e=>{if(!game)return;cv.setPointerCapture(e.pointerId);const q=pos(e);ptrs.set(e.pointerId,q);
  if(ptrs.size===2){if(drag){const g=drag.g;drag=null;drop(g)}pan=null;const[a,b]=[...ptrs.values()];
    pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:view.s,w:toW({x:(a.x+b.x)/2,y:(a.y+b.y)/2})};return}
  if(ptrs.size>2)return;
  const w=toW(q),p=game.done?null:pick(w);
  if(p&&game.T&&game.T.held().has(p.g.gid)){taken(p.g);pan={id:e.pointerId,q,vx:view.x,vy:view.y};return}
  if(p){if(game.T)game.T.grab(p.g.gid);p.g.glide=null;p.g.wig=0;drag={g:p.g,id:e.pointerId,w,q,moved:!game.rotate};if(!game.t0&&!game.T)game.t0=performance.now();game.order=game.order.filter(o=>o.g!==p.g).concat(p.g.pieces);cv.style.cursor='grabbing'}
  else pan={id:e.pointerId,q,vx:view.x,vy:view.y};
  dirty=true});
cv.addEventListener('pointermove',e=>{hover=pos(e);if(!ptrs.has(e.pointerId))return;const q=pos(e);ptrs.set(e.pointerId,q);
  if(pinch&&ptrs.size===2){const[a,b]=[...ptrs.values()],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},s=clampS(pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d);
    view={s,x:m.x-pinch.w.x*s,y:m.y-pinch.w.y*s};dirty=true;return}
  if(drag&&drag.id===e.pointerId){if(!drag.moved){if(Math.hypot(q.x-drag.q.x,q.y-drag.q.y)<8)return;drag.moved=true;drag.g.spin=null}const w=toW(q);shift(drag.g,w.x-drag.w.x,w.y-drag.w.y);drag.w=w;dirty=true}
  else if(pan&&pan.id===e.pointerId){view.x=pan.vx+q.x-pan.q.x;view.y=pan.vy+q.y-pan.q.y;dirty=true}});
const up=e=>{if(!ptrs.delete(e.pointerId))return;
  if(drag&&drag.id===e.pointerId){const g=drag.g,tap=!drag.moved&&e.type==='pointerup';drag=null;if(tap)turn(g,1);else drop(g);cv.style.cursor=''}
  if(pan&&pan.id===e.pointerId)pan=null;if(ptrs.size<2)pinch=null;dirty=true};
cv.addEventListener('pointerleave',()=>{hover=null});
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='r'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!game||!game.rotate||game.done||game.held!==null||!$('setup').hidden||$('player').hidden)return;
  const d=e.shiftKey?-1:1;if(drag){drag.moved=true;turn(drag.g,d,drag.w)}else if(hover){const p=pick(toW(hover));if(p)turn(p.g,d)}});
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(!game)return;e.preventDefault();const q=pos(e),w=toW(q),s=clampS(view.s*Math.exp(-e.deltaY*.0015));
  view={s,x:q.x-w.x*s,y:q.y-w.y*s};dirty=true},{passive:false});

function openSetup(){hideWin();$('preview').hidden=!!(game&&!game.done&&game.help==='none');$('setup').hidden=false;$('bCancel').hidden=!game;disarm();showPreview();
  const s=game?null:saved();$('saved').hidden=!s;if(s)$('savedTxt').textContent=s.puzzle===cur.id?`You are partway through this one: ${s.placed} of ${s.pieces} placed, ${fmt(s.ms/1000)} on the clock.`:`"${hooks.solo.title()}" is still on pause, with ${s.placed} of ${s.pieces} placed. It is one puzzle at a time, so finish that one first, or start this one and give it up.`;$('bCont').textContent=s&&s.puzzle!==cur.id?'Go back to that one':'Continue'}
let winT=0;
function zoomBoard(){const b=cv.getBoundingClientRect(),g=game;if(!g)return;const s=Math.min(b.width/(g.PW*1.06),b.height/(g.PH*1.06));view={s,x:b.width/2-(g.ox+g.PW/2)*s,y:b.height/2-(g.oy+g.PH/2)*s};dirty=true}
function showWin(){zoomBoard();clearTimeout(winT);$('winMini').hidden=true;$('win').hidden=false;winT=setTimeout(miniWin,5000)}
function miniWin(){clearTimeout(winT);if($('win').hidden&&!$('winMini').hidden)return;$('win').hidden=true;if(game&&game.done){$('miniTxt').textContent='\u2713 Solved: '+$('stats').textContent.replace(/^\d+ \/ (\d+) placed/,'$1 pieces');$('winMini').hidden=false}}
function hideWin(){clearTimeout(winT);$('win').hidden=true;$('winMini').hidden=true}
$('bWinX').onclick=miniWin;$('bAgain2').onclick=()=>{hideWin();startGame(false)};
cv.addEventListener('pointerdown',()=>{if(!$('win').hidden)miniWin()},true);
function showCard(){clearTimeout(winT);$('winMini').hidden=true;$('win').hidden=false}
$('bMiniDl').onclick=showCard;
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
async function solvedCanvas(){
  const g=game;let el=g.srcEl,cr=g.crop;
  if(g.print){try{const im=await loadImg(g.print),fx=im.naturalWidth/g.sw,fy=im.naturalHeight/g.sh;el=im;cr={x:cr.x*fx,y:cr.y*fy,w:cr.w*fx,h:cr.h*fy}}catch(e){}}
  const sc=Math.min(1,6000/cr.w),W=Math.round(cr.w*sc),H=Math.round(cr.h*sc),c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');x.drawImage(el,cr.x,cr.y,cr.w,cr.h,0,0,W,H);return c}
async function keepsakeCanvas(){
  const g=game,img=await solvedCanvas(),W=img.width,H=img.height,band=Math.round(Math.max(W,H)*0.1),c=document.createElement('canvas');
  c.width=W;c.height=H+band;const x=c.getContext('2d');x.drawImage(img,0,0);
  const k=W/g.PW,lw=Math.max(W,H)/1100/k;x.save();x.scale(k,k);x.lineJoin='round';
  for(const p of g.pieces){x.save();x.translate(p.c*g.cw,p.r*g.ch);x.lineWidth=lw*1.6;x.strokeStyle='rgba(0,0,0,.35)';x.stroke(p.path);x.translate(-lw*.6,-lw*.6);x.lineWidth=lw;x.strokeStyle='rgba(255,255,255,.45)';x.stroke(p.path);x.restore()}
  x.restore();
  x.fillStyle='#123f3a';x.fillRect(0,H,W,band);
  const pad=band*.32,t=g.t0?(g.t1-g.t0)/1000:0,date=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  x.textBaseline='alphabetic';x.textAlign='right';x.fillStyle='#e8a33a';x.font=`600 ${band*.26}px Park, sans-serif`;x.fillText('Stuart Memories',W-pad,H+band*.47);
  const rw=x.measureText('Stuart Memories').width;x.fillStyle='#b9d2cc';x.font=`600 ${band*.14}px Park, sans-serif`;
  const rw2=rw,avail=W-rw2-pad*3;
  x.textAlign='left';x.fillStyle='#f2f8f6';const title=g.title||'My puzzle';let fs=band*.3;do{x.font=`600 ${fs}px Park, sans-serif`;fs-=2}while(x.measureText(title).width>avail&&fs>10);x.fillText(title,pad,H+band*.47);
  const line=[g.place,'Solved in '+fmt(t),hooks.describe({pieces:g.pieces.length,rotate:g.rotate,shape:g.setS,help:g.help}),date].filter(Boolean).join('  ·  ');fs=band*.17;do{x.font=`600 ${fs}px Park, sans-serif`;fs-=1}while(x.measureText(line).width>avail&&fs>8);x.fillStyle='#b9d2cc';x.fillText(line,pad,H+band*.75);
  return c}
function saveCanvas(c,name){return new Promise(ok=>c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);ok()},'image/jpeg',.93))}
async function dl(btn,make,suffix){if(!game||!game.done)return;clearTimeout(winT);const t=btn.textContent;btn.textContent='Preparing…';btn.disabled=true;
  try{await saveCanvas(await make(),`Stuart_Memories_${(game.title||'puzzle').replace(/[^\w]+/g,'_').slice(0,40)}_${suffix}.jpg`)}catch(e){$('winTxt').textContent='Sorry, the download didn’t work in this browser.'}btn.textContent=t;btn.disabled=false}
$('bDlPhoto').onclick=e=>dl(e.currentTarget,solvedCanvas,'photo');
$('bDlKeep').onclick=e=>dl(e.currentTarget,keepsakeCanvas,'keepsake');
$('bStart').onclick=fresh;$('bCont').onclick=cont;$('bPause').onclick=()=>live()?pause():tip('The clock starts with your first move');$('bResume').onclick=resume;$('bLeave').onclick=()=>hooks.exit();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});addEventListener('pagehide',()=>keep(true));
$('bBrag').onclick=$('bMiniShare').onclick=challenge;
for(const id of['bBack','bBack2','bMore'])$(id).onclick=()=>hooks.exit();
$('bTeam').onclick=async()=>{if(!src||$('bTeam').disabled)return;$('bTeam').disabled=true;try{await hooks.team(layout())}catch(e){console.error(e);$('err').textContent='The shared table could not be set up. Check your connection and try again.'}$('bTeam').disabled=false};
$('bInvite').onclick=()=>game&&game.T&&hooks.invite(game.T.d);
/* a new shared table: where every piece starts, worked out once so everyone gets the same one */
function layout(){const seed=Math.floor(Math.random()*2**31),keep=game;startGame({d:{seed,done:0},plan:true});const G=game;game=keep;return{seed,...G.plan,set:+st.count,shape:st.shape,rotate:st.rotate==='on',help:st.help,pieces:G.pieces.length}}
$('bCancel').onclick=()=>{$('setup').hidden=true;if(game&&game.v)$('vhold').replaceChildren(game.v);if(game&&game.done)miniWin()};
$('bNew').onclick=openSetup;
$('bAgain').onclick=()=>startGame(false);
$('bHint').onclick=()=>{if(game&&!game.done)showHint(!hint)};$('bLid').onclick=()=>{if(game&&!game.done)showLid($('lid').hidden)};
$('bScatter').onclick=scatter;$('bFit').onclick=()=>game&&fit();
let nudge=0,ticked=0;
function tick(){requestAnimationFrame(tick);if($('player').hidden)return;
  const now=performance.now(),gap=now-ticked;
  const G=game;
  /* the computer slept without telling the page: the clock stops where it was last seen running */
  if(gap>30000&&ticked&&live()&&G.held===null){drag=null;G.held=Math.max(0,ticked-G.t0);stopped()}ticked=now;
  if(G){
    if(G.unsaved&&live()&&G.held===null&&!drag&&now-(G.wrote||0)>1000){G.wrote=now;keep(now-(G.sentAt||0)>60000)}
    if(G.v){if(G.v.paused&&G.held===null&&!document.hidden&&now-nudge>1000){nudge=now;G.v.play().catch(()=>{})}if(G.v.readyState>=2&&G.v.currentTime!==G.vt){G.vt=G.v.currentTime;G.paint();dirty=true}}
    if(G.rotate&&!G.done)for(const p of G.pieces){const g=p.g;if(p.locked||g.pieces[0]!==p)continue;
      if(g.spin){dirty=true;if(now-g.spin.t>=SPIN){g.spin=null;if(!drag||drag.g!==g)drop(g)}}
      if(g.wig){dirty=true;if(now-g.wig>=WIG)g.wig=0}}
    if(G.T&&!G.done){for(const g of G.grps.values())if(g.glide){dirty=true;if(now-g.glide.t>=GLIDE)g.glide=null}if(now-(G.beat||0)>2000){G.beat=now;seats();dirty=true}}
    if(G.flashes.length){G.flashes=G.flashes.filter(f=>now-f.t<500);dirty=true}
    const sec=G.T?(G.done?-2:Math.floor(G.T.secs())):G.t0&&!G.done?Math.floor(secs(G)):-2;if(sec!==lastSec){lastSec=sec;stats()}
  }
  if(dirty){dirty=false;draw()}}

resize();requestAnimationFrame(tick);
window.Player={open:openPuzzle,join(p,url,T,h){hooks=h;cur=p;src=null;game=null;dirty=true;$('stats').hidden=$('tools').hidden=true;hideWin();const d=T.d;Object.assign(st,{count:String(d.set),shape:d.shape,rotate:d.rotate?'on':'off',help:d.help});$('setup').hidden=false;$('setupTitle').textContent=p.title;$('setupText').textContent='Pulling up a chair…';$('preview').replaceChildren();$('preview').hidden=true;$('setup').classList.add('joining');
  const go=s=>{if(cur!==p||src)return;src=s;$('setup').classList.remove('joining');startGame(T);T.open()},bad=()=>{if(cur===p)$('err').textContent='That picture did not open. Go back and try again.'};$('err').textContent='';
  if(p.clip){const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.onloadeddata=()=>go({kind:'video',el:v,w:v.videoWidth,h:v.videoHeight});v.onerror=bad;$('vhold').replaceChildren(v);v.src=p.clip;v.play().catch(()=>{})}else{const im=new Image();im.onload=()=>go({kind:'image',el:im,w:im.naturalWidth,h:im.naturalHeight});im.onerror=bad;im.src=url}},
sync(){if(game&&game.T)sync()},tip,
close(){keep(true);auto=false;$('paused').hidden=true;if(game&&game.T)game.T.close();drag=pan=pinch=null;ptrs.clear();$('crew').hidden=true;$('setup').classList.remove('joining');for(const v of[game&&game.v,...$('player').querySelectorAll('video')])if(v){v.onerror=null;v.pause();v.removeAttribute('src');v.load();v.remove()}$('lid').hidden=true;hideWin();hideTip();game=src=cur=null;dirty=true},busy:()=>!!(game&&(game.T?game.T.saving():live()&&!keep(true)))};
if(window.STUART_TESTING)window.PZ={secs:()=>secs(game),snap,pause,game:()=>game,drop,view:()=>view};
}
