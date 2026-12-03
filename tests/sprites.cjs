const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const png=fs.readFileSync('www/fighters.png');
assert.equal(png.readUInt32BE(16),1254);
assert.equal(png.readUInt32BE(20),1254);
assert.equal(png[25],6);
class Image {
  complete=true;
  naturalWidth=1254;
  addEventListener() {}
}
let clock,frameCallback;
const window={};
const browser={window,Image,performance:{now:()=>0},matchMedia:()=>({matches:false}),
  requestAnimationFrame:fn=>{frameCallback=fn;return 1;},cancelAnimationFrame(){}};
vm.runInNewContext(fs.readFileSync('www/models.js','utf8'),browser);
const {roster,paint,attack}=window.ArenaModels;
const observed=new Set();
for (const model of Object.keys(roster)) {
  let frame,rotation,flip;
  const ctx={
    clearRect(){},save(){},restore(){},translate(){},
    scale(x){flip=x;},rotate(angle){rotation=angle;},
    drawImage(_,x,y,w,h){frame=[x,y,w,h];}
  };
  const canvas={dataset:{model},isConnected:true,closest:()=>true,getContext:()=>ctx};
  paint(canvas);
  assert.equal(flip,-1);
  const [x,y,w,h]=frame;
  assert.ok(x>=0 && y>=0 && x+w<=1254 && y+h<=1254);
  observed.add(frame.join(','));
  attack(canvas,true);
  clock=120;
  frameCallback(clock);
  assert.ok(Math.abs(rotation)>.1);
  frameCallback(245);
  assert.ok(Math.abs(rotation)<.00001);
}
assert.equal(observed.size,4);
console.log('PASS: four distinct sprite regions, mirrored opponent, animated attack and recovery.');
