'use strict';

// These profiles affect presentation only. Combat owns all move data and timing.
const Fighters = (() => {
  const roster = [
    {id:'flint',  name:'Flint',  style:'Karate',     shoulder:.286, base:.84, stance:.39, beat:4.5},
    {id:'tala',   name:'Tala',   style:'Capoeira',   shoulder:.231, base:.80, stance:.45, beat:5.2},
    {id:'rivet',  name:'Rivet',  style:'Power boxing',shoulder:.325, base:.79, stance:.35, beat:2.8},
    {id:'vesper', name:'Vesper', style:'Kickboxing', shoulder:.225, base:.87, stance:.32, beat:6.2},
    {id:'rook',   name:'Rook',   style:'Wrestling',  shoulder:.34,  base:.74, stance:.47, beat:3.6},
    {id:'fenn',   name:'Fenn',   style:'Kung fu',    shoulder:.235, base:.81, stance:.44, beat:4.2}
  ];
  const black='#151424',ink='#252033',gold='#ffac36',cream='#ffe5b6';
  const steel='#37435f',sea='#067769',jade='#19d99d',ice='#7bfaff',violet='#7030ac',pink='#ff4479';
  const snow='#e0e6f4',blue='#2252a5',russet='#7b2c1c',leather='#401725';
  const sides=[-1,1];

  function build(id,{root,body,head,belt,node,box,shape,segment}) {
    // A segmented arm and leg share the same attachment points across rigs.
    function limbs(garment) {
      return sides.map(s=>{
        const foot=node(root),fist=node(root);
        const [thigh,shin,upper,lower]=garment(s,foot,fist);
        return {s,thigh,shin,foot,upper,lower,fist};
      });
    }
    function shoe(foot,color,sole,weight=1) {
      shape(foot,[[-.086,.184,.098,.053],[-.047,.19,.1,.055],[.025,.151,.092,.036],[.08,.087,.08]],color);
      shape(foot,[[-.087,.19,.104,.053],[-.053,.193,.104,.053]],sole);
      foot.scaling.set(weight,1,weight);
    }
    function hand(fist,color,open=false) {
      shape(fist,[[-.08,.069],[.025,.093,.072],[.098,.076,.067]],color);
      box(fist,.063,.017,0,.064,.10,.076,color,.49);
      if(open)box(fist,.005,.113,0,.083,.095,.105,color,.1);
    }
    function face(tone,hair) {
      shape(head,[[-.057,.094,.092,.048],[.014,.157,.133,.016],[.15,.165,.152],[.24,.146,.128],[.29,.091,.087]],tone,10);
      shape(head,[[.047,.033,.032,.16],[.118,.013,.021,.153]],tone,5);
      for(const s of sides){
        box(head,.146,.107,s*.071,.031,.032,.089,cream).rotation.y=s*.43;
        box(head,.164,.106,s*.062,.021,.032,.026,black);
        const brow=box(head,.151,.139,s*.074,.036,.023,.114,hair);
        brow.rotation.x=s*.23;brow.rotation.y=s*.44;
        box(head,-.009,.056,s*.143,.06,.072,.035,tone);
      }
      box(head,.164,.002,0,.016,.011,.084,russet);
    }

    if(id==='flint'){
      const suit='#cc1d28',bright='#ff4930',dark='#78152a',skin='#be6841',light='#e6945b';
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
      return {limbs:limbs((s,foot,fist)=>{
        const thigh=segment([[0,.146],[.33,.173],[.82,.138],[1,.117]],suit);
        const shin=segment([[0,.117],[.17,.14],[.57,.125],[.68,.1],[1,.075]],dark);
        shape(shin,[[.08,.128],[.38,.147],[.62,.114]],suit);
        shape(shin,[[.62,.113],[.69,.11],[1,.091]],ink);
        shape(shin,[[.68,.114],[.745,.112]],gold);
        shape(foot,[[-.086,.195,.108,.06],[-.033,.192,.102,.06],[.012,.163,.097,.038],[.078,.102,.09]],black);
        box(foot,.153,-.006,0,.068,.036,.19,bright);
        const upper=segment([[-.1,.104],[.13,.137],[.55,.119],[.94,.089],[1,.079]],light);
        shape(upper,[[-.2,.091],[.024,.151],[.31,.148]],suit);
        shape(upper,[[.245,.155],[.335,.152]],bright);
        const lower=segment([[-.09,.078],[.34,.116],[.93,.07]],skin);
        shape(lower,[[.38,.12],[.87,.099],[1,.084]],ink);
        shape(lower,[[.48,.121],[.57,.119]],gold);
        shape(lower,[[.68,.114],[.92,.104]],bright);
        shape(fist,[[-.105,.087],[0,.129,.113],[.096,.108,.094],[.13,.073,.072]],black);
        shape(fist,[[-.049,.126,.117],[.048,.137,.121],[.112,.112,.099],[.147,.08,.072]],suit);
        box(fist,.07,.078,0,.106,.104,.173,bright,-.2);
        box(fist,.074,-.026,-s*.082,.089,.109,.067,ink,.28);
        return [thigh,shin,upper,lower];
      })};
    }

    if(id==='tala'){
      const tone='#944426',hair='#23152a';
      face(tone,hair);
      shape(head,[[.05,.094,.134,-.097],[.218,.173,.182,-.027],[.296,.147,.159,-.039]],hair,10);
      shape(head,[[.167,.191,.176,-.024],[.233,.192,.187,-.018]],jade);
      shape(head,[[.191,.198,.187,-.019],[.207,.2,.19,-.021]],gold);
      // Curly high ponytail with a swinging bundle of faceted puffs.
      const curls=node(head,-.134,.256);
      shape(curls,[[-.05,.078],[.065,.099]],gold);
      for(const [x,y,z,r] of [[-.08,.10,0,.16],[-.23,.08,0,.167],[-.29,-.04,.02,.134],[-.13,.035,.101,.124],[-.16,.05,-.102,.135]]){
        shape(curls,[[-r*.89,r*.46],[0,r],[r*.7,r*.78],[r*.94,r*.32]],hair,7).position.set(x,y,z);
      }
      for(const s of sides){
        shape(head,[[-.031,.015],[0,.039],[.031,.023]],gold).position.set(-.009,-.004,s*.165);
      }
      shape(body,[[0,.158,.17],[.18,.129,.151],[.43,.17,.24],[.5,.114,.201],[.54,.092,.109],[.64,.079,.081]],tone);
      shape(body,[[.17,.144,.167],[.26,.155,.19],[.42,.19,.251],[.503,.135,.206],[.55,.10,.125]],sea);
      shape(body,[[.176,.153,.171],[.229,.159,.193]],jade);
      for(const s of sides)box(body,.157,.361,s*.069,.045,.288,.044,gold).rotation.x=s*.56;
      shape(belt,[[-.064,.202,.214],[.054,.184,.197]],gold);
      const sash=node(belt,-.15,.02,-.044);
      for(const s of sides)box(sash,-.16,-.151,s*.063,.445,.07,.075,s<0?jade:sea,.67+s*.19);
      return {
        animate(wave,power){curls.rotation.z=wave*.16-power*.36;sash.rotation.z=.22*wave-.4*power},
        limbs:limbs((s,foot,fist)=>{
          const thigh=segment([[0,.142],[.4,.168],[.91,.142],[1,.105]],cream);
          const shin=segment([[0,.119],[.27,.153],[.61,.135],[.74,.081],[1,.069]],cream);
          shape(shin,[[.54,.15],[.69,.12],[.77,.098]],sea);
          shape(shin,[[.61,.153],[.66,.14]],jade);
          shape(shin,[[.75,.093],[1,.08]],tone);
          shoe(foot,sea,gold,.88);
          const upper=segment([[-.12,.075],[.12,.099],[.63,.082],[1,.061]],tone);
          shape(upper,[[.32,.107],[.47,.099]],gold);
          const lower=segment([[-.04,.064],[.24,.084],[1,.053]],tone);
          shape(lower,[[.47,.09],[.86,.074]],sea);
          shape(lower,[[.80,.085],[.965,.079]],gold);
          hand(fist,tone,true);
          return [thigh,shin,upper,lower];
        })
      };
    }

    if(id==='rivet'){
      // Riveted pressure vessel, a slotted visor and twin exhaust stacks.
      shape(body,[[-.013,.206,.224],[.24,.233,.258],[.46,.271,.357],[.574,.19,.277]],steel,6);
      shape(body,[[.275,.255,.32],[.409,.289,.365],[.55,.221,.32]],blue,8);
      shape(body,[[.09,.234,.258],[.14,.24,.264]],gold);
      for(const s of sides){
        box(body,-.207,.546,s*.174,.104,.36,.104,black,.21);
        box(body,-.241,.695,s*.174,.12,.082,.12,gold,.21);
        box(body,.198,.412,s*.173,.095,.196,.10,snow,-.23);
      }
      box(body,.266,.417,0,.07,.125,.141,black);
      box(body,.306,.417,0,.022,.082,.094,ice);
      shape(belt,[[-.09,.244,.259],[.055,.224,.246]],black);
      box(belt,.215,-.018,0,.072,.115,.185,gold);
      shape(head,[[-.03,.162,.199],[.15,.222,.22],[.29,.187,.199],[.343,.128,.133]],steel,8);
      shape(head,[[.097,.241,.229],[.211,.243,.235]],black);
      shape(head,[[.142,.247,.24],[.18,.255,.244]],ice);
      shape(head,[[.206,.256,.244],[.269,.213,.218],[.346,.142,.151]],blue);
      box(head,.104,.259,0,.327,.06,.412,snow,.065);
      for(const s of sides) {
        box(head,-.024,.131,s*.218,.163,.20,.077,gold);
        box(head,-.024,.131,s*.266,.088,.109,.032,ink);
      }
      return {limbs:limbs((s,foot,fist)=>{
        const thigh=segment([[0,.144],[.19,.167],[.8,.151],[1,.12]],steel,6);
        shape(thigh,[[.37,.175],[.56,.173]],snow,6);
        const shin=segment([[-.12,.112],[0,.159],[.22,.12],[1,.101]],black);
        shape(shin,[[.24,.167],[.67,.185],[.91,.133]],blue,6);
        shape(shin,[[.67,.188],[.77,.174]],gold,6);
        box(foot,.042,.003,0,.381,.169,.249,steel);
        box(foot,.102,.035,0,.295,.125,.263,blue);
        box(foot,.046,-.065,0,.404,.06,.26,black);
        const upper=segment([[0,.141],[.57,.129],[1,.105]],black);
        shape(upper,[[-.32,.143],[-.05,.223],[.358,.234],[.45,.177]],blue,6);
        shape(upper,[[.25,.243],[.37,.232]],snow,6);
        shape(upper,[[.55,.131],[.77,.129]],gold);
        const lower=segment([[-.11,.097],[.13,.101],[1,.103]],steel);
        shape(lower,[[.21,.152],[.37,.189],[.85,.19],[1,.152]],blue,6);
        for(const y of [.37,.66])shape(lower,[[y,.202],[y+.074,.202]],gold,6);
        box(fist,0,.028,0,.257,.234,.269,black);
        for(const z of [-.09,0,.09])box(fist,.041,.092,z,.237,.154,.078,steel);
        box(fist,.075,.056,s*.14,.122,.055,.025,ice);
        return [thigh,shin,upper,lower];
      })};
    }

    if(id==='vesper'){
      // Long split scarf, sharp hood, asymmetric half-cape and shin guards.
      shape(head,[[-.093,.146,.144],[.054,.209,.18],[.239,.224,.193,-.026],[.342,.154,.167,-.06],[.426,.025,.032,-.107]],violet);
      shape(head,[[-.046,.129,.128,.047],[.115,.153,.156,.046],[.216,.119,.147,.048]],black);
      for(const s of sides){
        const slit=box(head,.181,.121,s*.076,.022,.023,.106,ice);
        slit.rotation.x=s*.28;slit.rotation.y=s*.42;
        box(head,.106,.151,s*.146,.061,.245,.034,'#a86bea',.42);
      }
      shape(head,[[.185,.237,.208,-.01],[.224,.239,.194,-.017],[.267,.208,.195,-.049]],violet);
      shape(body,[[-.05,.158,.164],[.16,.125,.143],[.394,.175,.228],[.523,.144,.226],[.593,.104,.157]],ink);
      shape(body,[[.28,.162,.19],[.46,.186,.274],[.545,.168,.239]],violet);
      shape(body,[[.49,.179,.237],[.56,.21,.226],[.64,.186,.19]],pink);
      const scarf=node(body,-.162,.574);
      for(const s of sides){
        const strip=box(scarf,-.279,.006,s*.075,.629,.085,.046,s<0?pink:'#bf164c',s*.159);
        box(strip,-.248,0,0,.03,.088,.049,cream);
        box(belt,-.073,-.111,s*.177,.266,.274,.055,violet,-.32);
      }
      shape(belt,[[-.042,.184,.193],[.064,.172,.184]],black);
      shape(belt,[[-.006,.192,.198],[.024,.189,.195]],pink);
      return {
        animate(wave,power){scarf.rotation.z=.29+wave*.12-.32*power;scarf.rotation.y=.22*wave},
        limbs:limbs((s,foot,fist)=>{
          const thigh=segment([[0,.127],[.26,.138],[1,.089]],ink);
          shape(thigh,[[.49,.128],[.59,.12]],pink);
          const shin=segment([[0,.094],[.31,.109],[1,.069]],black);
          shape(shin,[[.015,.112],[.144,.122],[.79,.089]],violet,6);
          for(const y of [.31,.44])shape(shin,[[y,.122],[y+.065,.121]],snow,6);
          shoe(foot,ink,pink);
          const upper=segment([[0,.094],[.29,.11],[1,.071]],ink);
          if(s<0)shape(upper,[[-.19,.099],[.03,.157],[.53,.145]],violet,6);
          const lower=segment([[0,.081],[.28,.094],[1,.067]],black);
          shape(lower,[[.18,.109],[.79,.086]],violet,6);
          shape(lower,[[.7,.095],[.864,.084]],pink);
          hand(fist,black);
          return [thigh,shin,upper,lower];
        })
      };
    }

    if(id==='rook'){
      // Wide leather harness, bare shoulders, heavyweight belt and beard.
      const tone='#c5764e',hair='#451920';
      face(tone,hair);
      shape(head,[[.168,.18,.164],[.269,.148,.15],[.314,.089,.092]],tone);
      shape(head,[[-.194,.067,.083,.084],[-.088,.153,.161,.031],[.026,.169,.156,.014],[.053,.142,.157]],hair);
      for(const s of sides){
        box(head,.166,.027,s*.073,.07,.056,.146,russet,-.125).rotation.y=s*.38;
        shape(head,[[-.094,.019],[.017,.043],[.073,.023]],russet).position.set(.093,-.112,s*.085);
        box(head,.096,-.129,s*.085,.062,.041,.063,gold);
      }
      shape(body,[[-.055,.221,.252],[.22,.24,.277],[.4,.258,.38],[.51,.205,.337],[.59,.154,.184],[.66,.141,.165]],tone,10);
      for(const s of sides){
        box(body,.177,.305,s*.159,.104,.524,.09,leather,-.098).rotation.x=s*.44;
        box(body,-.165,.288,s*.153,.112,.519,.094,leather,.086).rotation.x=s*.45;
        box(body,.24,.284,s*.143,.05,.114,.108,gold);
      }
      shape(belt,[[-.106,.242,.276],[.113,.25,.295]],leather);
      for(const y of [-.089,.064])shape(belt,[[y,.256,.303],[y+.029,.255,.303]],gold);
      box(belt,.238,0,0,.088,.178,.266,gold);
      box(belt,.286,0,0,.021,.092,.092,leather).rotation.x=.785;
      return {limbs:limbs((s,foot,fist)=>{
        const thigh=segment([[0,.172],[.43,.174],[.87,.142],[1,.121]],tone);
        shape(thigh,[[-.05,.177],[.22,.205],[.58,.196]],leather);
        shape(thigh,[[.53,.202],[.63,.193]],gold);
        const shin=segment([[-.09,.133],[.23,.143],[1,.098]],black);
        shape(shin,[[.145,.163],[.48,.149],[1,.119]],russet);
        for(const y of [.19,.31])shape(shin,[[y,.165],[y+.064,.162]],cream);
        shoe(foot,leather,black,1.17);
        const upper=segment([[-.27,.112],[.125,.201],[.6,.175],[1,.115]],tone);
        shape(upper,[[.32,.204],[.47,.201]],leather);
        shape(upper,[[.36,.211],[.394,.208]],gold);
        const lower=segment([[-.13,.104],[.29,.165],[.72,.135],[1,.085]],tone);
        shape(lower,[[.36,.165],[.9,.133]],leather);
        for(const y of [.4,.62,.81])shape(lower,[[y,.167-.03*y],[y+.066,.168-.03*y]],cream);
        hand(fist,tone,true);fist.scaling.setAll(1.38);
        return [thigh,shin,upper,lower];
      })};
    }

    if(id!=='fenn')throw Error('Unknown fighter '+id);
    // Folded jacket, angular ears, protruding snout and a jointed brush tail.
    const fur='#f17829',coat='#155678';
    shape(head,[[-.053,.14,.157],[.064,.183,.178],[.215,.169,.174],[.284,.104,.099]],fur);
    shape(head,[[-.044,.153,.094,.101],[.037,.196,.109,.09],[.104,.103,.127,.087]],snow,6);
    box(head,.269,.054,0,.059,.053,.079,black,.25);
    for(const s of sides){
      shape(head,[[.156,.101,.089],[.28,.081,.079,-.033],[.462,.005,.008,-.096]],black,5).position.z=s*.116;
      shape(head,[[.249,.053,.043,.031],[.383,.004,.005,-.026]],cream,5).position.z=s*.124;
      shape(head,[[-.032,.092,.039,-.071],[.063,.159,.049,-.052],[.128,.059,.029]],snow,5).position.z=s*.138;
      const eye=box(head,.144,.129,s*.102,.031,.045,.081,black);
      eye.rotation.y=s*.51;eye.rotation.x=s*.32;
      box(head,.163,.131,s*.098,.014,.026,.014,gold);
    }
    shape(body,[[-.074,.163,.196],[.191,.164,.181],[.435,.204,.264],[.55,.131,.17]],coat);
    for(const y of [.234,.326,.414])box(body,.196,y,0,.034,.023,.151,gold);
    shape(body,[[.479,.165,.213],[.567,.183,.204],[.621,.154,.187]],cream);
    shape(belt,[[-.045,.195,.212],[.065,.194,.22]],russet);
    shape(belt,[[.02,.203,.228],[.046,.203,.231]],gold);
    const tail=node(belt,-.112,-.045),tip=node(tail,0,.52);
    shape(tail,[[0,.068],[.257,.106],[.539,.149]],fur);
    shape(tip,[[-.044,.147],[.14,.166],[.29,.119,.119,.019]],fur);
    shape(tip,[[.26,.131,.13,.015],[.39,.086,.085,.044],[.531,.006,.005,.133]],cream);
    return {
      animate(wave,power,fall){
        tail.rotation.z=1.79+.16*wave-.42*power-.28*fall;
        tip.rotation.z=-1.12+.12*wave;tail.rotation.x=.16*wave;
      },
      limbs:limbs((s,foot,fist)=>{
        const thigh=segment([[0,.137],[.52,.154],[1,.112]],ink);
        const shin=segment([[0,.123],[.36,.149],[.58,.106],[1,.064]],ink);
        shape(shin,[[.56,.11],[1,.075]],cream);
        shape(shin,[[.53,.133],[.63,.12]],gold);
        shoe(foot,black,cream,.9);
        const upper=segment([[-.134,.096],[.2,.128],[.93,.156],[1,.108]],coat);
        shape(upper,[[.71,.161],[.91,.168]],gold);
        const lower=segment([[0,.094],[.57,.077],[1,.059]],fur);
        shape(lower,[[.52,.093],[.9,.08]],leather);
        hand(fist,black,true);
        return [thigh,shin,upper,lower];
      })
    };
  }
  return {roster,build};
})();
