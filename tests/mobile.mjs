// Chrome DevTools touch events at iPhone 16 CSS dimensions. No keyboard or
// element.click() shortcuts. Use normal animation first, then step combat
// manually for assertions with precise tick windows on slow software WebGL.
export async function testMobile({send,js,check,ready,snap,url}) {
  const element = selector => 'document.querySelector('+JSON.stringify(selector)+')';
  const bounds = selector => js('('+element(selector)+').getBoundingClientRect().toJSON()');
  async function point(selector, id=1, horizontal=.5, vertical=.5) {
    const box=await bounds(selector);
    if (!box.width || !box.height) throw Error('Missing control '+selector);
    return {x:box.left+box.width*horizontal,y:box.top+box.height*vertical,id};
  }
  const dispatch = (type,...touchPoints) => send('Input.dispatchTouchEvent',{type,touchPoints});
  const start = (...points) => dispatch('touchStart',...points);
  const end = () => dispatch('touchEnd');
  async function tap(selector) {
    await start(await point(selector));
    await end();
  }
  const control = code => '[data-code="'+code+'"]';
  const portrait = {width:393,height:852}, landscape={width:852,height:393};
  async function resize(size) {
    await send('Emulation.setDeviceMetricsOverride',{...size,mobile:true,deviceScaleFactor:3});
    await ready('innerWidth==='+size.width+' && innerHeight==='+size.height);
  }
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await resize(portrait);
  await send('Page.navigate',{url:url+'?touch-test'});
  await ready("typeof Game!=='undefined' && Game.stage?.scene.getFrameId()>2 && document.querySelector('main.touch.home')!==null");
  async function pickerLayout() {
    const {width,height}=await js('({width:innerWidth,height:innerHeight})');
    for(const selector of ['#p1Pick button:first-child','#p1Pick button:last-child','#cpuPick button:first-child','#cpuPick button:last-child','#play']){
      const r=await bounds(selector);
      if(r.width<39 || r.height<39 || r.left<0 || r.right>width+1 || r.bottom>height+1)
        throw Error('Picker target off screen '+selector+' '+JSON.stringify(r));
      await check(element(selector)+'.contains(document.elementFromPoint('+(r.x+r.width/2)+','+(r.y+r.height/2)+'))');
    }
    await check("[...document.querySelectorAll('.identity')].every(el=>el.scrollWidth<=el.clientWidth+1)");
  }
  await pickerLayout();
  await tap('#p1Pick button:last-child');
  await tap('#cpuPick button:last-child');
  await check("p1Pick.dataset.fighter==='tala' && cpuPick.dataset.fighter==='vesper'");
  await snap('touch-home');
  await resize(landscape);
  await pickerLayout();
  await tap('#p1Pick button:last-child');
  await tap('#cpuPick button:first-child');
  await check("p1Pick.dataset.fighter==='vesper' && cpuPick.dataset.fighter==='rivet'");
  await snap('touch-roster-wide');
  for(const size of [{width:320,height:568},{width:568,height:320},{width:852,height:305},portrait]){
    await resize(size);
    await pickerLayout();
  }
  await tap('#p1Pick button:last-child');
  await tap('#cpuPick button:first-child');
  await check("p1Pick.dataset.fighter==='rook' && cpuPick.dataset.fighter==='tala'");
  console.log('PASS: portrait and landscape roster controls, side exchange and selection across rotation');

  await tap('#play');
  await ready("Game.state==='fight' && Game.match.tick>0 && Game.mixer.playing");
  const lineup="document.querySelector('.red .name').textContent.includes('Rook') && document.querySelector('.blue .name').textContent.includes('Tala') && !!Game.stage.scene.getTransformNodeByName('fighter-0-rook') && !!Game.stage.scene.getTransformNodeByName('fighter-1-tala')";
  await check(lineup);
  await check("getComputedStyle(document.querySelector('footer')).display==='none'");
  async function layout() {
    const {width,height}=await js('({width:innerWidth,height:innerHeight})');
    for(const button of ['#pause','#help',...['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyS','KeyZ','KeyX'].map(control)]){
      const r=await bounds(button);
      if(r.width<39 || r.height<39 || r.left<0 || r.top<0 || r.right>width+1 || r.bottom>height+1)
        throw Error(button+' is out of bounds or too small '+JSON.stringify(r));
      await check(element(button)+'.contains(document.elementFromPoint('+(r.left+r.width/2)+','+(r.top+r.height/2)+'))');
    }
    await check("scrollX===0 && scrollY===0 && visualViewport.scale===1");
    await ready("Math.abs(Game.stage.engine.getAspectRatio(Game.stage.camera)-arena.clientWidth/arena.clientHeight)<.01");
  }
  await layout();
  const right=await point(control('ArrowRight'));
  await start(right);
  await ready("Game.match.fighters[0].history.some(h=>h.dir==='f')");
  await end();
  await ready("Game.match.fighters[0].dir==='N' && Game.match.tick>55");
  await snap('touch-portrait');
  await tap(control('KeyS'));
  await ready("Game.match.fighters[0].history.some(h=>h.press==='2')");
  await check("!document.querySelector('.down')");
  await tap('#pause');
  await ready("Game.state==='paused' && touchControls.hidden");
  await tap('#again');
  await ready("Game.state==='fight' && !touchControls.hidden");
  await tap('#help');
  await ready("Game.guide && touchControls.hidden");
  await tap('#close');
  await ready("!Game.guide");
  await tap('#sound');await check('Game.mixer.muted');
  await tap('#sound');await check('!Game.mixer.muted');
  await resize(landscape);
  await layout();
  await snap('touch-landscape');
  await start(await point(control('ArrowLeft')));
  await ready("Game.match.fighters[0].dir==='b'");
  await dispatch('touchCancel');
  await ready("Game.match.fighters[0].dir==='N' && !document.querySelector('.down')");
  // Exercise smaller devices and a reduced height with browser chrome visible.
  for (const size of [{width:320,height:568},{width:375,height:667},{width:568,height:320},{width:852,height:305},landscape]) {
    await resize(size);
    await layout();
  }
  console.log('PASS: touch Play, movement, menu, volume, orientation, layout and cancellation');

  // Pause the frame scheduler only in this disposable tab. Touch event
  // handlers and the actual game tick continue to run unchanged.
  await js("window.requestAnimationFrame=()=>0; true");
  await new Promise(resolve=>setTimeout(resolve,200));
  const tick = n => js('for(let i=0;i<'+n+';i++) Game.tick()');
  const reset = (gap=1) => js(`Game.match.reset();Game.match.cpu=false;
    Game.match.fighters[0].x=0;Game.match.fighters[1].x=${gap};true`);
  const p='Game.match.fighters[0]';
  const action=id=>check(p+'.action?.id==='+JSON.stringify(id));
  for(const [index,code] of ['KeyA','KeyS','KeyZ','KeyX'].entries()){
    await reset();await tap(control(code));await tick(3);await action(String(index+1));
  }
  await reset(3);
  const forward=await point(control('ArrowRight')), back=await point(control('ArrowLeft'));
  await start(forward);await tick(5);await check(p+'.x>0');
  await dispatch('touchMove',await point('#pad',1,.22,.8));
  await ready("document.querySelector('[data-code=ArrowDown].down') && document.querySelector('[data-code=ArrowLeft].down')");
  await tick(2);await check(p+".guard==='low'");
  await dispatch('touchMove',await point(control('ArrowDown')));
  await ready("document.querySelector('[data-code=ArrowDown].down') && !document.querySelector('[data-code=ArrowLeft].down')");
  await tick(8);await check(p+".pose==='crouch'");
  await end();await tick(1);await check(p+".dir==='N'");
  await reset(3);await tap(control('ArrowRight'));await tick(2);
  await start(forward);await tick(1);await check(p+".action?.kind==='dash'");await end();
  await reset();await tap(control('ArrowUp'));await tick(2);await check(p+".action?.kind==='step'");
  await reset();await start(await point(control('ArrowUp')));await tick(9);await check(p+".y>0");await end();

  await reset();
  const down=await point(control('ArrowDown')), kick=await point(control('KeyX'),2);
  await start(down);await tick(3);await start(down,kick);await tick(3);await action('d4');
  await end();await tick(17);await check('Game.match.fighters[1].hp===129');
  await reset(.75);await start(await point(control('KeyA')),await point(control('KeyZ'),2));await tick(3);
  await action('13');await end();await tick(25);await check('Game.match.fighters[1].hp===114');
  await reset();await tap(control('KeyA'));await tick(8);await tap(control('KeyS'));await tick(8);await action('1 2');
  // The keyboard and D-pad must coexist and release independently.
  await reset(3);
  await send('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowLeft',key:'ArrowLeft'});
  await start(back);await tick(3);await end();await tick(2);await check(p+".dir==='b'");
  await send('Input.dispatchKeyEvent',{type:'keyUp',code:'ArrowLeft',key:'ArrowLeft'});
  await tick(1);await check(p+".dir==='N'");
  await reset();await start(back);await tick(2);
  await js("window.dispatchEvent(new Event('blur'))");await end();await check("Game.state==='paused' && !document.querySelector('.down')");
  await tap('#again');await tick(1);await check(p+".dir==='N'");
  await js('Game.match.wins=[1,0];Game.match.fighters[1].hp=0;true');await tick(181);
  await check("Game.state==='result' && touchControls.hidden");await tap('#again');
  await check("Game.state==='fight' && Game.match.round===1 && !touchControls.hidden");
  await check(lineup);
  await tap('#pause');await tap('#home');await check("Game.state==='home' && touchControls.hidden");
  console.log('PASS: all four attacks, diagonals, crouch, dash, step, jump, low damage, throw, string, blur, results and touch rematch');
}
