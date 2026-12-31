/* Shared engine for the Personal Finance Money Labs. Each lab page calls Lab({...}). */
const $m=v=>(v<0?"−$":"$")+Math.round(Math.abs(v)).toLocaleString("en-US");
const $c=v=>(v<0?"−$":"$")+Math.abs(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const cents=v=>Math.round((v+1e-9)*100)/100;
const yrs=n=>n<12?n+(n===1?" month":" months"):Math.floor(n/12)+" yr"+(n%12?" "+n%12+" mo":"");
function Lab(L){
  const $=s=>document.querySelector(s),K="fm-lab:"+L.slug,app=$("#lab");
  const def=()=>({v:Object.fromEntries(L.controls.map(c=>[c.id,c.val])),cards:[],plans:{},won:[]});
  let S=def();try{const o=JSON.parse(localStorage.getItem(K));if(o&&o.v)S=Object.assign(def(),o,{v:Object.assign(def().v,o.v)});}catch(e){}
  const save=()=>{try{localStorage.setItem(K,JSON.stringify(S));}catch(e){}};
  const run=(v,cards)=>L.compute(cards.reduce((a,id)=>{const c=L.cards.find(x=>x.id===id);return c.apply?c.apply(a):a;},Object.assign({},v)));
  app.innerHTML=`<div class="lab"><section class="panel" aria-label="Controls"><h2>${L.setTitle}</h2>
   ${L.controls.map(c=>c.opts?`<div class="ctl"><div class="top"><span>${c.label}</span></div><div class="seg" role="group" aria-label="${c.label}">${c.opts.map(o=>`<button type="button" data-seg="${c.id}" data-v="${o[0]}">${o[1]}</button>`).join("")}</div>${c.hint?`<small>${c.hint}</small>`:""}</div>`
   :`<div class="ctl"><div class="top"><label for="c-${c.id}">${c.label}</label><output id="o-${c.id}" for="c-${c.id}"></output></div><div class="sl"><button type="button" data-step="-1" data-id="${c.id}" aria-label="Lower ${c.label}">−</button><input type="range" id="c-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}"><button type="button" data-step="1" data-id="${c.id}" aria-label="Raise ${c.label}">+</button></div>${c.hint?`<small>${c.hint}</small>`:""}</div>`).join("")}
   <button type="button" class="btn" id="reset">Start over</button></section>
   <div class="out"><div class="stats" id="stats"></div><section class="panel"><h2>${L.chartTitle}</h2><div class="chart" id="chart"></div><div class="legend" id="legend"></div></section><p class="insight" id="ins" aria-live="polite"></p></div></div>
   <section class="panel"><h2>Surprise cards</h2><p class="lede">Tap one card, see what changes, then tap it off. After that, try two at once.</p><div class="cards" data-n="${L.cards.length}" id="cards"></div></section>
   <section class="panel"><h2>Compare two plans</h2><p class="lede">Set the sliders and save Plan A. Change something, then save Plan B.</p><div class="row"><button type="button" class="btn p" data-plan="A">Save as Plan A</button><button type="button" class="btn p" data-plan="B">Save as Plan B</button></div><div class="tw" id="cmp"></div></section>
   <section class="panel"><h2>Missions</h2><p class="lede">Use the sliders with every surprise card off. A mission stays checked once you beat it.</p><ul class="miss" id="miss"></ul></section>
   <div id="report"></div>
   <section class="panel"><details><summary>How this lab does the math</summary>${L.how}</details></section>`;
  let rep;
  function draw(){
    const r=run(S.v,S.cards),b=run(S.v,[]);
    L.controls.forEach(c=>{if(c.opts)app.querySelectorAll(`[data-seg=${c.id}]`).forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===String(S.v[c.id])));else{const i=$("#c-"+c.id);i.value=S.v[c.id];$("#o-"+c.id).textContent=c.fmt(S.v[c.id]);i.setAttribute("aria-valuetext",c.fmt(S.v[c.id]));}});
    $("#stats").innerHTML=L.stats(r).map(s=>`<div class="stat ${s[3]||""}"><span>${s[0]}</span><b>${s[1]}</b><span>${s[2]||""}</span></div>`).join("");
    const g=L.chart(r);chart($("#chart"),g);$("#legend").innerHTML=g.series.map(s=>`<span><i style="background:${s.color}"></i>${s.name}</span>`).join("")+(g.shade?`<span><i class="f" style="background:var(--b);opacity:.3"></i>${g.shade}</span>`:"");
    $("#ins").innerHTML=L.insight(r,b,S.cards.length>0);
    $("#cards").innerHTML=L.cards.map(c=>{const on=S.cards.includes(c.id);return `<button type="button" class="sc" data-card="${c.id}" aria-pressed="${on}"><b>${c.t}</b><span>${c.d}</span>${on?`<em>${c.effect(b,run(S.v,[c.id]))}</em>`:`<span class="st">Tap to see what changes</span>`}</button>`;}).join("");
    $("#cards").querySelectorAll("[data-card]").forEach(x=>x.onclick=()=>{const id=x.dataset.card;S.cards=S.cards.includes(id)?S.cards.filter(y=>y!==id):S.cards.concat(id);S.seen=S.seen||{};S.seen[id]=L.cards.find(c=>c.id===id).effect(b,run(S.v,[id]));draw();const n=$(`[data-card=${id}]`);n&&n.focus({preventScroll:true});});
    const P=S.plans,A=P.A,B=P.B;
    $("#cmp").innerHTML=A||B?`<table class="cmp"><thead><tr><th></th>${A?"<th>Plan A</th>":""}${B?"<th>Plan B</th>":""}</tr></thead><tbody>${planRows().map(x=>`<tr><td>${x[0]}</td>${A?`<td>${x[1]}</td>`:""}${B?`<td>${x[2]}</td>`:""}</tr>`).join("")}</tbody></table>`:"";
    if(!S.cards.length)L.missions.forEach((m,i)=>{if(!S.won.includes(i)&&m.ok(b,S.v,S.plans))S.won.push(i);});
    $("#miss").innerHTML=L.missions.map((m,i)=>`<li class="${S.won.includes(i)?"ok":""}"><span>${m.t}</span></li>`).join("");
    save();rep&&rep.sync();
  }
  function planRows(){const f=p=>p?L.plan(run(p,[]),p):null,a=f(S.plans.A),b=f(S.plans.B);return (a||b).map((x,i)=>[x[0],a?a[i][1]:"",b?b[i][1]:""]);}
  const clampSet=(id,v)=>{const c=L.controls.find(x=>x.id===id);S.v[id]=Math.min(c.max,Math.max(c.min,cents(v)));if(L.fix)L.fix(S.v,id);draw();};
  app.querySelectorAll("input[type=range]").forEach(i=>i.oninput=()=>clampSet(i.id.slice(2),+i.value));
  app.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>{const c=L.controls.find(x=>x.id===b.dataset.id);clampSet(c.id,S.v[c.id]+c.step*b.dataset.step);});
  app.querySelectorAll("[data-seg]").forEach(b=>b.onclick=()=>{const o=L.controls.find(x=>x.id===b.dataset.seg).opts.find(x=>String(x[0])===b.dataset.v);S.v[b.dataset.seg]=o[0];draw();});
  app.querySelectorAll("[data-plan]").forEach(b=>b.onclick=()=>{S.plans[b.dataset.plan]=Object.assign({},S.v);draw();});
  $("#reset").onclick=()=>{S=def();draw();};
  draw();
  rep=FMReport.mount($("#report"),{slug:"lab-"+L.slug,title:L.title,unit:L.unit,prompt:L.prompt,words:L.words,frames:L.frames,lines:()=>{
    const r=run(S.v,[]),out=L.plan(r,S.v).map(x=>[x[0],x[1]]);
    if(S.plans.A&&S.plans.B)planRows().forEach(x=>{if(x[1]!==x[2])out.push(["Plan A vs. Plan B: "+x[0],x[1]+" vs. "+x[2]]);});
    if(S.seen)L.cards.forEach(c=>{if(S.seen[c.id])out.push(["Surprise card: "+c.t,c.effect(r,run(S.v,[c.id]))]);});
    out.push(["Missions beaten",S.won.length+" of "+L.missions.length]);return out;}});
}
function chart(el,g){
  const nar=el.clientWidth<520,W=nar?420:720,H=nar?300:330,l=nar?52:62,R=14,T=12,B=44,fs=nar?14:13,n=g.xs.length;
  const raw=Math.max(1,...g.series.flatMap(s=>s.ys)),p=10**Math.floor(Math.log10(raw)),top=[1,1.2,1.6,2,2.4,3,4,5,6,8,10].find(m=>m*p>=raw)*p;
  const x=i=>l+(W-l-R)*(n<2?0:i/(n-1)),y=v=>T+(H-T-B)*(1-v/top),sh=v=>v>=1e6?"$"+ +(v/1e6).toFixed(2)+"M":v>=1e3?"$"+ +(v/1e3).toFixed(1)+"K":"$"+Math.round(v);
  let h="";for(let k=0;k<5;k++){const v=top*k/4;h+=`<line x1="${l}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l-7}" y="${y(v)+4}" text-anchor="end" font-size="${fs}">${sh(v)}</text>`;}
  g.ticks.forEach(i=>h+=`<text x="${x(i)}" y="${H-B+19}" text-anchor="middle" font-size="${fs}">${g.xs[i]}</text>`);
  h+=`<text x="${(l+W-R)/2}" y="${H-5}" text-anchor="middle" font-size="${fs}">${g.xlab}</text>`;
  if(g.shade){const [a,b]=g.series;for(let i=0;i<n-1;i++){if(a.ys[i]>b.ys[i]||a.ys[i+1]>b.ys[i+1])h+=`<polygon fill="var(--b)" opacity=".28" points="${x(i)},${y(Math.max(a.ys[i],b.ys[i]))} ${x(i+1)},${y(Math.max(a.ys[i+1],b.ys[i+1]))} ${x(i+1)},${y(b.ys[i+1])} ${x(i)},${y(b.ys[i])}"/>`;}}
  g.series.forEach(s=>h+=`<polyline fill="none" stroke="${s.color}" stroke-width="3.5" stroke-linejoin="round" ${s.dash?'stroke-dasharray="7 6"':""} points="${s.ys.map((v,i)=>x(i).toFixed(1)+","+y(v).toFixed(1)).join(" ")}"/>`);
  h+=`<line class="cur" y1="${T}" y2="${H-B}" stroke="var(--muted)" stroke-dasharray="3 3" visibility="hidden"/>`;
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${g.alt}">${h}</svg><div class="tip"></div>`;
  const svg=el.firstChild,tip=el.lastChild,cur=svg.querySelector(".cur");
  const mv=e=>{const q=svg.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round(((e.clientX-q.left)/q.width*W-l)/(W-l-R)*(n-1))));cur.setAttribute("x1",x(i));cur.setAttribute("x2",x(i));cur.setAttribute("visibility","visible");
    tip.innerHTML=`<b>${g.tipx(i)}</b><br>`+g.series.map(s=>s.name+": "+$m(s.ys[i])).join("<br>");tip.style.display="block";const px=x(i)/W*q.width;tip.style.left=Math.max(0,Math.min(q.width-tip.offsetWidth,px>q.width/2?px-tip.offsetWidth-10:px+10))+"px";tip.style.top="8px";};
  svg.onpointermove=svg.onpointerdown=mv;svg.onpointerleave=()=>{tip.style.display="none";cur.setAttribute("visibility","hidden");};
}
