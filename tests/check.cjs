// Node 18+ • Tests de logique, sans navigateur ni paquets.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/../index.html','utf8').split('<script>')[1].split('</script>')[0];
new vm.Script(src);
const stub=new Proxy({}, {get:(_,name)=>name==='getExtension'?()=>null:()=>true});
const window={}, document={getElementById:()=>({getContext:()=>stub,addEventListener(){}})};
function run(code){
 let seed=403;
 let deterministic=Object.create(Math);
 deterministic.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 vm.runInNewContext(src+'\n'+code,{assert,console,Math:deterministic,window,document,innerWidth:960,innerHeight:540,devicePixelRatio:1,requestAnimationFrame(){}});
}
run(`
begin();assert.equal(life,4);pause();assert.equal(mode,'pause');pause();
assert.equal(mode,'play');
function advance(n){for(let j=0;j<n&&mode==='play';j++){t+=.01;update(.01)}}
for(let i=0;i<6;i++){
 begin();[px,py]=[tx,ty]=point(i);advance(148);assert.equal(bites,1);assert.equal(score,zones[i][3]);assert(!visible(i))
}
begin();levelTime=29.999;advance(1);assert.equal(mode,'lost');
begin();hits=8;life=3;levelTime=29.999;advance(1);assert.equal(life,4);assert.equal(phase,1)
function dodgeAt(sec,out=false){
 cool=inv=0;px=py=tx=ty=0;danger();strike.wait=sec;
 if(out){px=tx=2;strike.inside=false}
 dash();advance(Math.ceil(sec*100)+1);strike=null
}
begin();dodgeAt(.08,true);assert.equal(perfect,0);
dodgeAt(.14);assert.equal(perfect,0);assert.equal(score,450);
for(let i=0;i<3;i++)dodgeAt(.09);
assert.equal(perfect,3);assert(frenzy>4.95);advance(501);assert(frenzy<=0)
for(let j of [0,1,2]){
 style=j;human=0;begin();
 for(let i=0;i<20000&&mode==='play';i++){
  unhurt=1;hits=12;t+=.01;update(.01);
 }
 if(j===2){assert.equal(wave,8);assert.equal(mode,'play')}
 else {assert.equal(mode,'win');assert.equal(elapsed,j===1?60:180)}
}
style=0;
function push(b){
 begin();t=0;enterLevel(2);px=tx=0;py=ty=-1.35;levelTime=3.71;if(b)brace();advance(87);return Math.abs(px)
}
let off=push(false),on=push(true);console.log({off,on});assert(off>.47&&on<.09);
for(let j=0;j<7;j++){
 human=j;begin();advance(2800);assert.equal(mode,'fall')
}
console.log('V3 • contrôles logiques réussis')
`)
run(fs.readFileSync(__dirname+'/regressions.js','utf8')+`

const result=regressions();
console.log(result.count,'contrôles de régression');
assert.deepEqual(result.failures,[]);
`)
if(process.argv.includes('--balance'))run(`
for(let lag of [.34,.49,.6,.72]){
 let ends=[0,0,0,0,0,0],hitsTaken=[0,0,0,0,0],runs=35;
 for(let n=0;n<runs;n++){
  style=0;human=n%7;begin();let pick=-1,next=0;
  for(let k=0;k<18010&&mode==='play';k++){
   let a=strike;
   if(a&&!a.lag)a.lag=lag*(.68+.64*Math.random());
   if(a&&!a.hit&&!a.decoy&&a.duration-a.wait>=a.lag){
    tx=a.x>0?-1.68:1.68;ty=a.y>.1?-1.08:1.44;next=elapsed+.14;
   }else if(elapsed>next){
    if(pick<0||!visible(pick)){
     let choices=[0,1,2,3,4,5].filter(visible);
     pick=choices[Math.floor(Math.random()*choices.length)]??-1
    }
    if(pick>=0)[tx,ty]=point(pick);
    next=elapsed+lag*.68;
   }
   if(wind>.1&&brake<0&&Math.random()<.045)brace();
   let hp=life;t+=.01;update(.01);if(life<hp)hitsTaken[phase]++
  }
  ends[mode==='win'?5:phase]++
 }
 console.log(lag,ends,hitsTaken)
}
`)
