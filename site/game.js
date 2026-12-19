'use strict';
const Game=(()=>{
  const $=id=>document.getElementById(id), show=(id,on)=>$(id).hidden=!on;
  const mixer=new Sound.Mixer(),held=new Set(),pressed=new Set();
  const touch=createTouchControls($('touchControls'));
  const players=[...document.querySelectorAll('.player')];
  let state='home',guide=false,match=new Combat.Match(),stage,time=0;
  let last=performance.now(),bank=0;
  const pickers=[$('p1Pick'),$('cpuPick')];
  const choices=[0,2]; // Preserve the two chosen fighters through rounds and rematches.
  function updateLineup(){
    const pair=choices.map(n=>Fighters.roster[n]);
    stage.select(pair);
    pair.forEach(({id,name,style},side)=>{
      const picker=pickers[side];
      picker.dataset.fighter=id;
      picker.querySelector('strong').textContent=name;
      picker.querySelector('.styleName').textContent=style;
      picker.querySelectorAll('.slots i').forEach((slot,i)=>slot.classList.toggle('selected',choices[side]===i));
      players[side].querySelector('.name span').textContent=(side?'CPU · ':'P1 · ')+name;
    });
  }
  function choose(side,step){
    if(state!=='home'||guide)return;
    const count=Fighters.roster.length;
    const next=(choices[side]+step+count)%count;
    // A pick of the other fighter exchanges sides, so both remain distinct.
    if(choices[1-side]===next) choices[1-side]=choices[side];
    choices[side]=next;
    updateLineup();
    mixer.play('ui');
  }
  const notes=['',''],expires=[0,0];
  function clear(){
    held.clear();pressed.clear();touch.clear();match.fighters.forEach(Combat.clearInput);
  }
  function burst(e){
    const p=match.fighters[e.side];
    const point=stage.project(p.x+p.axis[0]*.26,p.y+({h:1.42,m:1,l:.34}[e.level]||.8),p.z+p.axis[1]*.26);
    for(let i=0;i<11;i++){
      const ray=document.createElement('i'),turn='rotate('+(i*33+Math.random()*18)+'deg) ';
      ray.className='burst '+e.type;
      ray.style.left=point.x+'px';ray.style.top=point.y+'px';
      $('sparks').append(ray);
      ray.animate([{transform:turn+'translateX(.1em) scale(1.35)'},{transform:turn+'translateX('+(2+Math.random()*5)+'em) scale(.2)',opacity:0}],
        {duration:200+Math.random()*125,easing:'ease-out'}).onfinish=()=>ray.remove();
    }
  }
  function refresh(){
    const home=state==='home',modal=guide||state==='paused'||state==='result';
    $('game').classList.toggle('home',home);
    show('start',home);show('intro',home);show('hud',!home);
    show('touchControls',state==='fight'&&!guide);show('pause',state==='fight'&&!guide);
    show('modal',modal);show('guide',guide);show('menu',!guide);
    if(modal&&!guide){
      const paused=state==='paused';
      $('outcome').textContent=paused?'Paused':match.winner===0?'You win':'CPU wins';
      $('eyebrow').textContent=paused?'ROUND '+match.round:'FINAL  •  '+match.wins.join(' – ');
      $('again').innerHTML=paused?'<b>Resume</b><kbd>Esc</kbd>':'<b>Rematch</b><kbd>Enter ↵</kbd>';
    }
    mixer.score(state==='fight'&&!guide);
    last=performance.now();bank=0;clear();hud();
  }
  function start(){
    mixer.unlock();mixer.play('ui');match=new Combat.Match();expires.fill(0);state='fight';guide=false;refresh();
  }
  function home(){
    state='home';guide=false;match=new Combat.Match();mixer.play('ui');refresh();
  }
  function pause(){
    if(guide)return toggleGuide();
    if(!['fight','paused'].includes(state))return;
    state=state==='paused'?'fight':'paused';mixer.play('ui');refresh();
  }
  function toggleGuide(){
    guide=!guide;mixer.play('ui');refresh();
    if(guide){const el=document.querySelector('.scroll');el.scrollTop=0;el.focus()}
  }
  function volume(){
    mixer.update();$('sound').classList.toggle('off',mixer.muted||!mixer.volume);
    $('sound').ariaLabel=mixer.muted?'Unmute (V)':'Mute (V)';
    $('volume').value=Math.round(mixer.volume*100);
  }
  function mute(){mixer.muted=!mixer.muted;volume();mixer.play('ui')}
  function activate(){
    if(guide)return toggleGuide();
    if(state==='paused')pause();else if(state!=='fight')start();
  }
  $('pause').onclick=pause;$('again').onclick=activate;$('play').onclick=start;$('home').onclick=home;
  $('help').onclick=toggleGuide;$('close').onclick=toggleGuide;
  $('sound').onclick=mute;$('volume').oninput=e=>{mixer.volume=e.target.value/100;mixer.muted=false;volume()};
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    const k=e.code;
    if(guide && ['ArrowUp','ArrowDown','PageUp','PageDown','Space','Home','End'].includes(k))return;
    if(![...Combat.layouts[0],'Enter','Escape','KeyH','KeyM','KeyV','Minus','Equal','Space'].includes(k))return;
    e.preventDefault();if(e.repeat)return;
    if(state==='home'&&!guide&&k.startsWith('Arrow')){
      const side=(k==='ArrowLeft'||k==='ArrowRight')?0:1;
      choose(side,k==='ArrowRight'||k==='ArrowDown'?1:-1);
    }
    else if(k==='Enter')activate();
    else if(k==='Space' && e.target instanceof HTMLButtonElement)e.target.click();
    else if(k==='Escape')pause();
    else if(k==='KeyM')toggleGuide();
    else if(k==='KeyV')mute();
    else if(k==='Minus'||k==='Equal'){
      mixer.volume=Math.min(1,Math.max(0,mixer.volume+(k==='Minus'?-.05:.05)));mixer.muted=false;volume();
    }else if(k==='KeyH' && !guide && ['paused','result'].includes(state))home();
    else if(!guide&&state==='fight'){held.add(k);pressed.add(k)}
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  function blur(){
    clear();
    if(state==='fight'){state='paused';refresh()}
  }
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  function hud(){
    const between=match.phase==='between';
    show('banner',state==='fight'&&!guide&&(between||match.tick<52));
    if(state==='home')return;
    $('banner').textContent=between?(match.winner<0?'Draw':match.tick>=3600?'Time up': 'K.O.'):(match.tick<32?'Round '+match.round:'Fight!');
    $('clock').firstElementChild.textContent=Math.ceil((3600-match.tick)/60);
    $('clock').lastElementChild.textContent='Round '+match.round;
    match.fighters.forEach((p,i)=>{
      const el=players[i];
      el.querySelector('em').textContent=p.hp+' / 144';
      el.querySelector('.bar i').style.width=p.hp/1.44+'%';
      el.querySelectorAll('.pips i').forEach((pip,j)=>pip.classList.toggle('won',j<match.wins[i]));
      el.querySelector('small').textContent=match.tick>0&&match.tick<expires[i]?notes[i]:p.action?.id?Combat.display(p.action.id):'';
    });
  }
  function tick(){
    if(state==='home'){if(!guide)time+=1/60;return}
    if(state!=='fight'||guide)return;
    time+=1/60;
    // The tracking camera orbits with P1 on screen left. Map screen arrows
    // to world-relative inputs even after the fighters circle past 90 degrees.
    const [p,q]=match.fighters,sign=Math.sign(q.x-p.x)||p.face;
    const sampled=new Set([...held,...pressed]);
    touch.sample(sampled,pressed);
    const keys=Combat.keys(sampled,pressed);
    keys.x*=sign;
    keys.depth=sign;
    pressed.clear();match.step(keys);
    if(match.tick===0){expires.fill(0);clear()}
    for(const e of match.events){
      mixer.play(e.type);
      if(['block','break','hit','throw'].includes(e.type)){
        burst(e);
        notes[e.side]=e.damage?'−'+e.damage+' HP':e.type==='block'?'Guard':'Escape';
        expires[e.side]=match.tick+31;
        const piece=players[e.side].querySelector('.bar');
        piece.animate([{filter:'brightness(3)'},{filter:'none'}],{duration:160});
      }
    }
    if(match.phase==='result'){state='result';refresh()}
  }
  function frame(now){
    bank+=Math.min(250,Math.max(0,now-last));last=now;
    let changed=false;
    while(bank>=1000/60){bank-=1000/60;tick();changed=true}
    if(changed&&state==='fight'&&!guide)hud();
    stage.render(match,time,state==='home',touch.stageWidth);
    requestAnimationFrame(frame);
  }
  function setup(){
    const names={h:'High',m:'Mid',l:'Low',t:'Throw'};
    for(const {tokens,hits} of Combat.catalog){
      const row=$('rows').insertRow(),h=hits[0];
      row.insertCell().textContent=Combat.display(tokens);
      row.insertCell().textContent=h.reverse?'Reversal':h.escape?'Break '+h.escape.split('').join('+'):hits.length>3?hits.map(x=>x.level.toUpperCase()).join(' '):hits.map(x=>names[x.level]).join(' · ');
      row.insertCell().textContent=hits.map(x=>x.damage+(x.fallback?'*':'')).join(' / ');
    }
    for(let i=0;i<42;i++){
      const s=document.createElement('i');
      s.style.cssText='left:'+Math.random()*96+'%;top:'+(50+Math.random()*50)+'%;animation-duration:'+(3+Math.random()*7)+'s;animation-delay:-'+Math.random()*12+'s';
      $('sparks').append(s);
    }
    new ResizeObserver(()=>paintDojo($('sky'))).observe($('sky'));
    stage=buildStage($('arena'));
    pickers.forEach((picker,side)=>{
      const slots=picker.querySelector('.slots');
      for(const fighter of Fighters.roster)slots.append(document.createElement('i'));
      for(const button of picker.querySelectorAll('button'))button.onclick=()=>choose(side,Number(button.dataset.step));
    });
    updateLineup();refresh();requestAnimationFrame(frame);
  }
  try{setup()}catch(e){show('error',true);$('error').textContent='Unable to start the dojo. Check Chrome WebGL support. '+e.message;throw e}
  return {get match(){return match},get state(){return state},get guide(){return guide},stage,mixer,tick,hud};
})();
