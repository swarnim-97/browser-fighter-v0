'use strict';
function checkCombat(C) {
  let count=0;
  const ok=(x,label)=>{if(!x)throw Error(label);count++};
  const eq=(x,y,label='')=>ok(x===y,label+' got '+x+' expected '+y);
  const near=(x,y)=>ok(Math.abs(x-y)<.00001,x+' ≠ '+y);
  const wait=(m,n,a={},b={})=>{for(let i=0;i<n;i++)m.step(a,b)};
  const duel=(gap=1)=>{const m=new C.Match(false);m.fighters[0].x=-gap/2;m.fighters[1].x=gap/2;return m};
  const dirs={f:[1,0],b:[-1,0],u:[0,1],d:[0,-1],df:[1,-1],db:[-1,-1],uf:[1,1],ub:[-1,1],N:[0,0]};
  function replay(entry,side){
    const m=duel(4), p=m.fighters[side],q=m.fighters[1-side], seen=[];
    function frame(d='N',press=''){
      const [x,y]=dirs[d], input={x:x*p.face,y,press};
      m.step(...(side?[{},input]:[input,{}]));
      const a=p.action;
      if(a?.kind==='attack'&&a.age===1) seen.push([a.id,a.hit.level,a.hit.damage,C.clip(p)]);
      if(a?.id==='qcbN3'&&a.queue.length)seen[0][2]=12;
    }
    for(const key of entry.keys) {
      const [,prefix,buttons]=key.match(/^(\D*)(\d+)$/);
      if(prefix==='fcu') for(let i=0;i<120;i++) frame('d');
      if(prefix==='ground') q.action={kind:'down',age:0,total:30};
      const sequence=({ff:['f','N','f'],qcf:['d','df','f'],qcbN:['d','db','b','N'],fcdf:['d','df'],fcu:['u'],ground:['d']})[prefix]||[prefix||'N'];
      for(const d of sequence.slice(0,-1))frame(d);
      frame(sequence.at(-1),buttons);
      for(let i=0;i<7;i++)frame();
    }
    for(let i=0;i<210;i++)frame();
    eq(seen.length,entry.keys.length,entry.tokens+' '+JSON.stringify(seen));
    seen.forEach(([id,l,n,clip],i)=>{
      eq(id,entry.keys.slice(0,i+1).join(' '));eq(l,entry.hits[i].level,id);eq(n,entry.hits[i].damage,id);
      ok(clip && clip!=='idle'&& !clip.includes('undefined'),id+' clip');
    });
  }
  for(const entry of C.catalog)for(const side of [0,1])replay(entry,side);
  for(const key of C.disabled)ok(!C.paths.has(key),'disabled '+key);
  for(const [i,layout] of C.layouts.entries()){
    for(const [j,k] of layout.entries()){
      const s=new Set([k]),v=C.keys(s,s,i);
      eq(j<4?[v.y,v.x,v.y,v.x][j]:v.press,[1,-1,-1,1,'1','2','3','4'][j]);
    }
  }
  for(const [k,dmg,level] of [['1',5,'h'],['2',12,'h'],['3',15,'h'],['4',18,'m'],['1 2',15,'h'],['2 3',21,'h'],['2 d3',8,'l'],['ff3 4 4',10,'h'],['ff3 4 d4',8,'l'],['qcf2',33,'m']]){
    eq(C.paths.get(k).damage,dmg);eq(C.paths.get(k).level,level);
  }
  let m=duel(4), [a,b]=m.fighters;
  wait(m,10,{x:1}); near(a.x,-1.6);
  m.step();m.step({x:1}); // first press too old
  near(a.x,-1.56);m.step();wait(m,12,{x:1});near(a.x,-.76);
  m=duel(4);[a,b]=m.fighters;
  wait(m,6,{y:1});wait(m,12);near(a.z,.6);
  m=duel(4);a=m.fighters[0];wait(m,6,{y:1});eq(a.y,0);
  wait(m,18,{y:1,x:1});near(a.y,.8);wait(m,18,{x:1});near(a.y,0);near(a.x,-1);
  m=duel();[a,b]=m.fighters;a.x=1;b.x=-1;m.step({x:-1},{x:1});near(a.x,.96);near(b.x,-.96);
  a.x=b.x=6;C.constrain([a,b]);near(C.distance(a,b),.7);ok(Math.max(a.x,b.x)<=6.000001,'boundary');
  m=duel();[a,b]=m.fighters;
  for(const [dx,dz,yes] of [[1.55,0,true],[1.551,0,false],[1,.81,false],[1,.6,true]]){
    b.x=a.x+dx;b.z=dz;eq(C.touches(a,b,C.paths.get('1')),yes);
  }
  for(const [press,def,damage] of [['1',{},0],['4',{x:1},0],['1',{y:-1},0],['4',{y:-1},18],['4',{x:1,y:-1},18]]){
    m=duel();m.step({press},def);wait(m,20,{},def);eq(m.fighters[1].hp,144-damage,press+' defense');
  }
  for(const [def,damage] of [[{},15],[{x:1,y:-1},0]]){
    m=duel();m.step({y:-1,press:'4'},def);wait(m,22,{},def);eq(m.fighters[1].hp,144-damage);
  }
  m=duel();m.step({press:'1'});wait(m,12);eq(m.fighters[1].stun,8);wait(m,8);eq(m.fighters[1].stun,0);
  m=duel();m.step({press:'1'},{press:'2'});wait(m,12);[a,b]=m.fighters;
  eq(a.hp,132);eq(b.hp,139);eq(a.stun,18);near(b.x,.7);wait(m,20);eq(b.hp,139);
  m=duel();m.step({press:'1'});m.step();m.step({press:'3'});eq(m.fighters[0].action.id,'13');
  for(const gap of [20,21]){
    m=duel(4);m.step({press:'1'});wait(m,gap-1);m.step({press:'2'});wait(m,2);
    eq(m.fighters[0].action.id,gap===20?'1 2':'1');
  }
  for(const [press,escape] of [['13','1'],['24','2']])for(const broken of [true,false]){
    m=duel(.75);m.step({press});wait(m,14);b=m.fighters[1];eq(b.pose,'caught');
    wait(m,11);m.step({},{press:broken?escape:'4'});eq(b.hp,broken?144:114);
    if(!broken){eq(b.pose,'down');wait(m,30,{},{x:1});near(b.x,.975);eq(b.action,null)}
  }
  m=duel(1);m.step({press:'13'});wait(m,35);eq(m.fighters[1].hp,144);
  m=duel(.75);m.step({press:'13'},{y:-1});wait(m,30,{},{y:-1});eq(m.fighters[1].hp,144);
  m=duel(.9);m.step({y:-1});m.step({x:1,y:-1,press:'2'});wait(m,6);m.step({press:'2'});wait(m,30);
  b=m.fighters[1];eq(b.action?.kind,'launched');wait(m,30);eq(b.action,null);
  for(const r of [2,2.001]){
    const counts={};
    for(let i=0;i<100;i++){
      const c=C.choose(r,()=> (i+.5)/100);
      const name=C.attackChoices.includes(c)?'attack':c;
      counts[name]=(counts[name]||0)+1;
    }
    eq(JSON.stringify(counts),JSON.stringify(r===2?{attack:45,guard:20,duck:10,retreat:15,step:5,idle:5}:{approach:70,dash:10,step:10,idle:10}));
  }
  for(let i=0;i<7;i++){
    const rolls=[0,(i+.5)/7];eq(C.choose(1,()=>rolls.shift()),C.attackChoices[i]);
  }
  m=new C.Match(true,()=>.1);wait(m,12,{x:1});eq(m.bot.plan,null);m.step();
  eq(m.bot.plan.at,12);near(m.bot.plan.seen.x,-1.45);eq(m.bot.plan.seen.state,'idle');
  eq(m.bot.plan.choice,'approach');wait(m,23);eq(m.bot.plan.at,12);
  m.fighters[1].stun=2;m.step();eq(m.bot.plan.at,12);wait(m,24);eq(m.bot.plan.at,60);
  m=new C.Match(true,()=>.7);m.fighters[0].x=.1;wait(m,12);
  for(let i=0;i<24;i++){m.step();eq(m.fighters[1].guard,'low')}
  for(const [hp1,hp2,w] of [[144,144,-1],[90,70,0],[45,46,1]]){
    m=duel();m.tick=3599;m.fighters[0].hp=hp1;m.fighters[1].hp=hp2;m.step();
    eq(m.winner,w);eq(m.wins[0]+m.wins[1],w<0?0:1);wait(m,179);eq(m.phase,'between');
    m.step();eq(m.tick,0);eq(m.fighters[1].hp,144);eq(m.round,2);
  }
  m=duel();m.fighters.forEach(p=>p.hp=1);m.step({press:'1'},{press:'1'});wait(m,12);
  eq(m.winner,-1);eq(m.fighters[1].hp,0);eq(m.events.at(-1).type,'ko');
  m=duel();m.wins[0]=1;m.fighters[1].hp=1;m.step({press:'4'},{press:'4'});wait(m,16);wait(m,180);
  eq(m.phase,'result');eq(m.winner,0);
  // Independent collision tests for the three angled throws against a committed foe.
  for(const [axis,damage,escape] of [[[0,1],45,'1'],[[0,-1],40,'2'],[[1,0],50,null]]){
    for(const broken of [false,true]){
      m=duel(.75);b=m.fighters[1];b.axis=axis;b.action={kind:'charge',age:0,total:28};
      m.step({press:'13'});wait(m,14);eq(b.grab?.damage,damage);eq(b.grab?.escape,escape);
      m.step({},{press:broken?(escape||'1'):''});wait(m,12);
      eq(b.hp,broken&&escape?144:144-damage);
    }
  }
  for(const [input,damage,escape] of [[{x:1,y:-1,press:'12'},40,'12'],[{x:-1,press:'23'},35,'2']]){
    for(const broken of [true,false]){
      m=duel(.7);m.step(input);wait(m,14);b=m.fighters[1];eq(b.grab?.escape,escape);
      m.step({},{press:broken?escape:''});wait(m,12);eq(b.hp,broken?144:144-damage);
    }
  }
  m=duel(.75);m.step({x:-1,press:'13'});m.step();m.step({},{press:'1'});wait(m,12);
  eq(m.fighters[1].hp,134);eq(m.fighters[1].pose,'down');
  for(const early of [true,false]){
    m=duel();m.step({y:-1});m.step({x:-1,y:-1});m.step({x:-1});m.step({press:'3'});
    wait(m,early?7:18);m.step({press:'2'});b=m.fighters[1];
    if(early)wait(m,11);
    eq(b.hp,early?132:129,'sway timing');
  }
  m=duel();m.step({press:'1234'});wait(m,2);eq(C.clip(m.fighters[0]),'charge');
  for(const [key,clip] of [['1','highJab'],['2','highCross'],['3','highLeftKick'],['4','midRightKick'],['13','throw'],['fcdf2 2','launcher'],['d1','hammer'],['f14','shoulder'],['ff4','flip'],['qcf2','drive']]){
    eq(C.clip({action:{kind:'attack',hit:C.paths.get(key)}}),clip);
  }
  for(const pose of ['idle','walk','crouch','jump','step','guard','hit','down','rise','ko'])eq(C.clip({pose}),pose);
  for(const press of ['12','1']){
    m=duel(3);m.step({y:-1});m.step({y:-1,x:1});m.step({x:1,press});wait(m,2);
    if(press==='1')eq(m.fighters[0].action,null,'disabled quarter circle');
  }
  for(const buttons of [{x:-1,y:-1,press:'12'},{x:-1,press:'12'}]){
    m=duel(2);m.step(buttons);wait(m,3);eq(m.fighters[0].action,null,'disabled chord');
  }
  m=duel(1.52);m.step({press:'4'},{y:1});wait(m,20);eq(m.fighters[1].hp,144,'corner sidestep');
  m=duel();m.step({press:'1'});C.clearInput(m.fighters[0]);wait(m,3);eq(m.fighters[0].action,null);
  m=duel(4);m.step({press:'1'});wait(m,6);m.step({press:'2'});wait(m,7);
  eq(m.fighters[0].action.id,'1');m.step();eq(m.fighters[0].action.id,'1 2');eq(m.fighters[0].action.age,1);
  // Exercise an actual airborne target and a ground-only strike.
  for(const [kind,press,damage] of [['launched','1',5],['down','2',16]]){
    m=duel(1);b=m.fighters[1];b.action={kind,age:0,total:30};
    m.step({press,y:kind==='down'?-1:0});wait(m,19);eq(b.hp,144-damage);
  }
  for(const status of ['stun','action','grab']){
    const bot=new C.Bot(()=>.33), self=duel().fighters[1];
    const masked={x:-2,z:0,pose:'walk',get keys(){throw Error('CPU read inputs')}};
    for(let i=0;i<12;i++)bot.read(i,self,masked);
    self[status]=1;bot.read(12,self,masked);eq(bot.plan,null,'locked CPU '+status);
  }
  for(let i=0;i<7;i++){
    const values=[0,(i+.2)/7],sim=new C.Match(true,()=>values.shift()??.99);
    sim.fighters[0].x=.45;wait(sim,34);
    eq(sim.fighters[1].action?.id,C.attackChoices[i],'CPU via input');
  }
  // Complete matches without injecting health, forcing winners or skipping ticks.
  let seed=805;
  for(let i=0;i<3;i++){
    const sim=new C.Match(true,()=>((seed=seed*16807%2147483647)/2147483647));
    for(let step=0;step<18000 && sim.phase!=='result';step++){
      const [p,q]=sim.fighters,x=Math.sign(q.x-p.x)||1;
      sim.step(C.distance(p,q)>1.29?{x}:step%39===0?{y:-1,press:'4'}:{});
      if(C.distance(p,q)<.69999||Math.max(Math.hypot(p.x,p.z),Math.hypot(q.x,q.z))>6.00001)throw Error('arena bounds');
    }
    eq(sim.phase,'result','full match');eq(Math.max(...sim.wins),2);
  }
  return count;
}
if(typeof module!=='undefined') console.log('Combat checks:',checkCombat(require('../site/combat.js')));
