// The page around the dots: chapters, project list and project pages.
{
const by=id=>J.find(j=>j.id==id),repo=id=>G[id]?`<a href="https://github.com/Toginky/${G[id]}">Code</a>`:'',st=Scene.st;
const GR=['blue','orange','ink','orange','blue','ink'],arrow='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M3 17h27M19 6l11 11-11 11"/></svg>';
const range=(id,t,a,b,s,v)=>`<label><span id="${id}-t">${t}</span><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`;
const pills=(n,o,on)=>o.map((v,i)=>`<button data-set="${n}" data-v="${i}" aria-pressed="${i==on}">${v}</button>`).join('');
const M=['Distance','High speed','Top speed'];
const CHAP=[
['gps','bars','ink','GPS session report',"Who worked, who didn't, and who still needs a fast run. Orange players haven't hit 90% of their own top speed.",pills('metric',M,0),()=>''],
['insitu','profile','orange','Speed profile','Does a player need acceleration or top speed? You can read it from normal training, without a sprint test.',range('c-a','Drive off the mark',6,9,.1,7.8)+range('c-s','Top-end speed',8,10.6,.1,9.4),()=>{const{a,s}=S.insitu,V=s,tau=s/a;let t=0;while(V*(t-tau*(1-Math.exp(-t/tau)))<20)t+=.005;return f(t,2)+' s to run 20 m'}],
['hr','pulse','white','Heart rate gap fill','Straps slip in the hardest contact sessions. This fills the gap from how the player was moving.',range('c-g','Strap off for',1,8,1,6),()=>{if(!Scene.on)return'';const q=Scene.hrFill();return`${f(q.em,1)} bpm out. A straight line is ${f(q.el,1)} bpm out.`}],
['chase','chase','blue','Kick chase','Eight chases each. Who gets to speed, and who still does on the last one?',pills('player',['Player 01','Player 04','Player 07'],0),()=>{if(!Scene.on)return'';const n=Scene.CH[st.player].c.filter(v=>v>=80).length;return`${n} of 8 chases got past 80% of their own best`}],
['force','jump','ink','Jump force trace','Both players jump 42 cm. One is short and sharp, the other takes its time. They need different training.',range('c-j','Drag to scrub the jump',0,1,.005,0),()=>'']];
$('#chapters').innerHTML=CHAP.map(([id,sc,gr,t,p,c])=>`<section class="sc ${gr}" id="s-${id}" data-scene="${sc}" data-ground="${gr}"><div class="pin"><div><h2>${t}</h2><p>${p}</p><div class="play">${c}</div><p class="say" id="say-${id}"></p><div class="go"><a href="#${id}">Open the project</a>${repo(id)}</div></div></div></section>`).join('');
const say=()=>{CHAP.forEach(c=>$('#say-'+c[0]).textContent=c[6]());$('#c-a-t').textContent=`Drive off the mark: ${f(S.insitu.a,1)} m/s²`;$('#c-s-t').textContent=`Top-end speed: ${f(S.insitu.s,1)} m/s`;$('#c-g-t').textContent=`Strap off for ${S.hr.g} min`;Scene.on&&Scene.poke&&Scene.poke()};
const speed=()=>{const v=st.speed;$('#spd').textContent=`Running at ${f(v,1)} m/s, ${f(v*3.6)} km/h`;document.documentElement.style.setProperty('--w',f(62+(v-3)/7*63)+'%');Scene.poke&&Scene.poke()};
$('#home').addEventListener('input',e=>{const v=+e.target.value;switch(e.target.id){case'speed':st.speed=v;speed();return;case'c-a':S.insitu.a=v;break;case'c-s':S.insitu.s=v;break;case'c-g':S.hr.g=v;break;case'c-j':st.scrub=v;break;default:return}say()});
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
const n=J[(i+1)%J.length],c=C[id],g=GR[j.a],o=g=='white'?'blue':g;document.title=j.t+', Kit';
$('#one').innerHTML=`<section class="${o} top" id="p-${id}" data-scene="${ART[id]||'run'}" data-ground="${o}"${CHAP.some(c=>c[0]==id)?'':' data-plain="1"'}><div class="pin"><div><h1>${j.t}</h1><p>${j.l}</p><p class="meta">${j.s}, ${A[j.a].toLowerCase()}. Made with ${j.k}.</p><div class="go"><a href="#demo">Try the demo</a>${repo(id)}</div></div></div></section>
<section class="band ${o}" style="padding-top:0"><div class="in"><div class="demo" id="demo"></div><p class="note">Made-up players and numbers.</p></div></section>
<section class="band white det"><div class="in two"><div><h2>The problem</h2><p>${j.p}</p><h2 style="margin-top:48px">A choice I made</h2><p>${j.d}</p></div><div><h2>What I built</h2><ul>${j.b.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>
${c?`<div class="in" style="margin-top:clamp(48px,6vw,88px)"><h2>The core of it, in ${c[0]}</h2><pre tabindex="0"><code>${esc(c[1])}</code></pre></div>`:''}</section>
<a class="band next ${GR[n.a]}" href="#${n.id}"><div class="in"><span>Next project</span><h2>${n.t}</h2></div></a>`;
live={el:$('#demo'),id,w:0};paint();ro.observe(live.el);scrollTo(0,0);Scene.refresh()};
const foc=s=>{const e=$('#one '+s);if(e)e.focus()};
$('#one').addEventListener('input',e=>{const s=e.target.dataset.s;if(!s)return;const[a,k]=s.split('.');S[a][k]=+e.target.value;
// keep the slider being dragged: repaint everything below it and update its label
const old=e.target,tmp=document.createElement('div');tmp.innerHTML=D[live.id](live.el,0);const nl=[...tmp.children],cl=[...live.el.children];nl.forEach((x,i)=>{if(i&&cl[i])cl[i].replaceWith(x)});
old.parentElement.firstChild.textContent=nl[0].querySelector('#'+old.id).parentElement.firstChild.textContent;Scene.poke&&Scene.poke()});
$('#one').addEventListener('click',e=>{const h=e.target.closest('a[href="#demo"]');if(h){e.preventDefault();$('#demo').scrollIntoView({behavior:'smooth',block:'start'});return}
const b=e.target.closest('button,[data-q]');if(!b)return;const d=b.dataset,s=S.plan.s;
if(d.p){const[a,k,v]=d.p.split('.');S[a][k]=v;if(a=='gps'&&M.includes(v))st.metric=v;paint();foc(`[data-p="${d.p}"]`)}
else if(d.q){S.quad.i=+d.q;paint()}
else if(d.add){s.push([+d.add,10]);paint();foc(`[data-add="${d.add}"]`)}
else if(d.min){s[d.min][1]=Math.max(1,s[d.min][1]-1);paint();foc(`[data-min="${d.min}"]`)}
else if(d.plus){s[d.plus][1]++;paint();foc(`[data-plus="${d.plus}"]`)}
else if(d.del){s.splice(+d.del,1);paint()}});
list();speed();addEventListener('hashchange',show);show();
}
