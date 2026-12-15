'use strict';

const root = document.documentElement;
const mode = document.getElementById('mode');
const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function labelTheme() {
  const next = root.dataset.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式';
  mode.setAttribute('aria-label', next);
  mode.title = next;
}

mode.hidden = false;
labelTheme();
mode.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  labelTheme();
  try {
    localStorage.setItem('beginningone-cloud', root.dataset.theme);
  } catch {
    // Theme switching still works when local storage is disabled.
  }
});

menu.hidden = false;
const menuOpen = () => menu.getAttribute('aria-expanded') === 'true';
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(!menuOpen()));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen()) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.top')) setMenu(false);
});
matchMedia('(max-width: 700px)').addEventListener('change', () => setMenu(false));

function syncNavigation() {
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  const marker = window.innerHeight * .33;
  let current = 0;
  sections.forEach((section, position) => {
    if (section.getBoundingClientRect().top <= marker) current = position;
  });
  if (atBottom) {
    const notesTop = document.getElementById('notes').getBoundingClientRect().top;
    const reading = ['#labels','#regression'].includes(location.hash) && document.querySelector(location.hash)?.open;
    current = reading || (location.hash === '#notes' && notesTop >= 0) ? 2 : 3;
  }
  links.forEach((link, position) => {
    if (position === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

for (const event of ['scroll', 'resize', 'hashchange', 'pageshow']) {
  window.addEventListener(event, syncNavigation, { passive: true });
}
document.querySelectorAll('details').forEach(note => note.addEventListener('toggle', syncNavigation));
syncNavigation();

// Same input pairs and full-batch update as BeginningOne/ML, 单变量线性回归.py.
const samples = [
  [4, 8], [3, 6], [3, 6], [4, 7], [2, 4],
  [2, 4], [0, 2], [1, 4], [2, 5], [5, 9],
  [1, 3], [2, 4], [5, 8], [1, 3], [3, 6]
];
const step = document.getElementById('step');
const fit = document.getElementById('fit');
const points = document.getElementById('points');
const yPixel = y => 175 - 16 * y;

for (const [x, y] of samples) {
  const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  point.setAttribute('cx', 32 + 64 * x);
  point.setAttribute('cy', yPixel(y));
  point.setAttribute('r', 4.5);
  points.append(point);
}

function renderFit() {
  let slope = 0;
  let intercept = 0;
  for (let i = 0; i < step.valueAsNumber; i++) {
    let slopeGradient = 0;
    let interceptGradient = 0;
    for (const [x, y] of samples) {
      const error = slope * x + intercept - y;
      slopeGradient += x * error;
      interceptGradient += error;
    }
    slope -= .1 * slopeGradient / samples.length;
    intercept -= .1 * interceptGradient / samples.length;
  }

  const sumSquares = samples.reduce((sum, [x, y]) => sum + (slope * x + intercept - y) ** 2, 0);
  fit.setAttribute('y1', yPixel(intercept));
  fit.setAttribute('y2', yPixel(5 * slope + intercept));
  document.getElementById('round').value = step.value;
  document.getElementById('loss').value = (sumSquares / (2 * samples.length)).toFixed(4);
  document.getElementById('equation').value = 'y = ' + slope.toFixed(3) + 'x + ' + intercept.toFixed(3);
}

step.addEventListener('input', renderFit);
renderFit();
document.getElementById('experiment').hidden = false;

document.querySelectorAll('.sky,.map-art,.tea-sky').forEach(el=>{
    el.prepend(document.querySelector('.world .sunlit').cloneNode(),document.querySelector('.world .starlit').cloneNode());
});
const still=document.querySelector('.still img');
document.querySelectorAll('.still:empty').forEach(el=>el.append(still.cloneNode()));

(() => {
  'use strict';
  const $ = (q, scope = document) => scope.querySelector(q);
  const all = (q, scope = document) => Array.from(scope.querySelectorAll(q));
  const html = document.documentElement;
  const stage = $('.stage');
  const friend = $('#friend');
  const mini = $('.mini');
  const speech = $('.speech');
  const dialog = $('#visit');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const night = () => html.dataset.theme === 'dark';
  const moodAt = {projects:'code', notes:'read', tea:'nap', path:'laugh', map:'wink', card:'love'};
  const getSaved = key => { try { return localStorage.getItem('cloud-' + key); } catch { return null; } };
  const save = (key,value) => { try { localStorage.setItem('cloud-' + key, value); } catch {} };
  const played = new Set((getSaved('places') || '').split(',').filter(p => ['card','tea','notes','projects','path'].includes(p)));
  let sleeping = false, idleTimer, speechTimer, action = '', hot = '', sequence = 0;
  function expression() {
    const open = dialog.open ? dialog.dataset.page : '';
    const mood = action || moodAt[open] || moodAt[hot] || (night() && hot !== 'hello' ? 'night' : sleeping ? 'nap' : '');
    friend.dataset.mood = mood;
    const section = $('nav [aria-current]')?.hash || '#home';
    mini.dataset.mood = section === '#home' ? mood : ({'#projects':'code','#notes':'read','#about':'wink'}[section] || '');
  }
  new MutationObserver(expression).observe($('#nav'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
  function wake() {
    if (sleeping) { sleeping = false; expression(); }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (!reduced.matches) { sleeping = true; expression(); } },28000);
  }
  let lastMove=0;
  window.addEventListener('pointermove',()=>{if(performance.now()-lastMove>400||sleeping){wake();lastMove=performance.now();}},{passive:true});
  document.addEventListener('keydown',wake);
  document.addEventListener('pointerdown',wake,{passive:true});
  wake();
  function spark() {
    if (reduced.matches) return;
    const tray = $('.confetti');
    tray.replaceChildren();
    for(let i=0;i<14;i++){
      const star=document.createElement('i');
      const t=i*Math.PI*2/14;
      const r=19+Math.random()*6;
      star.style.setProperty('--x', Math.cos(t)*r+'cqw');
      star.style.setProperty('--y', Math.sin(t)*r*.84+'cqw');
      star.style.setProperty('--particle',['#fbb721','#ff7254','#289985','#9175f2'][i%4]);
      star.addEventListener('animationend',()=>star.remove(),{once:true});
      tray.append(star);
    }
    $('.pal',friend).animate([{transform:'translateY(0)'},{transform:'translateY(-10px) rotate(-7deg)',offset:.35},{transform:'translateY(0)'}],{duration:540,easing:'ease-out'});
  }
  function silence() {
    clearTimeout(speechTimer);
    action = '';
    stage.classList.remove('talking');
    speech.textContent = '';
  }
  function say(gesture, words) {
    silence();
    action=gesture;
    speech.textContent=words;
    stage.classList.add('talking');
    expression();
    speechTimer=setTimeout(()=>{silence();expression();},3400);
  }
  const lines = [
    ['laugh','你好呀，我叫朝朝！'], ['code','点电脑，来做实验。'], ['read','蓝皮书里有小实验。'],
    ['love','喜欢这里的山吗？'], ['nap','去茶亭听一曲吧。'], ['wink','点一下朱印，有我的名片。']
  ];
  function greet(){
    wake();
    const line=lines[sequence % lines.length];
    if (night() && sequence % lines.length === 0) say('wink','嘘，星星还醒着。');
    else say(...line);
    sequence++;
    spark();
  }
  all('.hot,.hint,.stamp,.tour').forEach(el=>{
    const hover=()=>{ hot=el.dataset.go; stage.dataset.point=hot; expression(); };
    const leave=()=>{ if(hot===el.dataset.go){hot='';stage.dataset.point='';expression();} };
    el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hover();});
    el.addEventListener('pointerleave',leave);
    el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))hover();});
    el.addEventListener('blur',leave);
  });
  $('#mode').addEventListener('click',()=>{
    sequence=0;
    if(scrollY < stage.offsetHeight*.76) say(night()?'night':'laugh',night()?'晚安，明天见。':'早呀，太阳出来啦！');
    else { silence(); expression(); }
  });
  expression();

  // The bookmark remembers the season and which places were visited, locally.
  function season(value){
    if(!['spring','summer','autumn','winter'].includes(value))value='summer';
    html.dataset.season=value;
    $('#season-name').textContent=({spring:'春 · 飞花',summer:'夏 · 流萤',autumn:'秋 · 落叶',winter:'冬 · 听雪'})[value];
    all('.seasons button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.season===value));
  }
  season(getSaved('season') || 'summer');
  function mark(){
    all('.pin').forEach(btn=>{
      const done=played.has(btn.dataset.go);
      btn.classList.toggle('done',done);
      btn.setAttribute('aria-label',btn.textContent+(done?'，已到访':''));
    });
    $('#stamp-count').textContent = played.size===5?'已游遍五处':'已到访 '+played.size+' / 5 处';
    $('.map-pal').classList.toggle('complete',played.size===5);
  }
  all('[data-shift]').forEach(btn=>btn.addEventListener('click',()=>{
    const values=['spring','summer','autumn','winter'];
    const s=values[(values.indexOf(html.dataset.season)+Number(btn.dataset.shift)+4)%4];
    season(s);save('season',s);
  }));
  function visit(name,source){
    const page=$('#place-'+name);
    if(!page)return;
    silence();hot='';stage.dataset.point='';
    if(name!=='tea') stopMusic(); else if($('#ambience').getAttribute('aria-pressed')==='true')$('#ambience').click();
    if(name!=='map') played.add(name);
    save('places',Array.from(played).join(','));
    mark();
    all('.page',dialog).forEach(p=>p.hidden=p!==page);
    $('.back-map').hidden=name==='map';
    $('.dots').hidden=name!=='map';
    $('.copy-msg').textContent='';
    $('#place-title').textContent=page.dataset.title;
    dialog.dataset.page=name;
    const already=dialog.open;
    if(!already){
      const rect=source?.getBoundingClientRect();
      const pivot=rect?((rect.x+rect.width/2)/innerWidth*100)+'% '+((rect.y+rect.height/2)/innerHeight*100)+'%':'center';
      dialog.style.setProperty('--pivot',pivot);
      dialog.showModal();
    }
    dialog.scrollTop=0;
    if(already) (name==='map'?$('.exit'):$('.back-map')).focus({preventScroll:true});
    expression();
  }
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  $('.exit').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{stopMusic();expression();});
  all('[data-go]').forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.dataset.go==='hello')greet();
    else visit(btn.dataset.go,btn);
  }));
  all('.seasons button').forEach(btn=>btn.addEventListener('click',()=>{
    const next=btn.dataset.season;
    save('season',next);season(next);
    if(!reduced.matches) $('.map-pal').animate([{transform:'translateY(0)'},{transform:'translateY(-9px) rotate(-8deg)'},{transform:'translateY(0)'}],{duration:440});
  }));
  // Link each desk file to the canonical project and the activity on this page.
  const fileBtns=all('.files button');
  let selected=0;
  function select(i){
    selected=i;
    fileBtns.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    const project=all('.project')[i];
    $('.file-detail h3').textContent=$('h3',project).textContent;
    $('.file-detail p').textContent=$('p',project).textContent;
    $('.file-detail a').href=project.href;
    $('#launch').textContent=['试试分类','动手拟合','切换山间四季'][i];
  }
  fileBtns.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  select(0);
  function readNote(id,experiment=false){
    const note=$('#'+id);
    note.open=true;
    if(dialog.open)dialog.close();
    if(location.hash!=='#'+id)location.hash=id;
    requestAnimationFrame(()=>{
      const region=experiment?$(id==='labels'?'.pair':'#experiment',note):note;
      region.style.scrollMarginTop='16px';
      const focusTarget=experiment?$(id==='labels'?'.phrases button':'#step',note):$('summary',note);
      focusTarget.focus({preventScroll:true});
      region.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
      syncNavigation();
    });
  }
  $('#launch').addEventListener('click',e=>{
    if(selected===2)visit('map',e.currentTarget);
    else readNote(selected===0?'labels':'regression',true);
  });
  all('[data-read]').forEach(btn=>btn.addEventListener('click',()=>readNote(btn.dataset.read)));
  function openHash(){
    if(['#labels','#regression'].includes(location.hash)) $(location.hash).open=true;
  }
  addEventListener('hashchange',openHash);openHash();
  all('.phrases button').forEach(b=>b.addEventListener('click',()=>{
    b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
    const words=all('.phrases button[aria-pressed=true]').map(el=>el.dataset.word);
    $('.pair output').textContent=words.length?'选中的标签　'+words.join(' · '):'点亮一句或多句，看看对应的标签。';
  }));
  $('#copy').addEventListener('click',async()=>{
    const url=$('.card-links a').href;
    try { await navigator.clipboard.writeText(url); $('.copy-msg').textContent='已复制 GitHub 主页链接。'; }
    catch { const msg=$('.copy-msg');msg.textContent=url;const r=document.createRange();r.selectNodeContents(msg);window.getSelection().removeAllRanges();window.getSelection().addRange(r); }
  });

  // Each bell is synthesized at the moment of the user's action.
  let ac, output, playing=false, timers=[];
  const bells=all('[data-note]');
  const listen=$('#listen');
  function initAudio(){
    try {
      if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended') ac.resume().catch(soundError);
      if(!output){output=ac.createGain();output.gain.value=.65;output.connect(ac.destination);}
      return true;
    } catch {soundError();return false;}
  }
  function soundError(){stopMusic();$('#sound-tip').textContent='这个浏览器暂时无法播放风铃。';}
  function strike(i){
    const now=ac.currentTime, f=[293.66,329.63,369.99,440,493.88][i];
    [[1,.18],[2,.044],[3.005,.016]].forEach(([partial,vol])=>{
      const osc=ac.createOscillator(), env=ac.createGain();
      osc.type='sine';osc.frequency.value=f*partial;
      env.gain.setValueAtTime(0,now);
      env.gain.linearRampToValueAtTime(vol,now+.013);
      env.gain.exponentialRampToValueAtTime(.0001,now+1.95/Math.sqrt(partial));
      osc.connect(env);env.connect(output);osc.start(now);osc.stop(now+2);
      osc.onended=()=>{osc.disconnect();env.disconnect();};
    });
    const b=bells[i];
    b.classList.add('struck');
    $('.tea-pal .avatar').dataset.mood=['wink','laugh','love','wink','laugh'][i];
    clearTimeout(b.release);
    b.release=setTimeout(()=>{b.classList.remove('struck');if(!$('.struck'))$('.tea-pal .avatar').dataset.mood='nap';},280);
  }
  function stopMusic(){
    timers.forEach(clearTimeout);timers=[];playing=false;listen.textContent='听一曲山风';
    if(output){
      const old=output;output=null;
      old.gain.setTargetAtTime(0,ac.currentTime,.018);
      setTimeout(()=>old.disconnect(),150);
    }
    bells.forEach(b=>{clearTimeout(b.release);b.classList.remove('struck');});
    $('.tea-pal .avatar').dataset.mood='nap';
  }
  function playOne(i){if(playing)stopMusic();if(initAudio())strike(i);}
  bells.forEach((b,i)=>b.addEventListener('click',()=>playOne(i)));
  dialog.addEventListener('keydown',e=>{
    if(dialog.open&&dialog.dataset.page==='tea'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-5]$/.test(e.key))playOne(Number(e.key)-1);
  });
  listen.addEventListener('click',()=>{
    if(playing){stopMusic();return;}
    if(!initAudio())return;
    playing=true;listen.textContent='停止播放';
    const song=[0,2,3,null,4,3,2,null,1,2,0,null,1,null,null,null,2,3,4,null,3,2,1,2,0];
    song.forEach((pitch,i)=>{if(pitch!==null)timers.push(setTimeout(()=>strike(pitch),i*325));});
    timers.push(setTimeout(stopMusic,song.length*325+1620));
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMusic();});
})();

// A tiny indexed mesh renderer for Zhaozhao. All coordinates are model space.
(() => {
 const box=document.querySelector('.meet'), canvas=document.querySelector('#orb'), hero=document.querySelector('.hero');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});
 if (!gl) return;
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 tint;
 layout(location=3) in float kind;
 uniform vec3 camera;
 uniform float bounce;
 out vec3 local,normal,base;
 flat out int material;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
    vec3 p=pos,n=norm;
    local=pos;material=int(kind);base=tint;
    if(material==3){float a=bounce*.33;p.xy=rot(a)*(p.xy-vec2(.62,-.57))+vec2(.62,-.57);n.xy=rot(a)*n.xy;}
    if(material==4){p.y+=bounce*.24;}
    p.xz=rot(-camera.x)*p.xz; n.xz=rot(-camera.x)*n.xz;
    p.yz=rot(camera.y)*p.yz; n.yz=rot(camera.y)*n.yz;
    p.xy=rot(camera.z)*p.xy; n.xy=rot(camera.z)*n.xy;
    normal=n;gl_Position=vec4(p.xy/1.7,-p.z*.34,1.-p.z*.052);
 }`;
 const fragment=`#version 300 es
 precision highp float;
 in vec3 local,normal,base;
 flat in int material;
 uniform float blink,night;
 uniform int mood;
 out vec4 pixel;
 float aa(float v){return 1.-smoothstep(-.008,.008,v);}
 float disk(vec2 p,float r){return aa(length(p)-r);}
 float lineSegment(vec2 p,vec2 a,vec2 b){vec2 u=b-a;return length(p-a-u*clamp(dot(p-a,u)/dot(u,u),0.,1.));}
 void main(){
   vec3 n=normalize(normal);
   vec3 key=normalize(vec3(-.75,1.,.45)),h=normalize(key+vec3(0.,0.,1.));
   float k=dot(n,key), edge=pow(1.-max(n.z,0.),2.4);
   float light=clamp(.48+.53*k,0.,1.);
   float lobe=max(dot(h,n),0.);
   float gloss=pow(lobe,40.);
   vec3 col=base*mix(vec3(.96,.60,.38),vec3(1.12,1.08,1.06),light);
   if(material==0 || material==4){
     col=mix(vec3(1.,.56,.073),vec3(1.,.89,.33),light);
     col+=vec3(.085,.09,.15)*pow(lobe,9.);
     col+=vec3(.02,.075,.09)*smoothstep(-.8,.7,-n.x);
     col+=vec3(.03,.05,.12)*gloss;
     col=mix(col,vec3(1.,.78,.24),night*.08);
   }
   if(material==1){
     float ao=smoothstep(.86,1.24,length(local.xy));
     col*=mix(vec3(.91,.56,.23),vec3(1.),ao);
     col+=vec3(.29,.21,.11)*pow(lobe,13.);
   }
   if(material==2||material==3){
     col=base*(.48+light*.59)+vec3(1.,.98,.79)*(.2*pow(lobe,12.)+.54*pow(lobe,70.));
     col+=vec3(.22,.17,.08)*pow(max(dot(n,normalize(vec3(.45,-1.,.75))),0.),20.);
   }
   col+=vec3(1.,.92,.59)*(edge*.58+.60*pow(max(dot(n,normalize(vec3(-.94,.7,-.04))),0.),6.));
   if(material==0 && local.z>0.){
     vec2 p=local.xy, q=vec2(abs(p.x),p.y);
     vec2 blush=(q-vec2(.52,-.105))/vec2(.23,.127);
     col=mix(col,vec3(1.,.36,.22),.83*exp(-dot(blush,blush)*1.5));
     vec3 brown=vec3(.20,.074,.018);
     vec2 eye=q-vec2(.338,.084);
     float shut=max(blink,mood==1||mood==3||(mood==2&&p.x<0.)?1.:0.);
     if(mood==4){
       vec2 s=eye;s.y-=.057*sqrt(abs(s.x)*10.);
       col=mix(col,vec3(.83,.09,.037),aa(length(s*vec2(.84,1.))-.103));
     }else if(shut>.86){
       float curve=(mood==3?-1.:1.)*(.03-4.35*eye.x*eye.x);
       col=mix(col,brown,aa(length(vec2(max(abs(eye.x)-.092,0.),eye.y-curve))-.026));
     }else{
       vec2 d=eye/vec2(.085,.139*(1.-shut*.91));
       float len=length(d);
       vec3 e=vec3(.107,.054,.025)+vec3(.39,.192,.056)*pow(max(0.,-d.y),3.);
       e+=.105*pow(max(0.,d.y),2.);
       vec2 g=d-vec2(p.x<0.?.27:-.27,.42);
       e=mix(e,vec3(1.,.99,.96),1.-smoothstep(.19,.3,length(g)));
       e+=vec3(.7)*(1.-smoothstep(.01,.21,length(d-vec2(-.36,-.33))));
       col*=1.-.16*exp(-abs(len-1.)*2.);
       col=mix(col,e,1.-smoothstep(.93,1.06,len));
     }
     vec2 m=p-vec2(0.,-.149);
     if(mood==1||mood==4){
       float v=max(m.y-.325*m.x*m.x,length(m*vec2(1.,.93))-.194);
       vec3 inside=mix(vec3(.26,.047,.018),vec3(1.,.38,.31),disk(m+vec2(.016,.243),.134));
       col=mix(col,inside,aa(v));
     }else if(mood==3){
       col=mix(col,brown,aa(length(m*vec2(1.19,1.))-.062));
     }else{
       float cx=clamp(m.x,-.178,.178);
       float f=length(m-vec2(cx,2.75*cx*cx-.09))-.024;
       col+=vec3(.055)*exp(-abs(f)*60.);
       col=mix(col,brown,aa(f));
     }
   }
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
   pixel=vec4(col+(grain-.5)*.012,1.);
 }`;
 function compile(kind,src){
   const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   return shader;
 }
 const program=gl.createProgram();
 gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const pos=[],indices=[],ranges={},tau=2*Math.PI,S=Math.sin,C=Math.cos;
 const gold=[1,.655,.082],amber=[1,.485,.045],rubber=[.105,.145,.15],brass=[.91,.62,.2],jade=[.095,.56,.44],red=[.91,.166,.065],milk=[1,.94,.78];
 function mesh(m,n,fn,color,kind){
   let offset=pos.length/10;
   for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
     pos.push(...fn(i/m,j/n),...color,kind);
     if(i<m && j<n){const a=offset+i*(n+1)+j,b=a+n+1;indices.push(a,b,a+1,a+1,b,b+1);}
   }
 }
 function ball(x,y,z,w,h,d,color=gold,type=1,roll=0,count=14){
   const c=C(roll),s=S(roll);
   mesh(count,2*count,(u,v)=>{
     const a=u*Math.PI,b=v*tau,X=S(a)*C(b),Y=C(a),Z=S(a)*S(b);
     return [x+w*X*c-h*Y*s,y+w*X*s+h*Y*c,z+d*Z,X*c/w-Y*s/h,X*s/w+Y*c/h,Z/d];
   },color,type);
 }
 function ring(x,y,z,r,t,color,from=0,to=tau,type=2){
   mesh(60,10,(u,v)=>{
     const a=from+u*(to-from),b=v*tau,R=r+t*C(b);
     return [x+R*C(a),y+R*S(a),z+t*S(b),C(a)*C(b),S(a)*C(b),S(b)];
   },color,type);
 }
 function batch(name,fn){let at=indices.length;fn();ranges[name]=[indices.length-at,at*4];}
 batch('body',()=>{
   for(let i=0;i<12;i++){
     const a=tau*i/12+.095;
     ball(1.11*C(a),1.11*S(a),-.065,i%2?.246:.292,.154,.162,i%2?amber:gold,1,a);
   }
   ball(0,0,0,.993,.98,.918,gold,0,0,36);
   ball(-.79,-.394,.49,.134,.209,.16,milk,4,-.72);
   ball(.78,-.416,.48,.134,.206,.16,milk,4,.76);
   // Cinnabar cord, green jade bi and a little silk tassel
   ball(.62,-.706,.581,.023,.175,.025,red,3,.06);
   ball(.62,-.859,.59,.062,.06,.06,brass,3);
   ring(.62,-1.016,.595,.117,.049,jade,0,tau,3);
   ball(.62,-1.183,.59,.047,.06,.054,red,3);
   ball(.62,-1.235,.59,.052,.029,.053,brass,3);
   for(let j=-2;j<=2;j++)ball(.62+j*.035,-1.335,.592,.025,.102,.025,red,3,j*.17,10);
 });
 batch('read',()=>{
   for(const i of [-1,1]){
     ring(.334*i,.074,.92,.244,.022,rubber);
     ball(.749*i,.093,.64,.18,.02,.318,brass,2,.08);
   }
   ring(0,.043,.944,.1,.021,rubber,.24,Math.PI-.24);
 });
 batch('code',()=>{
   ring(0,0,.148,1.078,.058,rubber,0,Math.PI);
   ring(0,0,.175,1.139,.036,jade,0,Math.PI);
   for(let i of [-1,1]){
     ball(i*1.,.048,.24,.146,.324,.27,rubber,2);
     ball(i*1.076,.053,.326,.136,.266,.245,jade,2);
     ball(i*1.13,.053,.441,.081,.181,.097,brass,2);
   }
 });
 batch('cap',()=>{
   ball(.18,.877,.25,.894,.418,.61,[.17,.315,.492],2,-.19);
   ball(.877,.807,.13,.395,.181,.26,[.17,.315,.492],2,-.77);
   ball(1.144,.551,.254,.147,.146,.148,milk,2);
   ball(.03,.682,.522,.91,.119,.278,milk,2,-.18);
   ball(.4,.953,.81,.085,.087,.075,brass,2);
 });
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pos),gl.STATIC_DRAW);
 const idx=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices),gl.STATIC_DRAW);
 [0,1,2,3].forEach(i=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12);});
 gl.enable(gl.DEPTH_TEST);
 const loc=name=>gl.getUniformLocation(program,name);
 const camera=loc('camera'),bouncing=loc('bounce'),blinking=loc('blink'),mood=loc('mood'),night=loc('night');
 function draw(part){gl.drawElements(gl.TRIANGLES,ranges[part][0],gl.UNSIGNED_INT,ranges[part][1]);}
 let x=-.12,y=.03,tx=x,ty=y,spinTime=-5000,clock=0,visible=true,started=false;
 const modal=document.querySelector('#visit');
 const friend=document.querySelector('#friend');
 function frame(t){
   if(!visible||document.hidden)return;
   if(!motion.matches && t-clock<(t-spinTime<1200?32:48))return;
   clock=t;
   const still=motion.matches, age=(t-spinTime)*.001;
   const turning=(!still&&age<.87)?tau*(.5-.5*C(age/.87*Math.PI)):0;
   x+=(tx-x)*.22;y+=(ty-y)*.22;
   const k=still?0:t*.001, bob=S(k*1.99), act=friend.dataset.mood || '';
   const wave=still?0:Math.exp(-age*2.7)*S(age*14);
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform3f(camera,(still?-.12:x)+turning+.018*bob,still?0:y,-.075+.048*S(k*1.72)+wave*.22);
   gl.uniform1f(bouncing,.17*S(k*2.22)+wave);
   gl.uniform1f(blinking,Math.pow(Math.max(0,C(k*1.7+1.6)),240.));
   gl.uniform1f(night,document.documentElement.dataset.theme==='dark'?1:0);
   gl.uniform1i(mood,({laugh:1,wink:2,nap:3,night:3,love:4})[act]||0);
   draw('body');
   if(act==='read'||act==='code')draw(act);
   if(act==='night')draw('cap');
   if(!started){box.classList.add('rendered');started=true;}
 }
 let req=0;
 function animate(t){req=0;if(modal.open)return;frame(t);if(!motion.matches && visible&&!document.hidden)req=requestAnimationFrame(animate);}
 function invalidate(){if(!req)req=requestAnimationFrame(animate);}
 function resize(){
   const size=Math.max(152,Math.min(410,Math.round(box.clientWidth*Math.min(devicePixelRatio*1.42,2))));
   if(canvas.width!==size){canvas.width=size;canvas.height=size;}
   clock=0;invalidate();
 }
 new ResizeObserver(resize).observe(box);resize();
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)invalidate();},{rootMargin:'60px'}).observe(box);
 new MutationObserver(invalidate).observe(friend,{attributes:true,attributeFilter:['data-mood']});
 modal.addEventListener('close',invalidate);
 document.addEventListener('visibilitychange',invalidate);motion.addEventListener('change',invalidate);
 canvas.addEventListener('webglcontextlost',()=>box.classList.remove('rendered'));
 window.addEventListener('pointermove',e=>{
   if(!visible||motion.matches||e.pointerType==='touch')return;
   let b=box.getBoundingClientRect(),offX=e.clientX-b.x-b.width/2,offY=e.clientY-b.y-b.height/2;
   tx=.47*Math.tanh(offX/370);ty=.36*Math.tanh(offY/320);
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{tx=-.12;ty=.03;});
 box.addEventListener('click',()=>{spinTime=performance.now();invalidate();});
})();

(() => {
  const root=document.documentElement, hero=document.querySelector('.hero');
  const topbar=document.querySelector('.top'), view=document.querySelector('#weather');
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const ctx=view.getContext('2d');
  // A field of airborne petals, fireflies, leaves or snowflakes, projected at varying depths.
  let W=1,H=1,px=0,py=0,cx=0,cy=0,raf=0,visible=true,last=0;
  const motes=Array.from({length:102},(_,i)=>({x:Math.random(),y:Math.random(),z:1+Math.random()*3,phase:Math.random()*Math.PI*2,s:.5+Math.random()}));
  const petal=new Path2D('M0 0C-8-7-4-14 0-16Q2-12 3-16C8-12 9-3 0 0Z');
  const leaf=new Path2D('M0 2 3-3 8-5 5-7 9-13 4-11 1-19-2-10-9-14-5-7-8-5-2-3Z');
  const glow=ctx.createRadialGradient(0,0,0,0,0,8);
  glow.addColorStop(0,'#fffdd6');glow.addColorStop(.18,'#ffe28acd');glow.addColorStop(.47,'#ffc64259');glow.addColorStop(1,'#ffde4300');
  function resize(){
    W=hero.clientWidth;H=hero.clientHeight;
    const scale=Math.min(1,900/W);
    view.width=W*scale;view.height=H*scale;
    ctx.setTransform(scale,0,0,scale,0,0);schedule();
  }
  function render(ms){
    raf=0;
    if(!visible||document.hidden||document.querySelector('#visit').open)return;
    if(motion.matches){ctx.clearRect(0,0,W,H);return;}
    schedule();
    if(ms-last<48)return;
    last=ms;cx+=(px-cx)*.063;cy+=(py-cy)*.063;
    const t=ms/1000,season=root.dataset.season,summer=season==='summer',snow=season==='winter',fall=season==='autumn';
    ctx.clearRect(0,0,W,H);
    let count=Math.min(motes.length,Math.floor(W/12))*(summer||snow?1:.58);
    for(let i=0;i<count;i++){
      const m=motes[i],a=m.phase,depth=1/m.z,v=m.s*depth;
      let x=m.x*W+42*cx*depth, y=m.y*H+30*cy*depth;
      if(summer){x+=Math.cos(t*.44+a)*50*v;y=H*.25+y*.77+Math.sin(t*.65+a)*46*v;}
      else {y=((y+t*(snow?55:103)*v+25)%(H+40))-20;x=(x+Math.sin(t*v+a)*90*depth+t*v*34+W+30)%(W+60)-30;}
      if(x<.44*W&&y<.71*H&&y>H*.22&&W>700)continue;
      ctx.save();ctx.translate(x,y);
      ctx.globalAlpha=summer?.28+.26*Math.sin(t*1.9+a):.52;
      if(summer){
        ctx.globalAlpha*=1.25;ctx.scale(.55+v,.55+v);ctx.fillStyle=glow;ctx.fillRect(-9,-9,18,18);
      }else if(snow){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,.55+v*2.7,0,Math.PI*2);ctx.fill();}
      else{
        ctx.rotate(a+Math.sin(t*.83+a)*1.85);ctx.scale(.83*v*Math.cos(t*.9+a),v*.86);
        ctx.fillStyle=fall?(i%2?'#dc7227':'#a7401e'):(i%2?'#ffaaa4':'#fff3ee');ctx.fill(fall?leaf:petal);
      }
      ctx.restore();
    }
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(render);}
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule();}).observe(hero);
  new ResizeObserver(resize).observe(hero);resize();
  motion.addEventListener('change',schedule);
  document.querySelector('#visit').addEventListener('close',schedule);
  window.addEventListener('pointermove',event=>{px=event.clientX/W-.5;py=event.clientY/H-.5;},{passive:true});
  function scroll(){topbar.classList.toggle('scrolled',scrollY>24);}
  window.addEventListener('scroll',scroll,{passive:true});scroll();
  // Low wind through pine needles, water and distant pentatonic chimes. Off until requested.
  const sound=document.getElementById('ambience');
  let soundScene=null;
  function end(){
    sound.setAttribute('aria-pressed','false');
    if(!soundScene)return;
    const {ac,master,timer}=soundScene;soundScene=null;
    clearInterval(timer);master.gain.setTargetAtTime(0,ac.currentTime,.08);
    setTimeout(()=>ac.close().catch(()=>{}),560);
  }
  sound.addEventListener('click',async()=>{
    if(soundScene){end();return;}
    try{
      const ac=new (window.AudioContext||window.webkitAudioContext)();
      const master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
      soundScene={ac,master};sound.setAttribute('aria-pressed','true');
      await ac.resume();
      if(soundScene?.ac!==ac)return;
      const n=ac.sampleRate*6, source=ac.createBufferSource(), buf=ac.createBuffer(2,n,ac.sampleRate);
      for(let ch=0;ch<2;ch++){
        const a=buf.getChannelData(ch);
        for(let j=0;j<n;j++)a[j]=Math.random()*2-1;
      }
      source.buffer=buf;source.loop=true;
      const wind=ac.createBiquadFilter();wind.type='lowpass';wind.frequency.value=560;
      const lfo=ac.createOscillator(),level=ac.createGain();lfo.frequency.value=.085;level.gain.value=250;
      lfo.connect(level);level.connect(wind.frequency);lfo.start();
      source.connect(wind);wind.connect(master);source.start();
      master.gain.linearRampToValueAtTime(.17,ac.currentTime+1.2);
      let num=0;
      function bell(){
        const t=ac.currentTime,f=[587.33,880,739.99,659.26,493.88,440,659.26][num++%7];
        const osc=ac.createOscillator(),g=ac.createGain();osc.frequency.value=f;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.17,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+4);
        osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+4.1);
        osc.onended=()=>{osc.disconnect();g.disconnect();};
      }
      bell();soundScene.timer=setInterval(bell,3570);
    }catch {end();sound.querySelector('span').textContent='声音不可用';}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end();else schedule();});
  window.addEventListener('pagehide',end);
})();
