// The page around the dots: chapters, project list and project pages.
{
const by=id=>J.find(j=>j.id==id),st=Scene.st;
const GR=['blue','orange','ink','orange','blue','ink'],arrow='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M3 17h27M19 6l11 11-11 11"/></svg>';
const range=(id,t,a,b,s,v)=>`<label><span id="${id}-t">${t}</span><input type="range" id="${id}" min="${a}" max="${b}" step="any" value="${v}"></label>`;
const pills=(n,o,on)=>o.map((v,i)=>`<button data-set="${n}" data-v="${i}" aria-pressed="${i==on}">${v}</button>`).join('');
const M=['Distance','High speed','Top speed'];
const CHAP=[
['gps','bars','ink','GPS session report',"Who worked, who didn't, and who still needs a fast run. Orange players haven't hit 90% of their own top speed.",pills('metric',M,0),()=>''],
['insitu','profile','orange','Speed profile','Does a player need acceleration or top speed? You can read it from normal training, without a sprint test.',range('c-a','Drive off the mark',6,9,.1,7.8)+range('c-s','Top-end speed',8,10.6,.1,9.4),()=>{const{a,s}=S.insitu,V=s,tau=s/a;let t=0;while(V*(t-tau*(1-Math.exp(-t/tau)))<20)t+=.005;return f(t,2)+' s to run 20 m'}],
['hr','pulse','white','Heart rate gap fill','Straps slip in the hardest contact sessions. This fills the gap from how the player was moving.',range('c-g','Strap off for',1,8,1,6),()=>{if(!Scene.on)return'';const q=Scene.hrFill();return`${f(q.em,1)} bpm out. A straight line is ${f(q.el,1)} bpm out.`}],
['chase','chase','blue','Kick chase','Eight chases each. Who gets to speed, and who still does on the last one?',pills('player',['Player 01','Player 04','Player 07'],0),()=>{if(!Scene.on)return'';const n=Scene.CH[st.player].c.filter(v=>v>=80).length;return`${n} of 8 chases got past 80% of their own best`}],
['force','jump','ink','Jump force trace','Both players jump 42 cm. One is short and sharp, the other takes its time. They need different training.',range('c-j','Drag to scrub the jump',0,1,.005,0),()=>'']];
$('#chapters').innerHTML=CHAP.map(([id,sc,gr,t,p,c])=>`<section class="sc ${gr}" id="s-${id}" data-scene="${sc}" data-ground="${gr}"><div class="pin"><div><h2>${t}</h2><p>${p}</p><div class="play">${c}</div><p class="say" id="say-${id}"></p><div class="go"><a href="#${id}">Open the project</a></div></div></div></section>`).join('');
const say=()=>{CHAP.forEach(c=>$('#say-'+c[0]).textContent=c[6]());$('#c-a-t').textContent=`Drive off the mark: ${f(S.insitu.a,1)} m/s²`;$('#c-s-t').textContent=`Top-end speed: ${f(S.insitu.s,1)} m/s`;$('#c-g-t').textContent=`Strap off for ${f(S.hr.g)} min`;Scene.on&&Scene.poke&&Scene.poke()};
const speed=()=>{const v=st.speed;$('#spd').textContent=`Running at ${f(v,1)} m/s, ${f(v*3.6)} km/h`;$('.hero h1').style.setProperty('--w',f(62+(v-3)/7*63)+'%');Scene.poke&&Scene.poke()};
// sliders ease towards the finger, so numbers and dots flow instead of stepping
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,easing={};let flowing=0,flowAt=0;
const flowTick=n=>{const k=calm?1:1-Math.exp(-Math.min(50,n-flowAt)/70);flowAt=n;const done=new Set();for(const id in easing){const q=easing[id],v=q.get(),d=q.to-v,end=Math.abs(d)<q.eps;q.set(end?q.to:v+d*k);done.add(q.after);if(end)delete easing[id]}done.forEach(fn=>fn());if(Object.keys(easing).length)requestAnimationFrame(flowTick);else flowing=0};
const ease=(id,o,key,to,span,after)=>{easing[id]={to,eps:span/2000,get:()=>o[key],set:v=>o[key]=v,after};if(!flowing){flowing=1;flowAt=performance.now()-16;requestAnimationFrame(flowTick)}};
const HS={speed:[st,'speed',speed],'c-a':[S.insitu,'a',say],'c-s':[S.insitu,'s',say],'c-g':[S.hr,'g',say],'c-j':[st,'scrub',()=>Scene.poke&&Scene.poke()]};
$('#home').addEventListener('input',e=>{const q=HS[e.target.id],v=+e.target.value;if(!q)return;if(q[1]=='scrub'&&st.scrub<0)st.scrub=0;ease(e.target.id,q[0],q[1],v,e.target.max-e.target.min,q[2])});
$('#chapters').addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b)return;const i=+b.dataset.v;if(b.dataset.set=='metric')st.metric=M[i];else{st.player=[0,3,6][i];st.chaseT=0}b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));say()});

// project list
let ar=-1;const list=()=>{const q=$('#q').value.trim().toLowerCase(),m=J.filter(j=>(ar<0||j.a==ar)&&(!q||[j.t,j.l,j.k,j.p,A[j.a],j.s,...j.b].join(' ').toLowerCase().includes(q)));
$('#chips').innerHTML=['All',...A].map((a,i)=>`<button data-a="${i-1}" aria-pressed="${ar==i-1}">${a}</button>`).join('');
$('#list').innerHTML=m.map(j=>`<a class="row" href="#${j.id}" style="--c:var(--${GR[j.a]});--t:${GR[j.a]=='ink'?'#fff':'#0b0d10'}"><div><h3>${j.t}</h3><small>${A[j.a]}${j.s!='Working'?' · '+j.s:''}</small></div><p>${j.l}</p>${arrow}</a>`).join('')||'<p style="padding:24px 0">Nothing matches. Try a shorter word.</p>'};
$('#q').oninput=list;$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){ar=+b.dataset.a;list();$(`[data-a="${ar}"]`).focus()}};

// project pages
let live=null;const paint=()=>{if(live){live.el.innerHTML=D[live.id](live.el,0);live.w=live.el.clientWidth}},ro=new ResizeObserver(()=>{if(live&&Math.abs(live.w-live.el.clientWidth)>2)paint()});
const ART={gps:'bars',insitu:'profile',hr:'pulse',chase:'chase',force:'jump',jump:'jump',block:'profile',tests:'bars',pva:'bars',plan:'bars',learn:'bars',wrestle:'pulse',well:'pulse',ready:'jump',battery:'jump'};
const show=()=>{const id=location.hash.slice(1),i=J.findIndex(j=>j.id==id),j=J[i];if(live){ro.disconnect();live=null}
$('#home').hidden=!!j;$('#one').hidden=!j;
if(!j){$('#one').innerHTML='';document.title='Kit, sport science projects';Scene.refresh();const t=id&&document.getElementById(id);if(t)t.scrollIntoView();else scrollTo(0,0);say();return}
const n=J[(i+1)%J.length],g=GR[j.a],o=g=='white'?'blue':g;document.title=j.t+', Kit';
$('#one').innerHTML=`<section class="${o} top" id="p-${id}" data-scene="${ART[id]||'run'}" data-ground="${o}"${CHAP.some(c=>c[0]==id)?'':' data-plain="1"'}><div class="pin"><div><h1>${j.t}</h1><p>${j.l}</p><p class="meta">${j.s}, ${A[j.a].toLowerCase()}. Made with ${j.k}.</p><div class="go"><a href="#demo">Try the demo</a></div></div></div></section>
<section class="band ${o}" style="padding-top:0"><div class="in"><div class="demo" id="demo"></div><p class="note">Made-up players and numbers.</p></div></section>
<section class="band white det"><div class="in two"><div><h2>The problem</h2><p>${j.p}</p><h2 style="margin-top:48px">A choice I made</h2><p>${j.d}</p></div><div><h2>What I built</h2><ul>${j.b.map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>
<a class="band next ${GR[n.a]}" href="#${n.id}"><div class="in"><span>Next project</span><h2>${n.t}</h2></div></a>`;
live={el:$('#demo'),id,w:0};paint();ro.observe(live.el);scrollTo(0,0);Scene.refresh()};
const foc=s=>{const e=$('#one '+s);if(e)e.focus()};
$('#one').addEventListener('input',e=>{const old=e.target,s=old.dataset.s;if(!s)return;const[a,k]=s.split('.'),me=live;
// keep the slider being dragged: repaint everything below it and update its label
ease(s,S[a],k,+old.value,old.max-old.min,()=>{if(live!=me||!old.isConnected)return;const tmp=document.createElement('div');tmp.innerHTML=D[live.id](live.el,0);const nl=[...tmp.children],cl=[...live.el.children];nl.forEach((x,i)=>{if(i&&cl[i])cl[i].replaceWith(x)});
live.el.querySelectorAll('input[data-s]').forEach(n=>{const w=nl[0].querySelector('#'+n.id);if(w)n.parentElement.firstChild.textContent=w.parentElement.firstChild.textContent});Scene.poke&&Scene.poke()})});
$('#one').addEventListener('click',e=>{const h=e.target.closest('a[href="#demo"]');if(h){e.preventDefault();$('#demo').scrollIntoView({behavior:'smooth',block:'start'});return}
const b=e.target.closest('button,[data-q]');if(!b)return;const d=b.dataset,s=S.plan.s;
if(d.p){const[a,k,v]=d.p.split('.');S[a][k]=v;if(a=='gps'&&M.includes(v))st.metric=v;paint();foc(`[data-p="${d.p}"]`)}
else if(d.q){S.quad.i=+d.q;paint()}
else if(d.add){s.push([+d.add,10]);paint();foc(`[data-add="${d.add}"]`)}
else if(d.min){s[d.min][1]=Math.max(1,s[d.min][1]-1);paint();foc(`[data-min="${d.min}"]`)}
else if(d.plus){s[d.plus][1]++;paint();foc(`[data-plus="${d.plus}"]`)}
else if(d.del){s.splice(+d.del,1);paint()}});
// ---- scrolling: never held, only a slow glide into place
let gl=0,idle=0,touch=0,from=-1,fromY=0,auto=0;
const ends=()=>[...document.querySelectorAll('.sc')].map(e=>e.offsetTop),stop=()=>{gl++;auto=0};
const glide=(to,ms)=>{to=Math.max(0,Math.min(to,document.documentElement.scrollHeight-innerHeight));const a=scrollY,d=to-a,me=++gl;if(Math.abs(d)<2)return;if(calm){scrollTo(0,to);return}let t0=0;auto=1;const step=n=>{if(me!=gl)return;t0=t0||n;const u=Math.min(1,(n-t0)/ms),q=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;scrollTo(0,a+d*q);if(u<1)requestAnimationFrame(step);else{auto=0;from=-1;fromY=scrollY}};requestAnimationFrame(step)};
const near=()=>{const y=scrollY,E=ends();let b=0;E.forEach((t,i)=>{if(Math.abs(t-y)<Math.abs(E[b]-y))b=i});return{i:b,off:y-E[b],top:E[b]}};
// a near miss drifts into place; leaving a section is never pulled back
const settle=()=>{if(touch||auto||$('#home').hidden)return;const n=near(),was=from;from=-1;if(n.i==was)return;if(Math.abs(n.off)>2&&Math.abs(n.off)<innerHeight*.24)glide(n.top,1000)};
addEventListener('scroll',()=>{if(auto){fromY=scrollY;return}if(from<0&&!$('#home').hidden){const E=ends();from=E.findIndex(t=>Math.abs(t-fromY)<innerHeight*.06);if(from<0)from=99}fromY=scrollY;clearTimeout(idle);idle=setTimeout(settle,260)},{passive:true});
addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',()=>{touch=1;stop()},{passive:true});['touchend','touchcancel'].forEach(n=>addEventListener(n,()=>{touch=0;clearTimeout(idle);idle=setTimeout(settle,320)},{passive:true}));
addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End| )/.test(e.key))stop()});
// using a control brings its section gently into view
const centre=e=>{const s=e.target.closest&&e.target.closest('.sc');if(s&&!auto&&!e.target.closest('a')&&Math.abs(s.offsetTop-scrollY)>2)glide(s.offsetTop,1100)};
$('#home').addEventListener('input',centre);$('#home').addEventListener('click',centre);
document.addEventListener('click',e=>{const l=e.target.closest('a[href="#work"],a[href="#about"],a[href="#top"]');if(!l||$('#home').hidden)return;e.preventDefault();const t=$(l.getAttribute('href'));history.pushState(null,'',l.getAttribute('href'));glide(t.offsetTop,1300)});
list();speed();addEventListener('hashchange',show);show();
}
