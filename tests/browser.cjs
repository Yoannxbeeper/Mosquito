// Intégration facultative. Playwright et Chromium sont nécessaires uniquement pour ces tests.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/../index.html');
const browserPath=process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
const errors=[];
async function open(browser,width,height,touch=false,fallback=false){
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch});
 page.setDefaultTimeout(8000);
 page.on('pageerror',err=>errors.push(err.message));
 await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:html,contentType:'text/html'}):r.abort());
 if(fallback)await page.addInitScript(()=>{
  const proto=WebGLRenderingContext.prototype,original=proto.getExtension;
  proto.getExtension=function(name){return name==='ANGLE_instanced_arrays'?null:original.call(this,name)};
  Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}});
  window.AudioContext=undefined
 });
 await page.goto('http://localhost/');
 await page.waitForFunction(()=>buttons.length>0);
 return page
}
async function click(page,index,touch=false){
 await page.waitForFunction(i=>!!buttons[i],index);
 const pos=await page.evaluate(i=>{
  const [x,y,a,b]=buttons[i];
  return [x+a/2,y+b/2]
 },index);
 if(touch)await page.touchscreen.tap(...pos);else await page.mouse.click(...pos)
}
function alignment(){
 const miss=zones.map(()=>0);let cut=0,covered=0;
 for(const phaseIndex of [0,2,4]){
  begin();enterLevel(phaseIndex);
  for(let dir of [-1,1])for(const height of [-1.46,2.01]){
   px=dir*2.63;py=height;pz=2.62;fx=dir*-.55;fy=.49;
   draw();
   const side=phaseIndex===2?-1:1;
   const anchors=[[-2.08*side,-1.07,1.25],[fx,fy+.85,.93],[fx+.92*side,fy-.32,.91],[fx-1.54*side,fy-.08,.34],[fx,fy-.172,1.49],[fx+.59*side,fy+.16,1.18]];
   for(let i=0;i<6;i++){
    const [x,y,k]=project(...point(i),1.58),[a,b]=project(...anchors[i]);
    const r=k*radius(i);miss[i]=max(miss[i],hypot(x-a,y-b)/r);
    if(x-r<0||x+r>w||y-r<0||y+r>h)cut++;
    if(buttons.some(([l,t,W,H])=>x>=l&&x<=l+W&&y>=t&&y<=t+H))covered++
   }
  }
 }
 return {w,h,miss:miss.map(x=>Math.round(x*100)),cut,covered}
}
async function checkBrowser(browser){
 const p=await open(browser,960,540);
 const state=s=>p.waitForFunction(expected=>mode===expected, s);
 const get=code=>p.evaluate(code);
 const eq=async(code,val)=>assert.deepEqual(await get(code),val,code);
 await click(p,1);await state('help');await click(p,0);await state('menu');
 await click(p,2);await state('skins');await click(p,1);await eq('shown',1);await click(p,3);await eq('[mode,selected]',['skins',0]);await click(p,2);
 await state('menu');await click(p,0);await state('setup');
 for(let i=0;i<7;i++){await eq('human',i);await click(p,4)}
 for(let i of [2,1,0]){await click(p,i);await eq('style',i)}
 await click(p,5);await state('play');await p.waitForFunction(()=>elapsed>.1);
 await eq('[ac.state,master.gain.value,hum.buffer.length,fxBuffer.length,g.getError()]',['running',1,53720,96000,0]);
 const samples=await get(`(async()=>{
  const node=ac.createAnalyser();master.connect(node);foley(0);
  await new Promise(done=>setTimeout(done,160));
  const data=new Float32Array(node.fftSize);node.getFloatTimeDomainData(data);
  master.disconnect(node);return Math.max(...data.map(Math.abs))
 })()`);
 assert(samples>.0001,'signal audio');
 await p.keyboard.press('m');await eq('[sound,master.gain.value,localStorage.mosquitoAudio]',[false,0,'off']);
 await p.keyboard.press('m');await p.keyboard.press('Escape');await state('pause');
 await eq('master.gain.value',0);
 const frozen=await get('elapsed');
 await p.keyboard.down('ArrowRight');await p.keyboard.press('Escape');await state('play');
 await p.waitForFunction(n=>elapsed>n,frozen);await eq('tx',0);await p.keyboard.up('ArrowRight');
 await p.keyboard.down('ArrowLeft');await p.waitForFunction(()=>px<-.1);await p.keyboard.up('ArrowLeft');
 await p.keyboard.press('Space');await p.waitForFunction(()=>cool>0);
 await p.keyboard.press('Shift');await p.waitForFunction(()=>brake>0);
 await eq(`(()=>{draw();const [x,y]=buttons[0],e={clientX:x+5,clientY:y+5};
  ui.onpointerdown(e);ui.onpointerdown(e);return mode})()`,'pause');
 await click(p,0);await state('play');
 const ext=await p.evaluateHandle(()=>g.getExtension('WEBGL_lose_context'));
 await ext.evaluate(e=>e.loseContext());await p.waitForFunction(()=>graphicsLost&&mode==='pause');
 const saved=await get('[life,score,elapsed]');
 await ext.evaluate(e=>e.restoreContext());await p.waitForFunction(()=>!graphicsLost&&buttons.length===4);
 await eq('[life,score,elapsed]',saved);await eq('[g.isContextLost(),g.getError()]',[false,0]);
 await click(p,0);await state('play');await p.waitForFunction(n=>elapsed>n,saved[2]);
 await get(`score=45000;finish(true)`);await state('win');await click(p,2);await state('play');await eq('human',1);
 await get('finish(false)');await state('lost');await click(p,1);await state('menu');
 await click(p,2);await state('skins');await click(p,1);await click(p,3);await state('menu');
 await p.keyboard.press('m');await p.reload();await p.waitForFunction(()=>buttons.length);
 await eq('[selected,sound,best,medals]',[1,false,45000,1]);await p.keyboard.press('m');
 const r=await get(fs.readFileSync(__dirname+'/regressions.js','utf8')+'\nregressions()');
 assert.deepEqual(r.failures,[]);console.log(r.count,'contrôles dans Chromium, audio, menus, sauvegardes et restauration WebGL OK');
 for(const [width,height] of [[640,640],[390,844],[844,390]]){
  await p.setViewportSize({width,height});await get('resize()');
  const result=await p.evaluate(alignment);
  assert.equal(result.cut+result.covered,0);
  assert.ok(Math.max(...result.miss)<25,JSON.stringify(result))
 }
 console.log('Ancrage des six cibles et cadrage OK');
 await p.close();
 const mobile=await open(browser,390,844,true);
 await click(mobile,0,true);await click(mobile,5,true);await mobile.waitForFunction(()=>mode==='play'&&elapsed>0);
 const session=await mobile.context().newCDPSession(mobile);
 const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
 const finger={x:100,y:440,id:1},brakeButton={x:85,y:798,id:2},dashButton={x:312,y:798,id:3};
 await send('touchStart',finger);await send('touchStart',finger,brakeButton);
 await mobile.waitForFunction(()=>brake>0&&px<0);
 await send('touchStart',finger,brakeButton,dashButton);await mobile.waitForFunction(()=>cool>0);
 await send('touchCancel');await mobile.waitForFunction(()=>dragId===null);
 await mobile.setViewportSize({width:844,height:390});
 await mobile.waitForFunction(()=>w===844&&h===390&&buttons.length===3);
 await click(mobile,0,true);await mobile.waitForFunction(()=>mode==='pause');
 await click(mobile,0,true);await mobile.waitForFunction(()=>mode==='play');
 assert.equal(await mobile.evaluate(()=>g.getError()),0);
 await mobile.close();
 const fallback=await open(browser,480,320,false,true);
 await fallback.keyboard.press('Enter');await fallback.keyboard.press('Enter');
 await fallback.waitForFunction(()=>mode==='play'&&elapsed>0);
 assert.deepEqual(await fallback.evaluate('finish(false);[mode,g.getError(),!!instancing]'),['lost',0,false]);
 await fallback.close();console.log('Multitouch, rotation et mode sans stockage, audio ni instanciation OK')
}
// Pilote des parties avec des événements de pointeur et le frein, sans intervenir
// sur les points, la vie, les compteurs de temps, les cibles ou les attaques.
async function playRun({live,seed}){
 const original=Math.random;
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let frames=0,choice=-1,last=-1,attacks=0;
 const phases=new Set(),seen=new Set(),start=performance.now();
 function steer(){
  phases.add(wave);
  if(eventId>=0)seen.add(eventId);
  if(wind>.05&&brake<=0)window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft',key:'Shift'}));
  let x,y;
  if(strike&&!strike.hit&&!strike.decoy&&strike.duration-strike.wait>.21){
   x=strike.x>0?-1.74:1.74;y=strike.y>0?-1.14:1.48;
   if(last!==strike){last=strike;attacks++}
   choice=-1
  }else{
   if(choice<0||!visible(choice)){
    const candidates=[0,1,2,3,4,5].filter(visible);
    candidates.sort((a,b)=>{
     const distance=i=>{const [X,Y]=point(i);return hypot(px-X,py-Y)+zones[i][4]*2.5};
     return distance(a)-distance(b)
    });
    choice=candidates[0]??-1
   }
   [x,y]=choice<0?[0,1.5]:point(choice);
   x+=wind*(brake>1.85?.068:.68)
  }
  const [u,v]=project(x,y,1.58);
  ui.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:u,clientY:v}))
 }
 try{
  if(!live)draw();
  while((mode==='play'||mode==='fall')&&frames++<15000){
   if(mode==='play'&&(style!==2||wave<7))steer();
   if(live)await new Promise(requestAnimationFrame);
   else advanceFrame(1/30)
  }
  if(!live)draw();
  return {mode,style,human,elapsed,bites,life,score,attacks,phases:[...phases],events:[...seen],frames,seconds:(performance.now()-start)/1000,error:g.getError()}
 }finally{Math.random=original}
}
async function runs(browser,live){
 const profiles=live?[[1,0,844,390],[1,5,390,844]]:[[0,0,960,540],[1,1,390,844],[0,2,640,640],[1,3,960,540],[0,4,390,844],[1,5,960,540],[0,6,960,540],[2,0,640,480]];
 for(const [style,human,width,height] of profiles){
  const p=await open(browser,width,height);
  await click(p,0);await click(p,style);
  for(let i=0;i<human;i++)await click(p,4);
  await click(p,5);await p.waitForFunction(()=>mode==='play'&&elapsed>0);
  const result=await p.evaluate(playRun,{live,seed:403+human});
  console.log(live?'Temps réel':'Accéléré',JSON.stringify(result));
  assert.equal(result.error,0);assert.equal(result.style,style);if(style!==2)assert.equal(result.human,human);
  else assert.ok(result.phases.length>=7&&result.mode==='lost','Endless sur sept vagues puis défaite');
  assert.ok(['lost','win'].includes(result.mode)&&result.bites>0);
  if(style!==2){
   assert.equal(result.mode,'win');assert.equal(result.elapsed,style?60:180);
   assert.equal(result.phases.length,5)
  }
  await p.close()
 }
}
async function main(){
 const browser=await chromium.launch({executablePath:browserPath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  if(process.argv.includes('--live'))await runs(browser,true);
  else if(process.argv.includes('--runs'))await runs(browser,false);
  else await checkBrowser(browser);
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e,errors);process.exitCode=1})
