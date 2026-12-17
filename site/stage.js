'use strict';
// Original painted backdrop. Redraw when its displayed aspect ratio changes.
function paintDojo(canvas) {
  canvas.width=1920; canvas.height=1080;
  const c=canvas.getContext('2d');
  const aspect=(canvas.clientWidth/canvas.clientHeight)/(1920/1080);
  let seed=73;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function poly(points,col){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=col;c.fill();
  }
  function oval(x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()
  }
  function gradient(y,h,colors){
    const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x));return g;
  }
  const sky=gradient(0,720,['#5b3847','#cd6454','#ff9b62','#ffdb91','#ffa663']);
  rect(0,0,1920,1080,sky);
  const halo=c.createRadialGradient(960,435,94,960,435,650);
  halo.addColorStop(0,'#ffefae');halo.addColorStop(.37,'#ffb15d99');halo.addColorStop(1,'#ffd06800');
  rect(0,0,1920,900,halo);
  // Compensate for the backdrop stretching across tall mobile screens.
  const radius=149/Math.sqrt(aspect);
  oval(960,438,radius,radius*aspect,'#fff4bb');
  for(let i=0;i<64;i++){
    const x=rand()*2100-220,y=rand()*390+80,w=50+rand()*350;
    poly([[x,y],[x+w*.53,y-rand()*10],[x+w,y+1],[x+w*.28,y+4]],'#ffe0a32b');
  }
  for(let i=0;i<3;i++){
    const pts=[[0,850]],base=455+i*55;
    for(let x=0;x<=1940;x+=20){
      const y=base+55*Math.cos(x*.008+i*2)+25*Math.sin(x*.024+i*8)+rand()*19-Math.abs(x-960)*.12;
      pts.push([x,y]);
    }
    pts.push([1940,850]);poly(pts,gradient(base-140,260,[['#cb6e5c','#fdb275'],['#99495a','#fc985e'],['#613449','#d46a50']][i]));
  }
  function temple(x,y,s,col) {
    c.save();c.translate(x,y);c.scale(s/Math.sqrt(aspect),s*Math.sqrt(aspect));
    rect(-3,-245,6,240,col);
    for(let i=0;i<5;i++){
      const w=48+i*9,h=-186+i*42;
      rect(-w*.51,h,w*1.02,60,col);
      poly([[-w,h-11],[-w*.82,h-4],[-w*.42,h-13],[0,h-38],[w*.42,h-13],[w*.82,h-4],[w,h-11],[w*.79,h+5],[0,h+10],[-w*.79,h+5]],col);
      for(let j=-2;j<=2;j++)rect(j*w*.17-2,h+12,5,9,'#ffb67099');
    }c.restore()
  }
  temple(1465,537,1.04,'#673044');temple(415,528,.63,'#914758');
  function pine(x,y,h,col){
    rect(x-h*.017,y,h*.034,-h,col);
    for(let i=0;i<9;i++){
      const w=(.08+i*.022)*h,z=y-h+i*h*.09;
      poly([[x-w,z+h*.12],[x-w*.4,z+h*.04],[x,z-h*.04],[x+w*.4,z+h*.06],[x+w,z+h*.13],[x,z+h*.1]],col);
    }
  }
  for(let i=0;i<180;i++){
    const x=rand()*1920;pine(x,650+rand()*36,70+rand()*100+Math.abs(x-960)*.095,'#49283bc9');
  }
  const mist=gradient(490,190,['#ff9b5800','#ffac6180','#f67942']);
  rect(0,490,1920,240,mist);
  // Lacquered balustrade and framing beams.
  rect(0,639,1920,110,'#321b29');
  for(let x=0;x<1930;x+=40)rect(x,585,7,60,'#391d28');
  for(const y of [580,628]){rect(0,y,1920,12,'#331727');rect(0,y-3,1920,4,'#eb7950')}
  for(let x=0;x<2000;x+=192){
    rect(x-12,562,24,100,'#341a25');rect(x-16,558,32,8,'#180f1c');rect(x-13,567,26,6,'#ba593a');
  }
  function lamp(x,y,s){
    c.save();c.translate(x,y);c.scale(s/Math.sqrt(aspect),s*Math.sqrt(aspect));
    rect(-3,-600,6,600,'#24121d');
    const glow=c.createRadialGradient(0,0,10,0,0,140);
    glow.addColorStop(0,'#ff7721aa');glow.addColorStop(1,'#ff631100');
    rect(-140,-140,280,280,glow);
    rect(-3,55,6,50,'#2e1421');rect(-7,90,14,42,'#a52f1e');
    for(const a of [-1,1])rect(-32,67*a-6,64,12,'#210e18');
    oval(0,0,49,68,'#c62718');oval(0,0,41,66,'#ff5221');oval(0,0,30,64,'#ff9a38');
    for(let i=-5;i<=5;i++){const w=Math.sqrt(1-(i/6)**2)*49;rect(-w,i*11,w*2,2.8,'#6f171887')}
    oval(0,0,21,21,'#5c1919');poly([[-14,6],[0,-12],[14,6],[0,0]],'#ffae40');c.restore()
  }
  for(const flip of [false,true]){
    c.save();if(flip){c.translate(1920,0);c.scale(-1,1)}
    pine(196,660,350,'#321b2a');pine(285,657,216,'#2f1b2a');
    poly([[0,0],[824,0],[0,198]],'#24141f');
    for(let i=0;i<9;i++)poly([[i*105,0],[i*105+22,0],[i*85-90,180-i*19],[i*85-115,180-i*19]],'#190f1a');
    poly([[0,172],[732,0],[835,0],[0,217]],'#100d17');
    poly([[0,212],[832,0],[845,0],[0,218]],'#93412f');
    for(const [x,w] of [[-15,110],[165,58]]){
      rect(x,0,w,715,'#22111d');rect(x+w*.63,157,w*.37,515,'#56212a');rect(x+w-6,157,6,506,'#ce5635');
      for(const y of [171,200,550,575,633]){
        rect(x-10,y,w+20,16,'#170f19');rect(x-10,y,w+20,3,'#85392d');
      }
    }
    lamp(285,235,.9);lamp(474,145,.54);lamp(85,338,1.32);
    c.restore();
  }
  const shade=c.createLinearGradient(0,0,1920,0);
  for(const [t,color]of [[0,'#0e0914aa'],[.28,'#1b0e1e00'],[.72,'#1b0e1e00'],[1,'#0e0914aa']])shade.addColorStop(t,color);
  rect(0,0,1920,1080,shade);
}
function paintFloor(texture) {
  const c=texture.getContext(),n=2048;
  let seed=32;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let y=0;y<n;y+=48){
    c.fillStyle='hsl('+(12+rand()*8)+' 38% '+(23+rand()*10)+'%)';c.fillRect(0,y,n,48);
    for(let i=0;i<130;i++){
      c.fillStyle=rand()>.55?'#ffc48619':'#150e1c29';
      c.fillRect(rand()*n,y+rand()*48,rand()*350,rand()*2);
    }
    c.fillStyle='#211526';c.fillRect(0,y,n,3);
    for(let x=rand()*460;x<n;x+=500){c.fillRect(x,y,3,48)}
    c.fillStyle='#ffbc7170';c.fillRect(0,y+3,n,2);
  }
  c.translate(n/2,n/2);
  const gold='#ffc374ab';
  for(const [r,w] of [[768,9],[750,3],[213,4],[199,2],[130,16],[104,4]]){
    c.lineWidth=w;c.strokeStyle=gold;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  }
  for(let i=0;i<12;i++){
    c.rotate(Math.PI/6);c.fillStyle=gold;
    c.save();c.translate(0,166);c.rotate(.7854);c.fillRect(-12,-12,24,24);c.restore()
  }
  for(let i=-1;i<=1;i++){
    c.save();c.transform(1,0,-.45,1,i*42,0);c.fillRect(-13,-59,26,118);c.restore()
  }
  texture.update();
}
'use strict';
function buildStage(canvas) {
  const B=BABYLON,V=B.Vector3,vec=(...a)=>new V(...a);
  const engine=new B.Engine(canvas,true,{alpha:true,preserveDrawingBuffer:true,stencil:true},true);
  engine.setHardwareScalingLevel(1/Math.min(1.65,devicePixelRatio));
  const scene=new B.Scene(engine);
  scene.clearColor=new B.Color4(0,0,0,0);
  const camera=new B.FreeCamera('track',vec(0,1.5,-5),scene);
  camera.minZ=.05;camera.fov=.82;
  const sky=new B.HemisphericLight('sky',vec(.15,1,-.38),scene);
  sky.intensity=1.07;sky.groundColor=B.Color3.FromHexString('#957780');
  const key=new B.DirectionalLight('sun',vec(-.4,-1,.67),scene);key.intensity=.83;
  const rim=new B.DirectionalLight('rim',vec(.2,-.3,-1),scene);rim.intensity=1.65;
  rim.diffuse=B.Color3.FromHexString('#ffb65d');
  const materials={};
  function mat(hex){
    if(materials[hex])return materials[hex];
    const m=new B.StandardMaterial(hex,scene);m.diffuseColor=B.Color3.FromHexString(hex);
    m.specularColor=new B.Color3(.035,.03,.025);m.backFaceCulling=false;
    return materials[hex]=m;
  }
  const floor=B.MeshBuilder.CreateGround('cedar',{width:16,height:16},scene);
  const wood=new B.DynamicTexture('grain',2048,scene,true);
  paintFloor(wood);wood.anisotropicFilteringLevel=8;
  const fm=floor.material=new B.StandardMaterial('wood',scene);fm.diffuseTexture=wood;
  fm.specularColor=new B.Color3(.13,.08,.05);fm.specularPower=28;
  fm.diffuseColor=new B.Color3(.44,.39,.44);
  const glow=B.MeshBuilder.CreateGround('sunlit',{width:16,height:16},scene);
  glow.position.y=.002;
  function haze(mesh,color,stops){
    const t=new B.DynamicTexture('fade',128,scene,false),c=t.getContext(),g=c.createRadialGradient(64,64,0,64,64,64);
    stops.forEach(([at,a])=>g.addColorStop(at,'rgba('+color+','+a+')'));
    c.fillStyle=g;c.fillRect(0,0,128,128);t.update();t.hasAlpha=true;
    const m=mesh.material=new B.StandardMaterial('fade',scene);
    m.disableLighting=true;m.emissiveColor=B.Color3.White();m.diffuseTexture=t;
    m.useAlphaFromDiffuseTexture=true;m.specularColor=B.Color3.Black();
  }
  haze(glow,'255,143,63',[[0,.36],[1,0]]);glow.position.z=5;
  function link(m,parent,x,y,z,color){
    m.parent=parent;m.position.set(x,y,z);if(color)m.material=mat(color);return m;
  }
  function node(parent,x=0,y=0,z=0){return link(new B.TransformNode('joint',scene),parent,x,y,z)}
  function box(parent,x,y,z,w,h,d,col,tilt=0){
    const m=link(B.MeshBuilder.CreateBox('trim',{width:w,height:h,depth:d},scene),parent,x,y,z,col);
    m.rotation.z=tilt;return m;
  }
  // Tapered, faceted sections. Profiles are [height, depth, half-width, offset].
  function shape(parent,rings,col,n=8) {
    const positions=[],indices=[],normals=[];
    rings.forEach(([y,rx,rz=rx,offset=0],j)=>{
      for(let i=0;i<n;i++){
        const a=(i+.5)*Math.PI*2/n;
        positions.push(offset+rx*Math.cos(a),y,rz*Math.sin(a));
        const k=j*n+i,l=j*n+(i+1)%n;
        if(j)indices.push(k-n,l-n,k,l-n,l,k);
      }
    });
    const last=(rings.length-1)*n;
    for(let i=1;i<n-1;i++) indices.push(0,i+1,i,last,last+i,last+i+1);
    const data=new B.VertexData(),mesh=new B.Mesh('facet',scene);
    B.VertexData.ComputeNormals(positions,indices,normals);
    Object.assign(data,{positions,indices,normals});data.applyToMesh(mesh);
    mesh.convertToFlatShadedMesh();return link(mesh,parent,0,0,0,col);
  }
  const black='#151424',ink='#252033',gold='#ffac36',cream='#ffe5b6',skin='#be6841',light='#e6945b';
  function rig(index){
    const suit=index?'#1752cf':'#cc1d28',bright=index?'#439aff':'#ff4930',dark=index?'#122b73':'#78152a';
    const root=node(null),body=node(root),head=node(body,.025,.593),belt=node(root);
    const shadow=B.MeshBuilder.CreateGround('shadow',{width:1.75,height:.82},scene);
    haze(shadow,'16,6,16',[[0,.85],[.55,.61],[1,0]]);
    shape(body,[[-.08,.17,.17],[.17,.145,.19],[.4,.21,.31],[.51,.164,.29],[.55,.123,.17]],suit);
    shape(body,[[.24,.166,.043,.02],[.46,.205,.15,.015],[.54,.13,.13]],skin);
    shape(body,[[.43,.115],[.69,.117]],skin);
    for(const s of [-1,1]){
      const lapel=box(body,.176,.315,s*.095,.055,.49,.075,black,-.07);lapel.rotation.x=s*.40;
      const line=box(body,.205,.323,s*.112,.009,.44,.015,gold,-.07);line.rotation.x=s*.4;
      box(body,-.165,.318,s*.122,.05,.44,.065,dark,.05).rotation.x=s*.29;
    }
    shape(belt,[[-.05,.196,.211],[.06,.194,.215]],black);
    shape(belt,[[.026,.2,.215],[.039,.2,.215]],gold);
    box(belt,.19,0,0,.081,.096,.116,ink);
    for(const s of [-1,1]){
      const tail=box(belt,.214,-.14,s*.076,.044,.32,.064,black,.12);tail.rotation.x=-s*.46;
      box(tail,0,-.115,0,.048,.017,.07,gold);
    }
    // Open face, swept angular crest and individual locks with two-tone tips.
    const honey='#d98518',blond='#f9ae22',shine='#ffd454',brow='#71351b';
    shape(head,[[-.076,.109,.086,.053],[-.025,.152,.129,.024],[.065,.164,.146,.006],[.179,.17,.154],[.258,.132,.126]],light,10);
    // Close-cropped sides form the base under the windswept crown.
    shape(head,[[.006,.066,.115,-.115],[.116,.142,.155,-.053],[.216,.182,.165,-.024],[.271,.15,.126,-.033]],honey,10);
    shape(head,[[.169,.187,.16,-.008],[.26,.193,.174,-.027],[.344,.171,.145,-.086],[.417,.118,.098,-.145],[.488,.026,.015,-.226]],blond,9);
    for(const s of [-1,1]){
      // Faceted temple locks and a high, angled fringe.
      const temple=shape(head,[[.124,.034,.022,.045],[.249,.147,.052,-.04],[.31,.118,.044,-.126],[.392,.004,.006,-.292]],blond,6);
      temple.position.z=s*.129;
      const side=shape(head,[[.207,.072,.031,.069],[.278,.111,.052,.051],[.38,.082,.041,-.022],[.478,.008,.005,-.139]],shine,6);
      side.position.z=s*.087;
      const tuft=shape(head,[[.141,.06,.041,-.107],[.216,.086,.041,-.138],[.276,.025,.019,-.234],[.302,.002,.003,-.298]],honey,6);
      tuft.position.z=s*.114;
      box(head,-.009,.048,s*.146,.061,.077,.037,light,.13);
      box(head,-.014,.048,s*.166,.028,.04,.012,skin,.13);
      box(head,-.01,.011,s*.167,.022,.021,.016,gold);
      const eye=box(head,.151,.102,s*.075,.029,.032,.092,cream);
      eye.rotation.y=s*.43;eye.rotation.x=s*.11;
      box(head,.17,.10,s*.065,.018,.031,.022,black);
      const browLine=box(head,.157,.137,s*.074,.032,.028,.117,brow);
      browLine.rotation.x=s*.26;browLine.rotation.y=s*.44;
      box(head,.111,.045,s*.113,.069,.012,.008,skin,.31).rotation.y=s*.41;
    }
    shape(head,[[.188,.068,.076,.1],[.296,.085,.083,.107],[.397,.063,.059,.084],[.514,.008,.007,-.022]],shine,7);
    shape(head,[[.028,.035,.038,.165],[.054,.034,.025,.17],[.133,.008,.014,.154]],light,5);
    box(head,.166,-.009,0,.023,.011,.109,brow,-.12);
    box(head,.147,-.053,0,.041,.021,.106,skin,.11);
    function segment(profile,color){const m=shape(root,profile,color);m.rotationQuaternion=new B.Quaternion();return m}
    const limbs=[-1,1].map(s=>{
      const thigh=segment([[0,.146],[.33,.173],[.82,.138],[1,.117]],suit);
      const shin=segment([[0,.117],[.17,.14],[.57,.125],[.68,.1],[1,.075]],dark);
      shape(shin,[[.08,.128],[.38,.147],[.62,.114]],suit);
      shape(shin,[[.62,.113],[.69,.11],[1,.091]],ink);
      shape(shin,[[.68,.114],[.745,.112]],gold);
      const foot=node(root);
      shape(foot,[[-.086,.195,.108,.06],[-.033,.192,.102,.06],[.012,.163,.097,.038],[.078,.102,.09]],black);
      box(foot,.153,-.006,0,.068,.036,.19,bright);
      const upper=segment([[-.1,.104],[.13,.137],[.55,.119],[.94,.089],[1,.079]],light);
      shape(upper,[[-.2,.091],[.024,.151],[.31,.148]],suit);
      shape(upper,[[.245,.155],[.335,.152]],bright);
      const lower=segment([[-.09,.078],[.34,.116],[.93,.07]],skin);
      shape(lower,[[.38,.12],[.87,.099],[1,.084]],ink);
      shape(lower,[[.48,.121],[.57,.119]],gold);
      shape(lower,[[.68,.114],[.92,.104]],bright);
      const fist=node(root);
      shape(fist,[[-.105,.087],[0,.129,.113],[.096,.108,.094],[.13,.073,.072]],black);
      shape(fist,[[-.049,.126,.117],[.048,.137,.121],[.112,.112,.099],[.147,.08,.072]],suit);
      box(fist,.07,.078,0,.106,.104,.173,bright,-.2);
      box(fist,.074,-.026,-s*.082,.089,.109,.067,ink,.28);
      return {s,thigh,shin,foot,upper,lower,fist};
    });
    function connect(mesh,from,to){
      const v=to.subtract(from);mesh.position.copyFrom(from);mesh.scaling.y=v.length();
      B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,v.normalize(),mesh.rotationQuaternion);
    }
    const mix=V.Lerp;
    return (p,t,home,elapsed)=>{
      const clip=Combat.clip(p),act=p.action;
      const f=act?act.age/act.total:0, wave=Math.sin(t*4.5+index*2), stride=Math.sin(t*12);
      const phase=act?.hit?Math.min(1,act.age/act.hit.start):0;
      const punch=clip==='throw'&&!act?(p.grab?1:p.stun/20):act?.hit?Math.min(1,phase**2*1.2,Math.max(0,(act.total-act.age)/act.hit.total*2.5)**2):0;
      const step=clip==='step';
      const walk=['walk','back','dash','step'].includes(clip);
      const low=['crouch','guardLow','sway'].includes(clip)||p.low;
      const guard=['guard','guardLow','back','parry'].includes(clip);
      const kick=clip.includes('Kick')||clip==='flip';
      const grab=clip==='throw',jump=clip==='jump';
      const down=['down','roll','rise','ko'].includes(clip);
      const fall=clip==='ko'?Math.min(1,elapsed/19):clip==='rise'?(1-f)*6:down?Math.min(1,f*5):0;
      const hit=clip==='hit'||clip==='caught'?Math.min(1,p.stun/9+.15):0;
      const swing=clip==='victory'||clip==='charge';
      const lean=clip==='sway'?.48:hit*.49+fall*1.49+(clip==='launched'?Math.sin(f*Math.PI)*1.77:0);
      root.position.set(p.x,p.y,p.z);
      root.rotation.x=step?Math.sin(f*Math.PI)*.19*(index?1:-1):0;
      root.rotation.y=-Math.atan2(p.axis[1],p.axis[0]);
      shadow.position.set(p.x,.006,p.z);shadow.rotation.y=root.rotation.y;
      const hip=.84+.021*wave-(low?.448:0)+(walk?.047*Math.abs(stride):0)-fall*.66;
      const bend=lean-(low?.62:.088)-(kick?-.25:clip==='shoulder'?.62:.17)*punch;
      body.scaling.y=low?.87:1;
      body.position.set(-.075+.115*punch,hip,0);belt.position.copyFrom(body.position);
      body.rotation.set(0,.48-(punch*.47)*(act?.hit?.key.endsWith('2')?1:-1),bend);
      head.rotation.set(0,-.48+.33*(index?-1:1),-.01);
      if(clip==='roll') body.rotation.x=(f-2/3)*Math.PI*6;
      body.computeWorldMatrix(true);
      const inv=root.computeWorldMatrix(true).clone().invert();
      const local=body.getWorldMatrix().multiply(inv);
      for(const {s,thigh,shin,foot,upper,lower,fist} of limbs){
        const front=s===-1,side=front?1:-1;
        const leg=kick && (clip.includes('Left')===front),power=leg?punch:0;
        const start=vec(-.08+fall*.18,hip,s*.101);
        const strideX=walk?stride*.29:0;
        let ankle=vec(side*(.39+strideX)-.07,.087+(walk?.14*Math.max(0,Math.cos(t*12)*side):0)+(jump?(front?.38:.21):0),s*.183);
        let knee=vec(side*.29+.11+strideX*side*.59,hip*.55+.036+(jump?.21:0),s*.176);
        if(low)knee.set(side*.34+.184,.34,s*.243);
        if(power){
          const height=clip.startsWith('low')?.24:clip.startsWith('high')?1.48:1.02;
          knee=mix(knee,vec(.501,hip+(height-hip)*.54+.092,s*.12),power);
          ankle=mix(ankle,vec(1.04,height,s*.093),power);
        }
        const flat=fall||(clip==='launched'?Math.sin(f*Math.PI):0);
        if(flat){
          knee=mix(knee,vec(.445,.204,s*.144),flat);ankle=mix(ankle,vec(.942,.10,s*.16),flat);
        }
        foot.position.copyFrom(ankle);foot.rotation.set(0,s*.22,power*.72);
        connect(thigh,start,knee);connect(shin,knee,ankle);
        const shoulder=V.TransformCoordinates(vec(.0,.454,s*.286),local);
        const striking=!kick && (grab||clip==='hammer'||clip==='shoulder'||(clip.endsWith('Jab')===front));
        const strength=striking&&!guard?punch:0;
        let hand=vec(front?.571:.352,hip+(front?.509:.497)+wave*.036,s*.196);
        let elbow=vec(front?.241:-.025,hip+.194,s*.345);
        if(step) {hand.z+=Math.sin(f*Math.PI)*.15;elbow.z+=Math.sin(f*Math.PI)*.12}
        if(guard){hand.set(.345,hip+.612,s*.152);elbow.set(.254,hip+.258,s*.23)}
        if(swing){hand.set(.13,hip+1.04,s*.38);elbow.set(.01,hip+.69,s*.48)}
        if(strength){
          const y=clip==='launcher'?.55+phase*.94:clip==='hammer'?1.7-phase*.7:clip.startsWith('high')?1.49:clip.startsWith('low')?.35:1.02;
          hand=mix(hand,vec(grab?.73:1.093,y,s*(grab?.22:.085)),strength);
          elbow=mix(elbow,mix(shoulder,hand,.52).add(vec(0,-.05,s*.055)),strength);
        }
        if(clip==='shoulder')hand=mix(hand,vec(.21,.81,s*.27),punch);
        if(flat||hit){
          const k=flat||hit;
          hand=mix(hand,vec(-.54,hip+.02,s*.315),k);elbow=mix(elbow,vec(-.338,hip+.083,s*.36),k);
        }
        connect(upper,shoulder,elbow);connect(lower,elbow,hand);
        fist.position.copyFrom(hand);fist.rotation.z=-.44-.92*strength;
      }
    };
  }
  const actors=[rig(0),rig(1)];
  let yaw=0;
  function render(match,t,home,stageWidth=1){
    const [a,b]=match.fighters,mid=vec((a.x+b.x)*.5,0,(a.z+b.z)*.5);
    const dx=b.x-a.x,dz=b.z-a.z;
    const ratio=engine.getAspectRatio(camera);
    const range=Math.hypot(dx,dz);
    let desired=Math.atan2(dz,dx);
    while(desired-yaw>Math.PI)desired-=2*Math.PI;
    while(desired-yaw<-Math.PI)desired+=2*Math.PI;
    yaw=home?0:yaw+(desired-yaw)*.13;
    const lift=home?0:Math.max(a.y,b.y);
    const framing=stageWidth<1 ? (range+1.05)/(.85*ratio*stageWidth)
      : (range+(ratio<1?2.1:2.65))/(.81*ratio);
    const dist=Math.max(home?5.14:4.4+1.32*lift,framing);
    const height=home?1.202:1.03+.48*lift;
    camera.position.set(mid.x+Math.sin(yaw)*dist,1.34+Math.max(0,dist-5)*.17,mid.z-Math.cos(yaw)*dist);
    camera.setTarget(vec(mid.x,height,mid.z));
    actors.forEach((update,i)=>update(match.fighters[i],t,home,180-match.wait));
    scene.render();
  }
  // The touch layout can resize the stage independently of the window.
  new ResizeObserver(()=>engine.resize()).observe(canvas);
  function project(x,y,z){
    const viewport=camera.viewport.toGlobal(canvas.clientWidth,canvas.clientHeight);
    return V.Project(vec(x,y,z),B.Matrix.Identity(),scene.getTransformMatrix(),viewport);
  }
  return {render,engine,scene,camera,project};
}
