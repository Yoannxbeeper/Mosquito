function ambience(){
 flushScene();
 function halo(x,y,r,col){
 let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');rect(x-r,y-r,r*2,r*2,q)
 }
 c.globalCompositeOperation='screen';
 let [x,y,k]=project(-4.4,.44,-.65);if(!broken)halo(x,y,k*2.57,'#ff963569');
 let [mx,my,mk]=project(5.25,3.09,-4.39);halo(mx,my,mk*3,'#6eaaff8a')
 c.globalCompositeOperation='source-over';
 let shade=c.createRadialGradient(w*.5,h*.49,min(w,h)*.22,w*.5,h*.5,hypot(w,h)*.55);
 shade.addColorStop(0,'rgba(19,9,56,0)');shade.addColorStop(1,'#0e073a94');rect(0,0,w,h,shade)
 for(let i=-6;i<=6;i++){
 let [p,q,k]=project(i*1.1,3.26+.016*i*i*1.21,-3.25);
 c.globalCompositeOperation='screen';halo(p,q,k*.44,'#ff9c486a');c.globalCompositeOperation='source-over'
 }
 for(let i=0;i<27;i++){
 let a=i*7.7+t*.31;let X=(.5+.47*sin(a*.24+i))*w,Y=(.47+.49*cos(a*.4+i))*h;
 let r=(1+.72*sin(a))*S;rect(X,Y,r*1.7,r*1.7,'#fff5b078',r)
 }
 if(!phase&&mode==='menu')for(let i=0;i<3;i++){
 let d=(i/3+t*.28)%1,[x,y,k]=project(-.26-.58*d,.22+1.46*d,1.23);
 c.globalAlpha=sin(d*PI);label('Z',x,y,k*(.15+.165*d),'#d7f8ff','center',4*S,true);c.globalAlpha=1
 }
}
// Recentrer le modèle dans sa propre projection évite la déformation aux bords.
function showcase(x,y,size,yaw,bank){
 flushScene();
 g.uniform2f(U.offset,2*x/w,2*y/h);
 bug(CX,CY,CZ-3.53,size*3.53/F,yaw,bank)
}
function draw(){
 buttons=[];let menu=mode==='menu'||mode==='help'||mode==='skins'||mode==='setup',portrait=w/h<1;
 c.clearRect(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 if(mode==='setup'){
 F=portrait?min(w*1.36,h*.74):min(w*.69,h*1.19);CZ=8.8;CX=portrait?0:-.244*w*CZ/F;CY=.12;fy=.05*sin(t*2)
 }else if(menu){
 F=min(w*.79,h*1.21);CX=portrait?0:-1.15;CY=portrait?-1.23:.79;CZ=8.85;
 fy=.052*sin(t*2)
 }else{
 CX=cameraX();CY=cameraY();CZ=cameraZ();
 F=min(w*.78,h*.96,(CZ-flightZ)*min(w/6,h/4.8));
 }
 g.uniform1f(U.lamp,broken?0:1);
 g.uniform2f(U.offset,0,mode==='setup'&&portrait?.56:0);g.uniform1f(U.dawn,menu?0:clamp((elapsed-88)/92));g.uniform2f(U.lens,2*F/w,2*F/h);
 if(mode==='fall')CZ-=.45*(.82-fall);
 g.uniform3f(U.camera,CX,CY,CZ);
 room();fan();face();
 if(mode==='setup'){ambience();selectNight();return}
 if(menu){
 let scale=min(h*.154,w*.128);
 if(mode==='skins'){
 showcase(0,h*.13,min(h*.146,w*.168),-.79+.5*sin(1.75*t),.12)
 ambience();collection();return
 }
 showcase(portrait?0:w*.247,h*((portrait?.251:.136)+sin(t*2)*.012),scale,(portrait?-.5:-.65)+.10*sin(.87*t),.11+sin(t*2)*.051)
 ambience();if(mode==='help')how();else home()
 }else{
 if(eventId===2)for(let i=0;i<4;i++)bug(sin(i*3.9+t*2.9)*1.99,cos(i*1.8+t*4)*1.11,1.62,.075,2+t,0)
 attack();
 let factor=(CZ-pz)/(CZ-flightZ);
 bug(CX+(px-CX)*factor,CY+(py-CY)*factor+.016*sin(16*t),pz,(.132+.036*(pz-1.62))*factor*(portrait?1.29:1),PI-clamp(vx*.095,-.66,.66),mode==='fall'?fall*11:-vx*.052-wind*.36)
 ambience();if(mode==='play')hud();else if(mode==='fall')label('SPLAT !',w/2,h*.43,76*S,yellow,'center',11*S,true);else overlay()
 }
}
ui.onpointerdown=e=>{
 if(graphicsLost)return;
 const x=e.clientX,y=e.clientY;
 for(const [a,b,W,H,f] of buttons){
  if(x<a||x>a+W||y<b||y>b+H)continue;
  const before=mode;f();
  if(mode!==before)buttons=[];
  return
 }
 if(mode==='play'&&dragId===null){
  ui.setPointerCapture?.(e.pointerId);
  dragId=e.pointerId;pointer=[x,y]
 }
};
ui.onpointermove=e=>{
 hoverX=e.clientX;hoverY=e.clientY;
 if(mode==='play'&&(dragId===e.pointerId||dragId===null&&e.pointerType==='mouse'))
  pointer=[e.clientX,e.clientY]
};
ui.onpointerup=ui.onpointercancel=ui.onlostpointercapture=e=>{
 if(dragId===e.pointerId){
  dragId=null;
  if(e.type==='pointercancel')pointer=null
 }
};
// Les lettres sont celles du clavier de l'utilisateur, y compris sur AZERTY.
function controlKey(e){
 return /^[a-z]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.code
}
window.onkeydown=e=>{
 if(graphicsLost||e.metaKey||e.ctrlKey||e.altKey||document.hidden)return;
 const key=controlKey(e);
 if(mode==='play'&&(key.startsWith('Arrow')||key==='Space'))e.preventDefault?.();
 if(e.repeat)return;
 if(mode==='play')keys[key]=true;
 if(key==='Escape'||key==='KeyP'){
  if(['help','skins','setup'].includes(mode))back();else pause()
 }
 if(key==='ShiftLeft'||key==='ShiftRight')brace();
 if(key==='Space')dash();
 if(key==='Enter'){
  if(mode==='pause')pause();
  else if(mode==='menu'||mode==='help')setup();
  else if(mode==='skins')back();
  else if(['setup','lost','win'].includes(mode))begin()
 }
 if(key==='KeyM')toggle()
};
window.onkeyup=e=>{delete keys[controlKey(e)]};
window.onblur=()=>{if(mode==='play')pause()};
document.onvisibilitychange=()=>{
 if(document.hidden&&mode==='play')pause();
 prev=null;syncAudio()
};
let prev=null;
if(document.fonts)for(let family of ['BuzzTitle','BuzzUI'])document.fonts.load('700 32px '+family).catch(()=>{});
function advanceFrame(dt){
 if(mode==='fall'){
  fall-=dt;py-=dt*(.82-fall)*5;
  if(fall<=0)finish(false)
 }else if(mode==='play'){
  while(dt>1e-9&&mode==='play'){
   const step=min(dt,1/90);
   t+=step*(frenzy>0?.63:1);update(step);dt-=step
  }
 }else if(['menu','skins','setup'].includes(mode))t+=dt
}
function loop(now){
 if(graphicsLost){requestAnimationFrame(loop);return}
 const dt=prev===null?0:clamp((now-prev)*.001,0,.35);prev=now;
 adaptResolution(dt);advanceFrame(dt);mixSound();draw();requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
