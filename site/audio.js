'use strict';
const Sound = (() => {
  // Original synth cues. Frequency sweep, duration, gain, noise mix.
  const cues={
    ui:[550,990,.108,.22,.01],swing:[310,65,.15,.17,.83],
    hit:[170,37,.19,.67,.34],block:[780,240,.126,.32,.62],
    throw:[110,26,.45,.68,.25],ko:[275,33,1.2,.6,.19],
    grab:[222,122,.13,.26,.29],break:[600,1130,.17,.22,.33],time:[440,220,.44,.25,.01]
  };
  function effect(sampleRate,name){
    const [a,b,d,g,noise]=cues[name];
    const data=new Float32Array(Math.floor(d*sampleRate));let phase=0;
    for(let i=0;i<data.length;i++){
      const f=i/data.length;
      phase+=Math.PI*2*(a*(b/a)**f)/sampleRate;
      data[i]=g*Math.min(1,i/55)*(1-f)**2*((1-noise)*(Math.sin(phase)+.28*Math.sin(phase*2.02))+noise*(Math.random()*2-1));
    }
    return data;
  }
  function track(rate){
    const beat=Math.round(rate*60/138),data=new Float32Array(beat*32);
    const bass=[38,38,34,36,38,41,34,36],notes=[12,19,24,27,24,19,22,19];
    let seed=145;
    for(let i=0;i<data.length;i++){
      const b=i/beat,bar=Math.floor(b/4),t=(i%beat)/rate,u=(i%(beat/2))/rate,v=(i%(beat/4))/rate;
      const root=440*2**((bass[bar]-69)/12),tau=2*Math.PI;
      const n=(seed=seed*16807%2147483647)/1073741824-1;
      const kick=Math.sin(tau*(51*t+2.4*(1-Math.exp(-43*t))))*Math.exp(-14*t);
      const snare=Math.floor(b)%2?n*Math.exp(-23*t):0;
      const hat=n*Math.exp(-69*u)*(t>.2?.23:.086);
      const sub=Math.tanh(2*Math.sin(tau*root*u))*Math.exp(-9*u);
      const note=root*2**(notes[Math.floor(b*4)%8]/12);
      const lead=(Math.sin(tau*note*v)+.4*Math.sin(2*tau*note*v))*Math.exp(-27*v);
      data[i]=.39*kick+.18*snare+hat+.19*sub+(bar<2?.044:.107)*lead;
    }
    return data;
  }
  class Mixer {
    constructor(){this.volume=.45;this.muted=false;this.playing=false}
    unlock(){
      if(!this.ctx){
        const ctx=this.ctx=new AudioContext();
        this.master=ctx.createGain();this.master.connect(ctx.destination);this.update();
        this.buffers={};
        for(const name of Object.keys(cues))this.buffers[name]=this.buffer(effect(ctx.sampleRate,name));
        this.music=ctx.createGain();this.music.gain.value=0;this.music.connect(this.master);
        const loop=ctx.createBufferSource();loop.buffer=this.buffer(track(ctx.sampleRate));
        loop.loop=true;loop.connect(this.music);loop.start();
      }
      if(this.ctx.state==='suspended')this.ctx.resume();
    }
    buffer(samples){const b=this.ctx.createBuffer(1,samples.length,this.ctx.sampleRate);b.copyToChannel(samples,0);return b}
    update(){if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume,this.ctx.currentTime,.015)}
    play(name){
      if(!this.ctx||!this.buffers[name])return;
      const node=this.ctx.createBufferSource();node.buffer=this.buffers[name];node.connect(this.master);node.start();
    }
    score(on){this.playing=on;if(this.music)this.music.gain.setTargetAtTime(on?.41:0,this.ctx.currentTime,.08)}
  }
  return {cues,effect,track,Mixer};
})();
if(typeof module!=='undefined')module.exports=Sound;
