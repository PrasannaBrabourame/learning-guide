/* Shared lab chrome, theme toggle, tab deep links, the scenario drill and the
   navigation interface. This lived in all thirteen lab pages as thirteen
   identical copies, which is how two bugs got in: a callout that needed a size
   rule needed thirteen separate patches, and one lab shipped a stale copy of a
   rule because it was generated from an old snapshot. One file now.

   Loaded AFTER each page's own script, because the drill reads the .exam-line
   elements that script renders and the interface reads the rendered panes.
   Every block is defensive about what it does not find: a page with no drill
   host, or no tabs, simply skips that part. */

/* ================= THEME ================= */
/* shares the study guide's stored preference so the two pages agree */
(function(){
  const KEY='study-theme', root=document.documentElement;
  const read=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)) }catch{ return null } };
  const apply=m=>{ root.dataset.theme=m; const b=document.getElementById('themeBtn');
                   if(b) b.textContent = m==='dark' ? '☀️ theme' : '🌙 theme'; };
  let mode=read();
  if(mode!=='dark' && mode!=='light')
    mode = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  apply(mode);
  /* crossfade rather than hard-cut (see the theme-fade rule in lab.css) */
  let fadeT=0;
  const fade=()=>{ try{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch{}
    root.classList.add('theme-fade'); clearTimeout(fadeT);
    fadeT=setTimeout(()=>root.classList.remove('theme-fade'), 400); };
  document.getElementById('themeBtn').onclick=()=>{
    fade();
    mode = root.dataset.theme==='dark' ? 'light' : 'dark';
    apply(mode);
    try{ localStorage.setItem(KEY, JSON.stringify(mode)) }catch{}
  };
})();

/* deep links: cloud.html#pane-cheat should open that tab, and the URL should follow the tab */
(function(){
  const open = id => {
    const tab = document.querySelector(`.tab[data-pane="${id}"]`), pane = document.getElementById('pane-'+id);
    if(!tab || !pane) return false;
    document.querySelectorAll('.tab').forEach(x=>x.classList.remove('on'));
    document.querySelectorAll('.pane').forEach(x=>x.classList.remove('on'));
    tab.classList.add('on'); pane.classList.add('on');
    return true;
  };
  const fromHash = () => {
    const m = (location.hash||'').match(/^#pane-([\w-]+)$/);
    if (m) open(m[1]);
  };
  fromHash();
  addEventListener('hashchange', fromHash);
  document.querySelectorAll('.tab[data-pane]').forEach(t=>t.addEventListener('click',()=>{
    history.replaceState(null,'','#pane-'+t.dataset.pane);
  }));
})();

/* ================= SCENARIO DRILL =================
   Reads the page's own .exam-line entries at runtime, so it can never
   drift from the content and a new scenario becomes a new question free.
   Distractors are the answers to other scenarios on the same page, which
   makes them plausible by construction rather than by invention. */
(function(){
  const host=document.getElementById('drillHost');
  if(!host) return;
  const src=[...document.querySelectorAll('.exam-line')].map(el=>{
    const html=el.innerHTML;
    /* .exam-line is also used for pillar notes, which are multi-fact and start differently.
       A drillable scenario is authored as <b>“…”</b> → answer, so require that shape. */
    /* innerHTML hands back the curly quote and the arrow as characters, not as the
       &ldquo; and &rarr; entities the source was authored with (the old DOM-stub harness
       kept the entities, which is how a drill that found zero scenarios in every real
       browser passed its checks). Accept both spellings, and slice by the arrow's own length. */
    if(!/^\s*<b>\s*(?:&ldquo;|\u201c)/.test(html)) return null;
    let i=html.indexOf('&rarr;'), al=6;
    if(i<0){ i=html.indexOf('\u2192'); al=1; }
    if(i<0) return null;
    const q=html.slice(0,i).replace(/<\/?b>/g,'').replace(/&ldquo;|&rdquo;|[\u201c\u201d]/g,'').trim();
    const full=html.slice(i+al).trim();
    /* the headline answer is the first sentence; the rest is the explanation */
    const m=full.match(/^(.*?[.!?])(\s|$)([\s\S]*)$/);
    const head=(m?m[1]:full).replace(/^\s+/,'');
    return {q, head, rest:(m?m[3]:'').trim(), full};
  }).filter(Boolean);
  /* some pages author the same content as a three-column table instead of exam lines:
     scenario | answer | because. Collect those too, so one engine serves both shapes. */
  [...document.querySelectorAll('table')].forEach(tb=>{
    const h=tb.innerHTML;
    if(!/When the scenario says/i.test(h)) return;
    const rows=h.match(/<tr>[\s\S]*?<\/tr>/g)||[];
    rows.forEach(r=>{
      const cells=(r.match(/<td[^>]*>([\s\S]*?)<\/td>/g)||[]).map(c=>c.replace(/^<td[^>]*>|<\/td>$/g,'').trim());
      if(cells.length<2) return;
      const q=cells[0].replace(/<\/?b>/g,'').trim();
      const head=cells[1].replace(/<\/?b>/g,'').trim();
      if(!q||!head) return;
      src.push({q:'&ldquo;'+q+'&rdquo;', head, rest:(cells[2]||'').trim(), full:head});
    });
  });
  if(src.length<4){ host.innerHTML='<div class="simnote">Not enough scenarios on this page to drill.</div>'; return; }

  let order=[], idx=0, chosen=null, score=[], opts=[];
  let seed=src.length*7919;
  const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff;};
  function shuffle(a){const b=a.slice(); for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]];} return b;}
  function build(){
    order=shuffle(src.map((_,i)=>i)); idx=0; score=[]; chosen=null; setOpts(); render();
  }
  function setOpts(){
    const cur=src[order[idx]];
    const others=shuffle(src.filter(x=>x!==cur && x.head!==cur.head)).slice(0,3);
    opts=shuffle([cur,...others]);
  }
  function render(){
    const cur=src[order[idx]];
    const done=idx>=order.length;
    if(done){
      const right=score.filter(Boolean).length;
      host.innerHTML='<div class="drl">'+
        '<div style="font-family:var(--display);font-size:22px;margin-bottom:8px">'+right+' of '+score.length+'</div>'+
        '<div class="plain-line" style="margin-bottom:12px">'+
          (right===score.length?'Every one. Worth re-running it. The questions come back in a different order and the wrong answers move around.'
           :right/score.length>=0.7?'Solid. The ones you missed are the ones worth reading again, and they are the ones an interviewer will reach for.'
           :'Worth another pass. These are not memory questions, each one has a reason underneath it, and the reason is what makes the next one answerable.')+
        '</div><button class="btn" id="drlAgain">run it again</button></div>';
      host.querySelector('#drlAgain').onclick=build; return;
    }
    host.innerHTML='<div class="drl">'+
      '<div class="drl-bar">'+order.map((_,i)=>'<i class="'+(i<score.length?(score[i]?'ok':'no'):i===idx?'now':'')+'"></i>').join('')+'</div>'+
      '<div style="font-family:var(--mono);font-size:10.5px;color:var(--muted);margin-bottom:6px">SCENARIO '+(idx+1)+' OF '+order.length+'</div>'+
      '<div class="drl-q">'+cur.q+'</div>'+
      opts.map((o,i)=>'<button class="drl-o'+(chosen===null?'':(o===cur?' right':(o===chosen?' wrong':' muted')))+'" data-i="'+i+'"'+(chosen!==null?' disabled':'')+'>'+o.head+'</button>').join('')+
      (chosen!==null?'<div class="'+(chosen===cur?'ok':'lzbad')+'" style="margin-top:12px">'+
          (chosen===cur?'<b>Right.</b> ':'<b>Not that one.</b> ')+cur.head+(cur.rest?' '+cur.rest:'')+'</div>'+
        '<button class="btn" id="drlNext" style="margin-top:12px">next scenario ▸</button>':'')+
      '</div>';
    host.querySelectorAll('.drl-o').forEach(b=>b.onclick=()=>{
      if(chosen!==null) return;
      chosen=opts[+b.dataset.i]; score[idx]=(chosen===cur); render();
    });
    const n=host.querySelector('#drlNext');
    if(n) n.onclick=()=>{ idx++; chosen=null; if(idx<order.length) setOpts(); render(); };
  }
  build();
})();

/* ================= INTERFACE =================
   Navigation and orientation only. Nothing here touches what a simulation does, and it is
   wrapped so that if any of it fails, the content and the simulations still work. */
(function(){
 try{
  const tabsEl=document.querySelector('.tabs');
  if(!tabsEl||!tabsEl.parentNode) return;

  /* --- sticky bar + reading progress --- */
  const wrap=document.createElement('div'); wrap.className='tabwrap';
  tabsEl.parentNode.insertBefore(wrap, tabsEl); wrap.appendChild(tabsEl);
  const prog=document.createElement('div'); prog.className='rprog';
  const progBar=document.createElement('i');
  prog.appendChild(progBar);
  document.body.appendChild(prog);
  const onScroll=()=>{
    const h=document.documentElement.scrollHeight-window.innerHeight;
    progBar.style.width=(h>0?Math.min(100,window.scrollY/h*100):0)+'%';
  };
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* --- count the simulations in each tab, and mark their cards --- */
  const panes=[...document.querySelectorAll('.pane')];
  /* mark the cards that contain a simulation, by looking down rather than up */
  panes.forEach(p=>{
    p.querySelectorAll('.card').forEach(c=>{
      if(c.querySelectorAll('.simplain').length) c.classList.add('issim');
    });
  });
  [...tabsEl.querySelectorAll('.tab')].forEach(t=>{
    const p=document.getElementById('pane-'+t.dataset.pane);
    if(!p) return;
    const n=p.querySelectorAll('.simplain').length;
    if(n) t.insertAdjacentHTML('beforeend','<span class="tcount">'+n+'</span>');
  });

  /* --- the way in: every first tab holds a walkthrough, a machine figure and
     simulations, but in a different order on every page (on some the walk is
     the sixth card), so a newcomer could not tell where to begin. Three steps at
     the top of the first tab, gentlest first, plus how to read a simulation's
     on-ramp. Built from what the tab holds, so a lab without a figure gets two. */
  (function(){
    const p=panes[0]; if(!p) return;
    const walk=p.querySelector('.walk[data-walk]'), fig=p.querySelector('.iso[data-anatomy]');
    const sim=[...p.querySelectorAll('.card.issim')].find(c=>!c.querySelector('.walk')&&!c.querySelector('#drillHost'));
    if(!walk&&!fig) return;
    const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
    const head=el=>{ const h=el.closest('.card').querySelector('h2.sec');
      return h?h.textContent.replace(/^(walk it through|the machine behind this lab|try it)\s*[:,]\s*/i,'').trim():''; };
    const steps=[];
    if(walk) steps.push({el:walk, focus:walk, b:'Walk it through', s:head(walk)});
    if(fig){ const hint=fig.querySelector('[data-corner="hint"]'), t=fig.querySelector('[data-corner="title"]');
      steps.push({el:fig, focus:fig.querySelector('.iso-stage'), b:'Play with the machine',
        s:(t?t.textContent.trim():head(fig))+(hint?' · '+hint.textContent.trim().toLowerCase():'')}); }
    if(sim) steps.push({el:sim, b:'Try the first simulation', s:head(sim)});
    const nav=document.createElement('nav'); nav.className='startpath'; nav.setAttribute('aria-label','Where to begin');
    nav.innerHTML='<h2>New here? Take this tab in '+(steps.length===3?'three':'two')+' steps</h2><ol>'
      +steps.map((x,i)=>'<li><button type="button" data-i="'+i+'"><i>'+(i+1)+'</i><span><b>'+x.b+'</b><span>'+esc(x.s)+'</span></span></button></li>').join('')
      +'</ol><p>Every simulation opens with three rows: <b>in real life</b> compares it with something everyday, '
      +'<b>start by</b> names the first thing to press, and <b>words here</b> explains every term on that screen.</p>';
    nav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      const x=steps[+b.dataset.i], card=x.el.closest('.card')||x.el;
      window.scrollTo({top:card.getBoundingClientRect().top+window.scrollY-84, behavior:'smooth'});
      if(x.focus&&x.focus.focus) x.focus.focus({preventScroll:true});
    }));
    p.insertBefore(nav, p.firstChild);
    /* the walk's data file can load after this script (k8s loads lab.js without defer) */
    const count=()=>{ const w=walk&&(window.WALKS||{})[walk.dataset.walk], s=nav.querySelector('button[data-i="0"] span span');
      if(w&&w.steps&&s&&!s.dataset.n){ s.dataset.n=w.steps.length; s.textContent+=' · '+w.steps.length+' steps, press Next'; } };
    count(); document.addEventListener('DOMContentLoaded',count);
  })();

  /* --- wrap the panes so a rail can sit beside them --- */
  const first=panes[0]; if(!first) return;
  const grid=document.createElement('div'); grid.className='labgrid';
  const main=document.createElement('div');
  first.parentNode.insertBefore(grid, first);
  panes.forEach(p=>main.appendChild(p));
  grid.appendChild(main);
  const railCol=document.createElement('div'); railCol.className='railcol';
  const railHead=document.createElement('div'); railHead.className='railhead'; railHead.textContent='on this tab';
  const rail=document.createElement('nav'); rail.className='rail'; rail.id='labRail';
  railCol.appendChild(railHead); railCol.appendChild(rail);
  grid.appendChild(railCol);

  let spy=null;
  function buildRail(){
    const pane=document.querySelector('.pane.on'); if(!pane) return;
    /* walk cards rather than headings, so “is this section interactive?” is answered
       by the card that owns the heading instead of by climbing the tree */
    const rows=[];
    pane.querySelectorAll('.card').forEach((c,i)=>{
      const h=c.querySelector('h2.sec'); if(!h) return;
      if(!h.id) h.id='s-'+pane.id.replace('pane-','')+'-'+i;
      rows.push({id:h.id, sim:c.querySelectorAll('.simplain').length>0,
                 txt:h.textContent.replace(/^Try it\s*[, –-]\s*/,'').trim()});
    });
    const heads=rows.map(r=>document.getElementById(r.id)).filter(Boolean);
    rail.innerHTML=rows.map(r=>
      '<a href="#'+r.id+'" data-t="'+r.id+'" class="'+(r.sim?'sim':'')+'"><i></i><span>'+r.txt+'</span></a>').join('');
    rail.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{
      e.preventDefault();
      const el=document.getElementById(a.dataset.t);
      if(el) window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-84, behavior:'smooth'});
    }));
    if(spy) spy.disconnect();
    if(typeof IntersectionObserver!=='undefined'&&heads.length){
      spy=new IntersectionObserver(es=>{
        es.forEach(en=>{
          if(!en.isIntersecting) return;
          rail.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.t===en.target.id));
        });
      },{rootMargin:'-84px 0px -70% 0px'});
      heads.forEach(h=>spy.observe(h));
    }
    const f=rail.querySelector('a'); if(f) f.classList.add('on');
  }

  /* --- keep the active tab visible, and rebuild the rail on every switch --- */
  function afterSwitch(){
    const on=tabsEl.querySelector('.tab.on');
    if(on&&on.scrollIntoView) on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
    buildRail();
  }
  tabsEl.addEventListener('click',e=>{ if(e.target.closest('.tab')) setTimeout(afterSwitch,0); });
  buildRail();

  function switchTo(pane){
    const t=tabsEl.querySelector('.tab[data-pane="'+pane+'"]');
    if(t){ t.click(); setTimeout(afterSwitch,0); }
  }

  /* --- command palette over every heading on the page --- */
  const idx=[];
  panes.forEach(p=>{
    const label=(tabsEl.querySelector('.tab[data-pane="'+p.id.replace('pane-','')+'"]')||{}).textContent||'';
    p.querySelectorAll('h2.sec').forEach((h,i)=>{
      if(!h.id) h.id='s-'+p.id.replace('pane-','')+'-'+i;
      idx.push({pane:p.id.replace('pane-',''), tab:label.replace(/\d+$/,'').trim(), id:h.id, name:h.textContent.trim()});
    });
  });
  const pal=document.createElement('div'); pal.className='cmdk';
  const box=document.createElement('div'); box.className='cmdbox';
  box.setAttribute('role','dialog'); box.setAttribute('aria-label','Find a section');
  const inp=document.createElement('input');
  inp.id='cmdInput'; inp.placeholder='Find a section…';
  inp.setAttribute('autocomplete','off'); inp.setAttribute('spellcheck','false');
  const list=document.createElement('div'); list.className='cmdlist'; list.id='cmdList';
  const foot=document.createElement('div'); foot.className='cmdfoot';
  foot.innerHTML='<span><b>↑↓</b> move</span><span><b>↵</b> jump</span><span><b>esc</b> close</span>';
  box.appendChild(inp); box.appendChild(list); box.appendChild(foot);
  pal.appendChild(box); document.body.appendChild(pal);
  let hits=[], sel=0;
  function draw(q){
    const s=q.trim().toLowerCase();
    hits=(s?idx.filter(x=>(x.name+' '+x.tab).toLowerCase().includes(s)):idx).slice(0,60);
    sel=0;
    list.innerHTML=hits.length
      ? hits.map((h,i)=>'<button data-i="'+i+'" class="'+(i===0?'on':'')+'"><span class="cmdtab">'+h.tab+'</span><span class="cmdname">'+h.name+'</span></button>').join('')
      : '<div class="cmdnone">Nothing matches that.</div>';
    list.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.i)));
  }
  function go(i){
    const h=hits[i]; if(!h) return;
    close(); switchTo(h.pane);
    setTimeout(()=>{ const el=document.getElementById(h.id);
      if(el) window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-84,behavior:'smooth'}); },60);
  }
  function open(){ pal.classList.add('on'); inp.value=''; draw(''); if(inp.focus) inp.focus(); }
  function close(){ pal.classList.remove('on'); }
  const fb=document.getElementById('findBtn'); if(fb) fb.addEventListener('click',open);
  pal.addEventListener('click',e=>{ if(e.target===pal) close(); });
  inp.addEventListener('input',()=>draw(inp.value));
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault(); if(!hits.length) return;
      sel=(sel+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;
      list.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===sel));
      const b=list.querySelectorAll('button')[sel]; if(b&&b.scrollIntoView) b.scrollIntoView({block:'nearest'});
    } else if(e.key==='Enter'){ e.preventDefault(); go(sel); }
    else if(e.key==='Escape'){ close(); }
  });
  draw('');

  /* --- keyboard --- */
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape') close();   /* closing an open overlay is dialog behaviour, not a shortcut */
  });
 }catch(err){ if(window.console) console.warn('interface enhancements unavailable:', err); }
})();

/* ================= LABS MENU =================
   The thirteen labs, grouped and ordered exactly as the dashboard groups and
   orders them. This table is the reason the header could shrink: the twelve
   sibling-lab chips each page used to carry are generated from here instead,
   behind one control, and the page can tell the reader where they are standing.
   pca and sap are tabs inside the cloud lab rather than pages of their own,
   which is why they are deep links. */
(function(){
  const TRACKS = [
    { name:'Build, run and govern an agent', labs:[
      ['adk.html',       'ADK, building an agent that behaves'],
      ['frames.html',    'Pick your frame: eight ways to build an agent'],
      ['agentcore.html', 'AgentCore. An agent you can trust'],
      ['agentbuild.html','Agents building agents'],
      ['aieval.html',    'AI evaluation: how to know an AI answer is wrong'],
      ['evals.html',     'Evaluation, how do you know it got better?'],
      ['metrics.html',   'The number to trust: metrics for asymmetric mistakes'],
      ['govern.html',    'Govern and secure an estate of agents'],
      ['gemini.html',    'Rolling it out to a whole company'],
      ['peakweek.html',  'Peak Week, one agent, all the way through'],
      ['fde1.html',      'The FDE bootcamp, day one: build an enterprise agent'],
      ['fde2.html',      'The FDE bootcamp, day two: govern it, prove it, run it at scale'],
      ['fde3.html',      'The FDE bootcamp, day three: judge it, climb it, pay for it'],
      ['fde4.html',      'The FDE bootcamp, day four: federate it, fence it, plug it in'],
      ['vibe.html',      'Vibe coding: think it, build it, ship it'],
      ['claude.html',    'Claude: a brilliant new colleague, and how to work with one'] ] },
    { name:'Cloud and architecture', labs:[
      ['cloud.html',            'How the cloud actually works'],
      ['devops.html',           'DevOps: from release night to a change that ships itself'],
      ['k8s.html',              'Kubernetes: from one Docker server to a fleet that runs itself'],
      ['atlas.html',            'The three-cloud atlas: same jobs, three dictionaries'],
      ['design.html',           'Diagrams, a picture that argues'],
      ['cloud.html#pane-pca',   'GCP Architect exam'],
      ['cloud.html#pane-cheat', 'SAP-C02 cheatsheet'] ] },
    { name:'Under the hood', labs:[
      ['ai.html',      'AI: from hand-written rules to machines that write'],
      ['ml.html',      'Machine learning: from a logbook of past orders to a prediction you can trust'],
      ['dl.html',      'Deep learning: layers that learn their own features'],
      ['gpu.html',     'The machine underneath'],
      ['train.html',   'Wrong, then less wrong: watch a model learn'],
      ['classic.html', 'Before the network: four little machines'],
      ['llm.html',     'One token at a time'],
      ['models.html',  'The model atlas: every AI model, what it is for, and when it retires'],
      ['ontology.html','Ontology: teaching machines what things mean'],
      ['serving.html', 'The engine, not the model'],
      ['fleet.html',   'Twenty engines, one endpoint'] ] }
  ];

  const btn = document.getElementById('labsBtn');
  const wrap = document.getElementById('labsWrap');
  if (!btn || !wrap) return;
  const here = ((location.pathname || '').split('/').pop() || 'index.html');

  const menu = document.createElement('div');
  menu.className = 'labmenu'; menu.id = 'labMenu'; menu.hidden = true;
  menu.setAttribute('role','group');
  menu.setAttribute('aria-label','All labs, in reading order');
  const cheatRow = `<div class="lmgrp"><h4>Revision</h4><div class="lmlist">`
    + `<a href="cheatsheet.html"${here==='cheatsheet.html'?' class="here" aria-current="page"':''}><i>&#9636;</i><span>Cheatsheet: the whole guide on one page</span></a>`
    + `<a href="hotseat.html"${here==='hotseat.html'?' class="here" aria-current="page"':''}><i>&#9673;</i><span>The hot seat: the questions a panel actually asks</span></a>`
    + `<a href="qa.html"><i>?</i><span>The Q&amp;A bank: questions with plain and technical answers</span></a>`
    + `</div></div>`;
  menu.innerHTML = cheatRow + TRACKS.map(t => {
    const items = t.labs.map(([href, title], i) => {
      const on = href === here;   // deep links into cloud never match, by design
      return `<a href="${href}"${on ? ' class="here" aria-current="page"' : ''}>`
           + `<i>${i + 1}</i><span>${title}</span></a>`;
    }).join('');
    return `<div class="lmgrp"><h4>${t.name} · ${t.labs.length} labs, in order</h4>`
         + `<div class="lmlist">${items}</div></div>`;
  }).join('');
  wrap.appendChild(menu);

  const open = v => {
    menu.hidden = !v;
    btn.setAttribute('aria-expanded', String(v));
    btn.classList.toggle('on', v);
    if (v) { const a = menu.querySelector('a.here') || menu.querySelector('a'); if (a) a.focus(); }
  };
  btn.addEventListener('click', e => { e.stopPropagation(); open(menu.hidden); });
  document.addEventListener('click', e => { if (!menu.hidden && !wrap.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); }
  });

  /* the track line under the title: which track this lab is in, and where in it */
  const line = document.getElementById('trackLine');
  if (line) {
    for (const t of TRACKS) {
      const i = t.labs.findIndex(([h]) => h === here);
      if (i < 0) continue;
      const prv = t.labs[i - 1], nxt = t.labs[i + 1];
      line.innerHTML = `<span class="tkname">${t.name}</span> · lab ${i + 1} of ${t.labs.length}`
        + (prv ? ` · after: <a href="${prv[0]}">${prv[1]}</a>` : ' · first in this track')
        + (nxt ? ` · next: <a href="${nxt[0]}">${nxt[1]}</a>` : ' · last in this track');
      break;
    }
  }
})();

/* ================= MOTION GUARD =================
   Simulation outputs animate in when they mount (see the motion block in
   lab.css). Outputs driven by a range slider re-render on every input event,
   and a restarting entrance animation under a drag reads as flicker, so the
   first drag marks the enclosing card as live and the motion rules stand
   down for it. Done here rather than in markup so every slider, present and
   future, is covered without anyone remembering to opt out. */
document.addEventListener('input', function(e){
  const r = e.target;
  if (r && r.type === 'range' && r.closest) {
    const card = r.closest('.card');
    if (card) card.classList.add('live');
  }
}, true);

/* ================= VERSION =================
   Stamped at deploy into assets/version.js; a local checkout says "dev". */
(function(){
  if (typeof GUIDE_VERSION === 'undefined') return;
  const f = document.querySelector('.lab-foot');
  if (!f || !f.insertAdjacentHTML) return;
  f.insertAdjacentHTML('beforeend',
    ' \u00b7 <span class="ver"' + (GUIDE_VERSION.sha ? ' title="commit ' + GUIDE_VERSION.sha + '"' : '') + '>' +
    (GUIDE_VERSION.v === 'dev' ? 'local dev build' : GUIDE_VERSION.v) + '</span>');
})();

/* ================= PRINTABLE NOTES =================
   Every lab has an A4 reading copy, built from the page by print.html and
   printed to pdf/<lab>.pdf at deploy. A local checkout has no PDFs, so there
   the link opens the reading copy itself, ready to print. */
(function(){
  const nav = document.querySelector('.topnav'), themeBtn = document.getElementById('themeBtn');
  const lab = ((location.pathname || '').split('/').pop() || '').replace(/\.html$/, '');
  if (!nav || !themeBtn || !/^[a-z0-9-]+$/.test(lab)) return;
  const built = typeof GUIDE_VERSION !== 'undefined' && GUIDE_VERSION.v !== 'dev';
  const a = document.createElement('a');
  a.className = 'tn tn-quiet'; a.id = 'pdfLink';
  a.href = built ? 'pdf/' + lab + '.pdf' : 'print.html?lab=' + lab;
  if (built) a.setAttribute('download', lab + '-notes.pdf'); else a.target = '_blank';
  a.title = 'The notes of this lab as an A4 PDF: everything to read, no simulations';
  a.textContent = '\u2913 PDF';
  nav.insertBefore(a, themeBtn);
})();

/* ================= LAB BOOKMARKS =================
   Both levels: the header star bookmarks the whole lab or the current
   simulation (tab). Persisted in localStorage under study-lab-bookmarks,
   surfaced on the dashboard, cleared by the dashboard's Reset progress. */
(function(){
  const nav = document.querySelector('.topnav');
  const themeBtn = document.getElementById('themeBtn');
  const tabs = document.querySelector('.tabs');
  if (!nav || !themeBtn) return;

  const KEY = 'study-lab-bookmarks';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const write = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { } };
  const here = ((location.pathname || '').split('/').pop() || 'index.html');
  const labTitle = () => {
    const h = document.querySelector('h1');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : here;
  };
  const curTab = () => {
    const t = tabs && tabs.querySelector('.tab.on');
    if (!t) return null;
    let label = (t.textContent || '').replace(/\s+/g, ' ').trim();
    const badge = t.querySelector && t.querySelector('.tcount');   // strip the sim-count badge
    if (badge) { const b = (badge.textContent || '').trim(); if (b && label.endsWith(b)) label = label.slice(0, -b.length).trim(); }
    return { pane: t.dataset.pane, label };
  };

  /* build the control */
  const wrap = document.createElement('span');
  wrap.className = 'bmwrap'; wrap.id = 'bmWrap';
  const btn = document.createElement('button');
  btn.className = 'tn tn-quiet'; btn.id = 'bmBtn'; btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
  btn.title = 'Bookmark this lab or simulation';
  const menu = document.createElement('div');
  menu.className = 'bmmenu'; menu.id = 'bmMenu'; menu.hidden = true; menu.setAttribute('role', 'group');
  wrap.appendChild(btn); wrap.appendChild(menu);
  nav.insertBefore(wrap, themeBtn);

  const labId = () => here;
  const simId = p => here + '#pane-' + p;
  const has = id => read().some(b => b.id === id);
  const toggle = entry => {
    const a = read(); const i = a.findIndex(b => b.id === entry.id);
    if (i >= 0) a.splice(i, 1); else a.push(entry);
    write(a);
  };

  function refreshBtn() {
    const t = curTab();
    const savedLab = has(labId());
    const savedSim = t ? has(simId(t.pane)) : false;
    const on = savedLab || savedSim;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = (on ? '★' : '☆') + ' saved'.replace('saved', on ? 'saved' : 'save');
  }

  function renderMenu() {
    const t = curTab();
    const lab = labTitle();
    const rows = [];
    rows.push({ id: labId(), on: has(labId()), text: 'this lab', sub: lab,
                entry: { id: labId(), lab: here, label: lab, tab: null } });
    if (t) rows.push({ id: simId(t.pane), on: has(simId(t.pane)), text: 'this simulation', sub: t.label,
                       entry: { id: simId(t.pane), lab: here, label: lab + ' · ' + t.label, tab: t.pane } });
    menu.innerHTML = rows.map(r =>
      '<button class="bmrow' + (r.on ? ' on' : '') + '" data-id="' + r.id + '">' +
      '<i>' + (r.on ? '★' : '☆') + '</i><span><b>' + (r.on ? 'Remove: ' : 'Bookmark ') + r.text + '</b>' +
      '<small>' + r.sub + '</small></span></button>').join('');
    menu.querySelectorAll('.bmrow').forEach((el, idx) => {
      el.onclick = () => { toggle(rows[idx].entry); renderMenu(); refreshBtn(); };
    });
  }

  const open = v => { menu.hidden = !v; btn.setAttribute('aria-expanded', String(v)); btn.classList.toggle('menu-open', v); if (v) renderMenu(); };
  btn.addEventListener('click', e => { e.stopPropagation(); open(menu.hidden); });
  document.addEventListener('click', e => { if (!menu.hidden && !wrap.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
  if (tabs) tabs.addEventListener('click', e => { if (e.target.closest('.tab')) setTimeout(refreshBtn, 0); });

  refreshBtn();
})();

/* ================= STEADY CONTROLS =================
   A simulation often rewrites the cards above its controls, or shortens the
   page under them, and the button just pressed slid out from under the
   pointer. After a press, follow where that control sits in the page and
   scroll by exactly as much as it moved, so it stays put on screen while the
   page settles. Only layout movement is corrected, never scrolling, so the
   reader's own scrolling is never fought. A press also never makes the page
   shorter, or the browser pulls the scroll position back and everything drops. */
(function(){
  const SKIP = '.tabs, .topnav, .rail, .startpath, .lab-foot, nav, a[href], [data-noanchor]';
  const root = document.documentElement;
  let job = 0, held = null;
  const shown = el => el && el.isConnected && el.offsetParent !== null;
  const where = x => x.getBoundingClientRect().top + window.scrollY;
  /* scroll by however far the held control has moved in the page since the last look */
  function settle() {
    const h = held; if (!h) return false;
    let d = null;
    if (shown(h.el)) { const y = where(h.el); d = y - h.yEl; h.yEl = y; }
    else { const b = h.id && document.getElementById(h.id); if (shown(b)) { const y = where(b); d = y - h.yBox; h.yBox = y; } }
    if (d === null) { held = null; root.style.overflowAnchor = ''; return false; }   /* it went away, a tab switch or a closed panel */
    if (Math.abs(d) >= 1) {
      /* near the end of the page there may be no room left to scroll into: make exactly enough */
      const short = window.scrollY + d - (root.scrollHeight - window.innerHeight);
      if (d > 0 && short > 0) root.style.minHeight = (root.scrollHeight + Math.ceil(short)) + 'px';
      window.scrollBy({ top: d, behavior: 'instant' });
    }
    return true;
  }
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('button, input, label, select, .seg, [role="button"]');
    if (!el || el.closest(SKIP)) return;
    /* the control may be rebuilt by its own handler; fall back to the nearest named box around it */
    let box = el.parentElement; while (box && box !== document.body && !box.id) box = box.parentElement;
    const id = box && box !== document.body ? box.id : '';
    held = { el, id, yEl: where(el), yBox: id ? where(box) : 0 };
    /* held on the root: a minimum height on the tab would stop its last card's
       margin collapsing through, and the page would lose that margin anyway */
    root.style.minHeight = Math.max(root.scrollHeight, parseFloat(root.style.minHeight) || 0) + 'px';
    /* the browser's own scroll anchoring would correct the same movement a second time */
    root.style.overflowAnchor = 'none';
    const me = ++job, t0 = performance.now();
    /* then keep looking for a moment, for simulations that animate their answer in */
    const loop = () => {
      if (me !== job || !settle()) return;
      if (performance.now() - t0 < 1500) requestAnimationFrame(loop); else { held = null; root.style.overflowAnchor = ''; }
    };
    requestAnimationFrame(loop);
  }, true);
  /* once the press's own handlers have run, before anything is painted */
  window.addEventListener('click', settle);
  /* a new tab lets the page go back to its own height */
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('.tab')) root.style.minHeight = '';
  });
})();
