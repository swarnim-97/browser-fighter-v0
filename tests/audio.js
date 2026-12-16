'use strict';
const assert=require('node:assert/strict');
const Sound=require('../site/audio.js');
const names=['swing','hit','block','throw','ko','ui','grab','break','time'];
const rate=44100;
let peaks=[];
for(const name of names){
  const data=Sound.effect(rate,name);
  assert.ok(data.length>rate*.05);
  assert.ok(data.every(n=>Number.isFinite(n)&&Math.abs(n)<=1),name);
  peaks.push(Math.max(...data.slice(0,2048)));
}
assert.ok(peaks.every(n=>n>.03));
const loop=Sound.track(rate);
assert.equal(loop.length,32*Math.round(rate*60/138));
assert.ok(loop.every(n=>Number.isFinite(n)&&Math.abs(n)<1));
assert.ok(loop.some(n=>n>.3));
console.log('Audio checks passed for nine cues and the 32-beat music loop.');
