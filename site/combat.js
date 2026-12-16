'use strict';
// Input tokens use relative directions and sorted simultaneous button digits.
// Numeric data from the two selected tables. See REFERENCES.md for exceptions.
const Combat = (() => {
  const frames = {h:[10,3,15], m:[14,3,18], l:[16,3,19], t:[12,2,20]};
  const catalog = [], paths = new Map();
  function add(tokens, levels, damage, flags={}) {
    const keys = tokens.split(' ');
    const hits = keys.map((key,i) => {
      const level = levels[i], tuple = frames[level];
      return {key, level, damage:damage[i] ?? {h:10,m:15,l:8,t:30}[level],
        fallback:damage[i]==null, start:tuple[0], active:tuple[1], total:tuple.reduce((a,b)=>a+b),
        ...(i===keys.length-1 ? flags : {})};
    });
    catalog.push({tokens,keys,hits});
    for(let i=0;i<keys.length;i++){
      const id=keys.slice(0,i+1).join(' ');
      if(!paths.has(id)) paths.set(id,hits[i]);
    }
  }
  add('1','h',[5]); add('2','h',[12]); add('3','h',[15]); add('4','m',[18]);
  add('1 2','hh',[5,15]); add('1 4','hl',[5,8]);
  add('2 3','hh',[12,21]); add('2 d3','hl',[12,8]);
  add('f2 3','hh',[12,20]); add('f2 d3','hl',[12,15]);
  add('f12','m',[32]); add('f14','m',[20]); add('df1','m',[10]);
  add('d1','m',[15]); add('d1 2','mm',[15,26]); add('d1 4 2','mlm',[15,15,21]);
  add('d4 2','lm',[15,20]); add('db3','l',[10]);
  for(const d of ['uf','u','ub']) add(d+'3 4','mm',[17,28]);
  add('ff2','m',[15]);
  add('ff3 4 4','mmh',[]); add('ff3 4 f4','mmm',[]); add('ff3 4 d4','mml',[]);
  add('ff4','m',[20],{counterLaunch:true});
  add('qcf2','m',[33]); add('qcbN1','m',[20]); add('qcbN3','l',[15]);
  add('qcbN3 2','lm',[12,21]); add('qcbN3 2 2','lml',[12,21,21]);
  add('fcdf2','m',[21]); add('fcdf2 1','mm',[21,25]); add('fcdf2 2','ml',[21,21],{launch:true});
  add('fcu234','m',[25]); add('ground2','l',[16],{ground:true});
  add('1 2 3 2 1 2 1 4 2 1','hhmhmhhlmm',[5,15]);
  add('1 2 3 1 4 2 1 4 2 1','hhmmlmhmlm',[5,15]);
  add('1 2 3 1 2','hhmmm',[5,15]);
  for(const [key,damage,escape] of [['13',30,'1'],['24',30,'2'],['df12',40,'12'],['b23',35,'2'],['ff12',35,'12']])
    add(key,'t',[damage],{escape});
  for(const key of ['b13','b24']) add(key,'t',[10],{reverse:true});
  const angles={left:[45,'1'],right:[40,'2'],back:[50,null]};
  const disabled = ['db12','qcbN2','d_db_N2','qcbN3 2 1','qcf1','b12'];
  function display(id) {
    return id.split(' ').map(k=>{
      const [,dir,buttons]=k.match(/^(\D*)(\d*)$/);
      const d=({fcdf:'FC d/f',fcu:'2s crouch → u',ground:'downed foe d',qcbN:'qcb, N',ff:'f, f',df:'d/f',db:'d/b',uf:'u/f',ub:'u/b'})[dir] ?? dir;
      return [d,buttons.split('').join('+')].filter(Boolean).join('+');
    }).join(', ');
  }
  const layouts=[['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyA','KeyS','KeyZ','KeyX'],
    ['KeyI','KeyJ','KeyK','KeyL','KeyT','KeyY','KeyG','KeyH']];
  function keys(held, pressed, player=0){
    const [u,l,d,r,...buttons]=layouts[player];
    return {x:+held.has(r)-held.has(l),y:+held.has(u)-held.has(d),
      press:buttons.map((key,i)=>pressed.has(key)?i+1:'').join('')};
  }
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  const direction=(p,q)=>{const r=distance(p,q)||1;return [(q.x-p.x)/r,(q.z-p.z)/r]};
  const free=p=>!p.action && !p.stun && !p.grab;
  const attackChoices=['1','2','3','4','1 2','2 3','2 d3'];
  function choose(range,rng) {
    const roll=rng();
    if(range>2) return roll<.7?'approach':roll<.8?'dash':roll<.9?'step':'idle';
    return roll<.45?attackChoices[Math.floor(rng()*7)]:roll<.65?'guard':roll<.75?'duck':roll<.90?'retreat':roll<.95?'step':'idle';
  }
  // A read-only observation has no key state or pending inputs.
  class Bot {
    constructor(rng=Math.random){this.rng=rng;this.history=[];this.plan=null}
    read(t,self,opponent) {
      this.history.push({tick:t,x:opponent.x,z:opponent.z,state:opponent.action?.kind||opponent.pose});
      if(this.history.length<=12) return {};
      const seen=this.history.shift();
      if((t-12)%24===0 && free(self)){
        const range=distance(self,seen);
        this.plan={at:t,seen,range,choice:choose(range,this.rng),face:Math.sign(seen.x-self.x)||self.face};
      }
      if(!this.plan) return {};
      const {at,choice,face}=this.plan, age=t-at;
      if(age>=24) return {};
      if(choice==='approach') return {x:face};
      if(choice==='retreat') return {x:-face};
      if(choice==='duck') return {x:-face,y:-1};
      if(choice==='dash') return age===0||age===3?{x:face}:{};
      if(choice==='step') return age===0?{y:1}:{};
      if(choice==='guard'||choice==='idle') return {}; // neutral standing guard
      const key=choice.split(' ')[age===0?0:age===8?1:2];
      return key?{y:key==='d3'?-1:0,press:key.at(-1)}:{};
    }
  }
  function clearInput(p){
    Object.assign(p,{dir:'N',dirs:[],history:[],pending:null,vertical:null,crouchSince:null,lastDown:0,lean:false});
  }
  function fighter(side){
    const p={x:-side*1.45,z:0,y:0,hp:144,face:side,axis:[side,0],pose:'idle',action:null,stun:0,grab:null,low:false,guard:'stand'};
    clearInput(p);return p;
  }
  const move=(p,[x,z],n)=>{p.x+=x*n;p.z+=z*n};
  const makeAction=(kind,total,data={})=>({kind,total,age:0,...data});
  function motion(p,t,seq) {
    const list=p.dirs.slice(-seq.length);
    return list.length===seq.length && list.every(({dir,at},i)=>dir===seq[i] && (list[i+1]?.at??t)-at<=20);
  }
  function command(p,q,t,buttons){
    const d=p.dir==='N'?'':p.dir, options=[];
    if(motion(p,t,['d','df','f'])) options.push('qcf'+buttons);
    if(motion(p,t,['d','db','b','N'])) options.push('qcbN'+buttons);
    if(motion(p,t,['d','db','N']) && buttons==='2') options.push('d_db_N2');
    if(motion(p,t,['f','N','f'])) options.push('ff'+buttons);
    if(d==='df' && p.crouchSince!=null && p.crouchSince<p.dirs.at(-1)?.at) options.push('fcdf'+buttons);
    if(d==='u' && p.lastDown>=120) options.push('fcu'+buttons);
    if(d==='d' && q.action?.kind==='down') options.push('ground'+buttons);
    options.push(d+buttons,buttons);
    return options.find(k=>paths.has(k)||disabled.includes(k)||k==='1234');
  }
  function attack(id,at,queue=[]){
    const hit=paths.get(id);
    return makeAction('attack',hit.total,{id,at,queue,hit,connected:false});
  }
  function accept(p,event) {
    const {at,buttons,dir,key}=event;
    const a=p.action;
    if(a?.kind==='attack'){
      const prev=a.queue.at(-1)||a;
      if(at-prev.at>20) return;
      const next=[dir+buttons,buttons].map(k=>prev.id+' '+k).find(k=>paths.has(k)||disabled.includes(k));
      if(next && paths.has(next)) a.queue.push({id:next,at});
      return;
    }
    if(!key || disabled.includes(key) || p.stun || p.grab) return;
    if(a && !(a.kind==='dash' && key.startsWith('ff') && a.age<=3)) return;
    p.action=key==='1234'?makeAction('charge',28):attack(key,at);
    p.dirs=[]; p.lean=false;
  }
  function record(p,q,input,t) {
    const {x=0,y=0,press=''}=input, rel=x*p.face;
    const d=((y>0?'u':y<0?'d':'')+(rel>0?'f':rel<0?'b':''))||'N';
    if(y<0) p.crouchSince??=t;
    else if(p.crouchSince!=null){p.lastDown=t-p.crouchSince;p.crouchSince=null}
    let step=0,dash=0;
    if(d!==p.dir){
      if(p.vertical?.tap && d==='N' && t-p.vertical.at<=6 && !press && !p.pending) step=p.vertical.sign;
      p.vertical=y && free(p) ? (p.vertical?.sign===y?p.vertical:{at:t,sign:y,tap:!x}):null;
      if(p.vertical && x) p.vertical.tap=false;
      if(y>=0 && d!=='u') p.lastDown=0;
      p.dir=d;
      const prior=p.dirs.at(-2);
      if((d==='f'||d==='b') && prior?.dir===d && p.dirs.at(-1).dir==='N' && t-prior.at<=10) dash=rel;
      p.dirs.push({dir:d,at:t}); if(p.dirs.length>8) p.dirs.shift();
      p.history.push({at:t,dir:d});
      p.lean=motion(p,t,['d','db','b']);
    }
    if(press){
      p.history.push({at:t,press});
      p.vertical=null;
      if(!p.pending && !p.grab && !p.stun) p.pending={at:t,buttons:'',dir:d==='N'?'':d};
    }
    if(press && p.pending){
      const e=p.pending;
      e.buttons=[...new Set(e.buttons+press)].sort().join('');
      if(e.at===t) e.options=['1','2','3','4','12','13','14','23','24','234','1234'].map(b=>[b,command(p,q,t,b)]);
      e.key=e.options.find(([b])=>b===e.buttons)?.[1];
    }
    while(p.history.length && p.history[0].at<t-220) p.history.shift();
    if(p.pending && t-p.pending.at>=2) {
      accept(p,p.pending);p.pending=null;
    }
    return {x,y,rel,step,dash};
  }
  function advance(p,q,input,t) {
    p.face=Math.sign(q.x-p.x)||p.face;
    if(free(p)) p.axis=direction(p,q);
    const control=record(p,q,input,t);
    const {x,y,rel,step,dash}=control;
    const depth=input.depth??1;
    p.guard=null; p.low=false;
    if(p.grab || p.stun) {p.low=p.pose==='guardLow';return}
    const a=p.action;
    if(a?.kind==='attack' && a.age>=a.hit.start+a.hit.active && a.queue.length){
      const next=a.queue.shift();
      p.action=attack(next.id,next.at,a.queue);
      p.axis=direction(p,q);
    }
    if(free(p)){
      if(step) p.action=makeAction('step',12,{vector:[-p.axis[1]*step*p.face*depth,p.axis[0]*step*p.face*depth]});
      else if(dash && !p.pending) p.action=makeAction('dash',12,{sign:dash});
      else if(y>0 && p.vertical && t-p.vertical.at>=6 && !p.pending) {
        p.action=makeAction('jump',36); p.vertical=null;
      }
    }
    const act=p.action;
    if(!act){
      p.low=y<0;
      p.guard=p.low ? (rel<0?'low':null) : rel<=0 && !y?'stand':null;
      p.pose=p.lean?'sway':p.low?(p.guard?'guardLow':'crouch'):rel<0?'back':rel?'walk':'idle';
      if(!y && x && !p.lean) move(p,p.axis,.04*rel);
      return;
    }
    p.pose=act.kind;
    const f=(act.age+1)/act.total;
    switch(act.kind){
      case 'dash': move(p,p.axis,act.sign*.8/12); break;
      case 'step': move(p,act.vector,.6/12); break;
      case 'jump': p.y=3.2*f*(1-f); move(p,p.axis,rel/36); break;
      case 'launched': p.y=3.2*f*(1-f); break;
      case 'down':
        if(act.age>=20 && !act.roll && (x||y)) act.roll=[x/(30-act.age),y/(30-act.age)].map(v=>v/Math.hypot(x,y));
        if(act.roll){move(p,act.roll,.6);p.pose='roll'}
        else if(act.age>=25) p.pose='rise';
        break;
      case 'attack': p.low=act.hit.level==='l' && act.age<=act.hit.start+act.hit.active;break;
    }
  }
  function constrain(pair){
    const [a,b]=pair;
    for(let i=0;i<24;i++){
      for(const p of pair){
        const r=Math.hypot(p.x,p.z);
        if(r>6){p.x*=6/r;p.z*=6/r}
      }
      const d=distance(a,b);
      if(d>=.7-1e-7) break;
      const axis=d?direction(a,b):[1,0];
      move(a,axis,(d-.7)/2);move(b,axis,(.7-d)/2);
    }
  }
  // Squared distance between the vertical capsule spine and the active box.
  function touches(p,q,hit) {
    const dx=q.x-p.x,dz=q.z-p.z,[ax,az]=p.axis;
    const along=ax*dx+az*dz, across=Math.abs(ax*dz-az*dx);
    if(hit.level==='t') return along>=0 && distance(p,q)<=.8+1e-8 && !q.low && q.y===0 && q.action?.kind!=='down';
    if((q.action?.kind==='down')!==!!hit.ground) return false;
    const bottom={h:1.2,m:.6,l:0}[hit.level]+p.y;
    const top=q.y+(hit.ground ? .7 : q.low ? 1.1 : 1.8);
    const gap=Math.max(bottom-top+.35,q.y+.35-bottom-.6,0);
    return Math.max(0,-along,along-1.2)**2+Math.max(0,across-.45)**2+gap**2<=.35**2+1e-9;
  }
  const active=a=>a?.kind==='attack' && !a.connected && a.age>=a.hit.start && a.age<a.hit.start+a.hit.active;
  function contact(p,q) {
    const a=p.action;
    if(!active(a)||a.hit.reverse||!touches(p,q,a.hit)) return null;
    const h=a.hit,other=q.action;
    let damage=h.damage,escape=h.escape;
    if(h.level==='t'){
      if(a.id==='13'||a.id==='24'){
        const [x,z]=direction(q,p),[fx,fz]=q.axis, dot=x*fx+z*fz;
        if(dot<Math.SQRT1_2){
          const side=dot<-Math.SQRT1_2?'back':fx*z-fz*x>0?'left':'right';
          [damage,escape]=angles[side];
        }
      }
      return {kind:'grab',p,q,damage,escape};
    }
    if(active(other)&&other.hit.reverse) return {kind:'reverse',p:q,q:p,damage:10};
    const block=q.guard===(h.level==='l'?'low':'stand');
    if(a.id==='qcbN3' && a.queue.length) damage=12;
    const launch=h.launch || (h.counterLaunch && other?.kind==='attack' && other.age<other.hit.start);
    return {kind:block?'block':'hit',q,p,damage:block?0:damage,launch,level:h.level};
  }
  function react(p,pose,duration){
    p.stun=duration;p.action=null;p.y=0;p.pose=pose;p.pending=null;p.low=pose==='guardLow';p.guard=null;
  }
  function finishFrame(p){
    if(p.stun>0) p.stun--;
    const a=p.action;
    if(a && ++a.age>=a.total) {p.action=null;p.y=0}
  }
  function hasEscape(q,grab,t){
    if(!grab.escape) return false;
    const buttons=q.history.filter(e=>e.press && e.at>=grab.at && t-e.at<=2).map(e=>e.press).join('');
    return [...grab.escape].every(k=>buttons.includes(k));
  }
  class Match {
    constructor(cpu=true,rng=Math.random){
      this.cpu=cpu;this.rng=rng;this.wins=[0,0];this.round=0;this.reset();
    }
    reset(){
      this.fighters=[fighter(1),fighter(-1)];this.bot=new Bot(this.rng);
      this.round++;this.tick=0;this.phase='fight';this.wait=0;this.winner=-1;this.events=[];
    }
    emit(type,p,extra={}){
      this.events.push({type,side:this.fighters.indexOf(p),...extra});
    }
    hurt(q,damage){
      q.hp=Math.max(0,q.hp-damage);
    }
    resolve(c){
      const {p,q,kind,damage,escape,launch,level}=c;
      if(kind==='grab'){
        const grab={at:this.tick,p,q,damage,escape};
        react(p,'throw',0);react(q,'caught',0);p.grab=q.grab=grab;
        this.emit('grab',p);return;
      }
      this.emit(kind==='reverse'?'hit':kind,q,{damage,level});
      if(kind==='block'){
        react(q,level==='l'?'guardLow':'guard',8);return;
      }
      this.hurt(q,damage);
      move(q,direction(p,q),.2);
      if(launch || kind==='reverse'){
        react(q,launch?'launched':'down',0);
        q.action=makeAction(q.pose,30);
      } else if(q.action?.kind!=='launched') react(q,'hit',18);
    }
    grapple(grab){
      const {p,q,at,damage}=grab;
      if(hasEscape(q,grab,this.tick)){
        p.grab=q.grab=null;react(q,'guard',8);react(p,'guard',8);this.emit('break',q);
      } else if(this.tick-at>=12){
        this.hurt(q,damage);this.emit('throw',q,{damage});
        p.grab=q.grab=null;react(q,'down',0);q.action=makeAction('down',30);
        react(p,'throw',20);
      }
    }
    step(first={},second={}){
      this.events=[];
      if(this.phase==='between'){
        if(--this.wait===0) {
          if(this.wins.includes(2)) this.phase='result';
          else this.reset();
        }
        return;
      }
      if(this.phase!=='fight') return;
      const [a,b]=this.fighters;
      if(this.cpu) second=this.bot.read(this.tick,b,a);
      advance(a,b,first,this.tick);advance(b,a,second,this.tick);
      constrain(this.fighters);
      for(const p of this.fighters) {
        if(active(p.action)&&p.action.age===p.action.hit.start) this.emit('swing',p);
      }
      const contacts=[contact(a,b),contact(b,a)].filter(Boolean);
      for(const p of this.fighters) finishFrame(p);
      if(contacts.length===2 && contacts.every(c=>c.kind==='grab')){
        react(a,'guard',8);react(b,'guard',8);this.emit('break',a);
      }else{
        for(const c of contacts){
          if(c.p.action) c.p.action.connected=true;
          if(c.kind!=='grab'||contacts.length===1) this.resolve(c);
        }
      }
      if(a.grab) this.grapple(a.grab);
      constrain(this.fighters);
      this.tick++;
      if(!a.hp||!b.hp||this.tick>=3600){
        this.phase='between';this.wait=180;
        this.winner=a.hp===b.hp?-1:a.hp>b.hp?0:1;
        if(this.winner!==-1) this.wins[this.winner]++;
        for(const p of this.fighters){
          p.pose=!p.hp?'ko':this.fighters[this.winner]===p?'victory':'idle';
          p.action=null;p.grab=null;p.y=0;
        }
        this.emit(!a.hp||!b.hp?'ko':'time',a);
      }
    }
  }
  function clip(p){
    const a=p.action;
    if(a?.kind!=='attack') return p.pose;
    const h=a.hit;
    if(h.reverse) return 'parry';
    if(h.level==='t') return 'throw';
    if(h.launch) return 'launcher';
    if(h.key==='f14') return 'shoulder';
    if(h.key==='f12'||h.ground||h.key==='d1') return 'hammer';
    if(h.key==='qcf2') return 'drive';
    if(h.key==='ff4'||h.key==='fcu234') return 'flip';
    return (h.level==='l'?'low':h.level==='m'?'mid':'high')+['','Jab','Cross','LeftKick','RightKick'][+h.key.at(-1)];
  }
  return {Match,Bot,choose,keys,layouts,clearInput,free,clip,display,catalog,paths,disabled,frames,angles,attackChoices,constrain,touches,distance};
})();
if(typeof module!=='undefined') module.exports=Combat;
