// Dependency-free integration runner. Chrome DevTools uses a private pipe.
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import {join,dirname} from 'node:path';
import {once} from 'node:events';
import {setTimeout as sleep} from 'node:timers/promises';
const here=dirname(fileURLToPath(import.meta.url));
const cache=join(homedir(),'.cache/puppeteer/chrome');
const chrome=process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 ...(existsSync(cache)?readdirSync(cache).map(v=>join(cache,v,'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')):[]),
 '/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>existsSync(f));
if(!chrome)throw Error('Set CHROME to the installed browser executable.');
const profile=mkdtempSync(join(here,'profile-'));
const proc=spawn(chrome,['--headless=new','--disable-background-networking','--no-first-run','--no-default-browser-check','--disable-extensions','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']});
let stderr='',seq=0,buf='',sessionId;
const calls=new Map(),errors=[];
proc.stderr.on('data',d=>stderr=(stderr+d).slice(-2400));
proc.stdio[4].on('data',d=>{
  buf+=d;const parts=buf.split('\0');buf=parts.pop();
  for(const s of parts){
    const message=JSON.parse(s);
    if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.exception?.description);
    if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error')errors.push(message.params.args.map(a=>a.value).join(' '));
    calls.get(message.id)?.(message);calls.delete(message.id);
  }
});
function send(method,params={},target=sessionId){
  return new Promise((resolve,reject)=>{
    const id=++seq;
    const timer=setTimeout(()=>reject(Error(method+' timed out. '+stderr)),20000);
    calls.set(id,m=>{clearTimeout(timer);if(m.error)reject(Error(JSON.stringify(m.error)));else resolve(m.result)});
    proc.stdio[3].write(JSON.stringify({id,method,params,sessionId:target})+'\0');
  });
}
async function js(expression){
  const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description+' '+errors.join('\n'));
  return r.result.value;
}
async function check(expr){
  if(!await js(expr)){
    const details=await js("({state:Game.state,tick:Game.match.tick,pose:Game.match.fighters[0].pose,history:Game.match.fighters[0].history.slice(-6),held:[...document.querySelectorAll('.down')].map(b=>b.dataset.code)})");
    throw Error('Chrome check failed: '+expr+' '+JSON.stringify({details,errors}));
  }
}
async function ready(expression){
  for(let i=0;i<100;i++){
    if(await js(expression))return;
    await sleep(100);
  }
  await check(expression);
}
async function key(code,type='keyDown'){await send('Input.dispatchKeyEvent',{type,code,key:code.replace('Key','')})}
async function tap(code){await key(code);await key(code,'keyUp')}
async function snap(name){
  if(!process.argv.includes('--screenshots') || (process.argv.includes('--mobile') && !name.startsWith('touch-')))return;
  const {data}=await send('Page.captureScreenshot',{format:'png'});
  writeFileSync(join(here,name+'.png'),Buffer.from(data,'base64'));
}
try{
  console.log((await send('Browser.getVersion')).product);
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await send('Runtime.enable');await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:new URL('../site/index.html',import.meta.url).href});
  for(let i=0;i<100;i++){await sleep(100);if(await js("typeof Game!=='undefined' && Game.stage?.scene.getFrameId()>2 || !!document.querySelector('#error:not([hidden])')"))break}
  console.log('Scene:',await js("document.querySelector('#error')?.textContent || Game.stage.scene.meshes.length"),errors);
  await check("Game.state==='home' && Game.stage.scene.getFrameId()>1");
  await snap('home');
  // Collect the actual rendered mesh counts, not just the picker text.
  const sceneSize=()=>js('[Game.stage.scene.meshes.length,Game.stage.scene.transformNodes.length]');
  const baseline=await sceneSize();
  const selection=async(left,right)=>{
    await check(`p1Pick.dataset.fighter==='${left}' && cpuPick.dataset.fighter==='${right}' &&
      !!Game.stage.scene.getTransformNodeByName('fighter-0-${left}') &&
      !!Game.stage.scene.getTransformNodeByName('fighter-1-${right}') &&
      Game.stage.scene.transformNodes.filter(n=>n.name.startsWith('fighter-')).length===2`);
    const frame=await js('Game.stage.scene.getFrameId()');
    await ready('Game.stage.scene.getFrameId()>'+frame);
  };
  await selection('flint','rivet');
  await tap('ArrowRight');await tap('ArrowDown');
  await selection('tala','vesper');await snap('roster-tala-vesper');
  await tap('ArrowLeft');await tap('ArrowUp');
  await selection('flint','rivet');
  await tap('ArrowLeft');await tap('ArrowDown');await tap('ArrowDown');
  await selection('fenn','rook');await snap('roster-fenn-rook');
  await tap('ArrowRight');await tap('ArrowUp');await tap('ArrowUp');
  await selection('flint','rivet');
  const ids=['flint','tala','rivet','vesper','rook','fenn'];
  const poses=new Set();
  for(const id of ids){
    // Run an isolated kick through the normal collision and pose pipeline.
    const stance=await js(`(()=>{
      const model=Game.stage.scene.getTransformNodeByName('fighter-0-${id}');
      const bout=new Combat.Match(false);
      bout.fighters[0].x=-.5;bout.fighters[1].x=.5;
      const joints=model.getChildTransformNodes(true);
      const pose=()=>joints.map(n=>n.position.asArray().map(x=>x.toFixed(3)).join(',')).join('|');
      Game.stage.render(bout,0,false);
      const idle=pose();
      for(let i=0;i<17;i++)bout.step(i===0?{press:'4'}:{},{y:-1});
      Game.stage.render(bout,.28,false);
      if(bout.fighters[1].hp!==126 || pose()===idle || pose().includes('NaN'))throw Error('Kick failed for ${id}');
      return idle;
    })()`);
    poses.add(stance);
    await tap('ArrowRight');
    if(id==='tala')await selection('rivet','tala');
  }
  if(poses.size!==ids.length)throw Error('Each fighter needs a distinct starting stance');
  await tap('ArrowDown');
  await selection('flint','rivet');
  if(String(baseline)!==String(await sceneSize()))throw Error('Switching fighters leaked meshes or nodes');
  await tap('ArrowLeft');await tap('ArrowDown');
  await selection('fenn','vesper');
  console.log('PASS: six desktop fighters, side exchange, wraparound and stable rig count');

  console.log('Browser combat assertions:',await js(readFileSync(join(here,'check.js'),'utf8')+'\ncheckCombat(Combat)'));
  await check("getComputedStyle(document.querySelector('#touchControls')).display==='none'");
  await tap('Enter');
  await ready("Game.state==='fight' && Game.match.tick>0 && Game.mixer.playing && Game.mixer.ctx.state==='running'");
  await check("document.querySelector('.red .name').textContent.includes('Fenn') && document.querySelector('.blue .name').textContent.includes('Vesper')");
  await js('while(Game.match.tick<56)Game.tick()');await sleep(220);await snap('fight');
  await js("Game.match.reset();Game.match.fighters[0].x=0;Game.match.fighters[1].x=1");
  await tap('KeyA');await js("for(let i=0;i<14;i++)Game.tick()");
  await check("Game.match.fighters[0].history.some(e=>e.press==='1')");
  await js("Game.match.reset();Game.match.fighters[0].x=0;Game.match.fighters[1].x=1.4");
  await key('ArrowUp');await js("for(let i=0;i<22;i++)Game.tick()");
  await key('ArrowUp','keyUp');
  await check(`(()=>{
    const m=new Combat.Match(false);
    for(const [dx,dz,lift] of [[1,0,.8],[.7,.6,0],[0,2,0],[-3,1,0],[12,0,0]]){
      const [a,b]=m.fighters;
      a.x=-dx/2;b.x=dx/2;a.z=-dz/2;b.z=dz/2;a.y=lift;
      Game.stage.render(m,1,false);
      for(const p of [a,b])for(const h of [0,1.95]){
        const v=Game.stage.project(p.x,p.y+h,p.z);
        if(v.x<0||v.x>innerWidth||v.y<0||v.y>innerHeight)return false;
      }
    }
    return true;
  })()`);
  await tap('KeyM');await check("Game.guide && !Game.mixer.playing && document.querySelectorAll('#rows tr').length===Combat.catalog.length");
  await tap('Escape');await tap('KeyV');await check('Game.mixer.muted');
  await tap('KeyV');await tap('Minus');await check('!Game.mixer.muted && Game.mixer.volume===.4');
  await key('ArrowRight');await js("window.dispatchEvent(new Event('blur'))");
  await check("Game.state==='paused' && !Game.match.fighters[0].pending");
  await key('ArrowRight','keyUp');await tap('Escape');await check("Game.state==='fight'");
  await js("Game.match.round=1;Game.match.wins=[0,0];Game.match.tick=3599;Game.match.fighters[1].hp=1;Game.tick();for(let i=0;i<180;i++)Game.tick()");
  await check("Game.match.round===2 && Game.match.wins[0]===1");
  await selection('fenn','vesper');
  await js("Game.match.fighters[1].hp=0;Game.tick();for(let i=0;i<180;i++)Game.tick()");
  await check("Game.state==='result' && outcome.textContent==='You win'");
  await snap('result');
  await tap('Enter');await check("Game.state==='fight' && Game.match.round===1 && !Game.match.wins.some(Boolean)");
  await selection('fenn','vesper');
  await check(`(()=>{
    let i=0,seed=336;Game.match.rng=Game.match.bot.rng=()=>((seed=seed*16807%2147483647)/2147483647);
    while(Game.state==='fight'&&i++<23000)Game.tick();
    return Game.state==='result'&&Game.match.wins[1]===2&&outcome.textContent==='CPU wins';
  })()`);
  await tap('Enter');
  await tap('Escape');await tap('KeyH');await check("Game.state==='home'");
  await check("Object.keys(Sound.cues).every(k=>Game.mixer.buffers[k].duration>0)");
  if(process.argv.includes('--mobile')){
    const {testMobile}=await import('./mobile.mjs');
    await testMobile({send,js,check,ready,snap,url:new URL('../site/index.html',import.meta.url).href});
  }
  if(errors.length)throw Error(errors.join('\n'));
  console.log('PASS: Chrome WebGL, CPU, keyboard, audio, focus, round reset, result and rematch');
}finally{
  const closed=once(proc,'exit');proc.kill('SIGTERM');await Promise.race([closed,sleep(1600)]);
  if(proc.exitCode!==null||proc.signalCode)rmSync(profile,{recursive:true,force:true,maxRetries:4});
}
