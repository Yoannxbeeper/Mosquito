'use strict';
const stage=document.getElementById('stage'),ui=document.getElementById('ui'),c=ui.getContext('2d'),g=stage.getContext('webgl',{alpha:false,antialias:true});
if(!g){document.body.innerText="Active WebGL et l’accélération graphique dans ton navigateur pour jouer en 3D.";throw Error('WebGL')}
const {cos,sin,hypot,PI,min,max,abs,atan2}=Math,clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
let w,h,F,CX,CY,CZ,t=0,S,ratio;
function resize(){
 w=max(1,innerWidth);h=max(1,innerHeight);ratio=min(devicePixelRatio||1,1.8,1750/max(w,h));S=min(w/1200,h/700);
 ui.width=Math.round(w*ratio);ui.height=Math.round(h*ratio);resizeStage();
 c.setTransform(ratio,0,0,ratio,0,0)
}
window.onresize=resize;
// Une géométrie indexée par forme. Chaque instance porte sa transformation et sa couleur.
const stride=13,meshes=[],verts=[],indices=[];
function mesh(build){
 const start=indices.length;build();
 meshes.push({offset:start*2,count:indices.length-start,data:new Float32Array(256*stride),used:0})
}
for(const n of [24,10])mesh(()=>{
 const first=verts.length/6;
 for(let i=0;i<=n/2;i++)for(let j=0;j<n;j++){
  const a=j*2*PI/n,b=i*2*PI/n-PI/2,p=[cos(a)*cos(b),sin(b),sin(a)*cos(b)];
  verts.push(...p,...p);
  if(i===n/2)continue;
  const l=first+i*n+j,r=first+i*n+(j+1)%n;
  if(i)indices.push(l,l+n,r);
  if(i<n/2-1)indices.push(l+n,r+n,r)
 }
});
mesh(()=>{
 for(let j=0;j<3;j++)for(let d of [-1,1]){
  const start=verts.length/6;
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   let p=[0,0,0],n=[0,0,0];n[j]=p[j]=d;p[(j+1)%3]=a;p[(j+2)%3]=b;verts.push(...p,...n)
  }
  const a=start+(d>0?1:3),b=start+(d>0?3:1);
  indices.push(start,a,start+2,start,start+2,b)
 }
});
const U={},attributes=['center','scale','rot','surface'];
let instancing,locations,graphicsLost=false,renderScale=1,samples=0,frameTime=0;
function resizeStage(){
 stage.width=max(1,Math.round(w*ratio*renderScale));
 stage.height=max(1,Math.round(h*ratio*renderScale));
 g.viewport(0,0,stage.width,stage.height)
}
function adaptResolution(dt){
 if(dt<=0||document.hidden)return;
 frameTime+=dt;samples++;
 if(samples<16)return;
 // Réduire uniquement la surface 3D. L'interface garde sa résolution native.
 const avg=frameTime/samples;
 const next=avg>.04?max(.55,renderScale-.15):avg<.019?min(1,renderScale+.05):renderScale;
 frameTime=samples=0;
 if(next!==renderScale){renderScale=next;resizeStage()}
}
function initGraphics(){
let program=g.createProgram();
function shader(type,src){
 const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(program,s)
}
shader(g.VERTEX_SHADER,`
attribute vec3 pos,norm;
uniform mediump vec3 camera;attribute vec3 center,scale,rot;attribute vec4 surface;
varying mediump vec4 material;
uniform vec2 lens,offset;
varying vec3 N,P;
void main(){
material=surface;
vec3 a=cos(rot),b=sin(rot);
mat3 R=mat3(a.z,b.z,0.,-b.z,a.z,0.,0.,0.,1.)*mat3(a.y,0.,-b.y,0.,1.,0.,b.y,0.,a.y)*mat3(1.,0.,0.,0.,a.x,b.x,0.,-b.x,a.x);
P=center+R*(pos*scale);
N=normalize(R*(norm/scale));
vec3 q=P-camera;
gl_Position=vec4(q.xy*lens-q.z*offset,-q.z*1.004-.2,-q.z);
}`);
shader(g.FRAGMENT_SHADER,`
precision mediump float;
varying vec3 N,P;
uniform vec3 camera;
uniform float dawn,lamp;
varying mediump vec4 material;
void main(){
vec3 n=normalize(N),v=normalize(camera-P);
float k=max(dot(n,normalize(vec3(-.65,.83,.56))),0.);
float m=max(dot(n,normalize(vec3(.88,.52,-.32))),0.);
float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
float spec=pow(max(dot(n,normalize(v+vec3(-.6,.9,.65))),0.),26.);
vec3 rgb=material.rgb*(vec3(.58,.53,.74)+k*vec3(.64,.59,.46)+m*vec3(.22,.41,.58))+vec3(.09,.23,.44)*rim+spec*.15;
rgb*=1.-.29*smoothstep(2.,5.,-P.z);
rgb*=vec3(.88,.91,1.);
rgb+=vec3(.06,.10,.21)*max(0.,n.y)*max(0.,n.x);
rgb*=1.-.29*smoothstep(1.6,3.,-P.y);
rgb+=vec3(.13,.05,.02)*max(0.,-n.x)*max(0.,n.y);
rgb+=lamp*vec3(.6,.235,.07)/(1.+.54*dot(P-vec3(-4.,.5,-.1),P-vec3(-4.,.5,-.1)));
vec3 base=mix(rgb,material.rgb,material.a);
// Lumière froide des contours et ombre sous les objets près du lit.
base+=vec3(.075,.16,.27)*rim*max(0.,n.y)*(1.-material.a);
float bed=smoothstep(-1.8,-.6,P.y);
base*=mix(.87,1.,bed);
float sky=smoothstep(2.15,2.5,P.x)*smoothstep(4.47,4.53,-P.z)*smoothstep(.1,1.1,P.y);
base+=dawn*vec3(.15,.058,.015)*(.5+.5*n.y);
base+=sky*dawn*vec3(.78,.32,.09)*clamp(1.-.17*P.y,0.,1.);
gl_FragColor=vec4(base,1.);
}`);
g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));g.useProgram(program);g.enable(g.DEPTH_TEST);g.clearColor(.10,.09,.22,1);
 for(const key of ['camera','lens','offset','dawn','lamp'])U[key]=g.getUniformLocation(program,key);
 g.enable(g.CULL_FACE);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(verts),g.STATIC_DRAW);
 for(const [i,key] of ['pos','norm'].entries()){
  const id=g.getAttribLocation(program,key);
  g.enableVertexAttribArray(id);g.vertexAttribPointer(id,3,g.FLOAT,false,24,12*i)
 }
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());
 g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),g.STATIC_DRAW);
 instancing=g.getExtension('ANGLE_instanced_arrays');
 locations=attributes.map(name=>g.getAttribLocation(program,name));
 if(instancing){
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
  locations.forEach((id,i)=>{
   g.enableVertexAttribArray(id);
   g.vertexAttribPointer(id,i===3?4:3,g.FLOAT,false,stride*4,12*i);
   instancing.vertexAttribDivisorANGLE(id,1)
  })
 }
 resizeStage()
}
resize();initGraphics();
stage.addEventListener('webglcontextlost',e=>{
 e.preventDefault();graphicsLost=true;
 if(mode==='play')pause();
 clearInput();
 c.clearRect(0,0,w,h);rect(0,0,w,h,navy);
 label('Restauration de la 3D…',w/2,h/2,min(24,w/14),cream)
});
stage.addEventListener('webglcontextrestored',()=>{
 initGraphics();graphicsLost=false;prev=null
});
function solid(x,y,z,a,b,d,col,rz=0,ry=0,rx=0,lit=0,shape=0){
 const m=meshes[shape===3?0:shape||((a+b+d)<.52?1:0)];
 if(m.used===m.data.length){
  const bigger=new Float32Array(m.used*2);bigger.set(m.data);m.data=bigger
 }
 const v=m.data,i=m.used;m.used+=stride;
 v[i]=x;v[i+1]=y;v[i+2]=z;v[i+3]=a;v[i+4]=b;v[i+5]=d;v[i+6]=rx;v[i+7]=ry;v[i+8]=rz;
 v[i+9]=(col>>16)/255;v[i+10]=((col>>8)&255)/255;v[i+11]=(col&255)/255;v[i+12]=lit
}
function flushScene(){
 for(const m of meshes){
  if(!m.used)continue;
  const v=m.data;
  if(instancing){
   g.bufferData(g.ARRAY_BUFFER,v.subarray(0,m.used),g.STREAM_DRAW);
   instancing.drawElementsInstancedANGLE(g.TRIANGLES,m.count,g.UNSIGNED_SHORT,m.offset,m.used/stride)
  }else{
   // WebGL 1 sans ANGLE_instanced_arrays.
   for(let i=0;i<m.used;i+=stride){
    for(let j=0;j<3;j++){
     const k=i+3*j;g.vertexAttrib3f(locations[j],v[k],v[k+1],v[k+2])
    }
    g.vertexAttrib4f(locations[3],v[i+9],v[i+10],v[i+11],v[i+12]);
    g.drawElements(g.TRIANGLES,m.count,g.UNSIGNED_SHORT,m.offset)
   }
  }
  m.used=0
 }
}
function box(x,y,z,a,b,d,col,r=0,lit=0){solid(x,y,z,a,b,d,col,r,0,0,lit,2)}
function rod(x,y,z,X,Y,Z,r,col){
 let l=hypot(X-x,Y-y,Z-z);solid((x+X)/2,(y+Y)/2,(z+Z)/2,l*.5+r,r,r,col,atan2(Y-y,X-x),-Math.asin(clamp((Z-z)/l,-1,1)))
}
function project(x,y,z){let k=F/(CZ-z);return [w/2+(x-CX)*k,h/2-(y-CY)*k-(mode==="setup"&&w<h?h*.28:0),k]}
const ink=0x1a1230,wood=0x61364c,skin=0xffac79,blue=0x5261bc,white=0xfff5de;
function room(){
 for(let i=0;i<5;i++){
  const k=-5.1+i*.34;
  box(k,1.12,-3.41,.12,.5+i*.11,.26,[0xeb506a,0x43c2bd,0xffb44c,0x916ccc,0xf47262][(human+i)%5])
  box(k,1.25,-3.13,.11,.031,.015,white)
 }
 box(-4.42,.61,-3.47,1.11,.083,.52,wood);
 for(let j of [-1,1])box(j*3.43,-.15,-1.89,.043,1.41,.04,cast[human][2],0,.82);

 box(0,0,-5,30,24,.12,0x292650);
 for(let i=-14;i<=14;i++)box(i*1.1,0,-4.84,.026,24,.04,0x39345f);
 for(let i=0;i<13;i++){
 let X=-6.6+i*1.1,Y=3.45+.016*X*X;
 if(i)rod(X-1.1,3.45+.016*(X-1.1)*(X-1.1),-3.25,X,Y,-3.25,.024,ink);
 rod(X,Y,-3.25,X,Y-.135,-3.25,.024,ink);
 solid(X,Y-.19,-3.25,.077,.106,.077,i%3?0xffc962:0xff9f52,0,0,0,1)
 }
 box(4.45,2,-4.7,2.2,2.55,.1,0x8888bb);box(4.45,2,-4.54,2.06,2.4,.04,0x162760,0,1)
 for(let i=0;i<29;i++)solid(2.55+(i*37%41)*.092,.2+(i*67%43)*.092,-4.44,.018,.021,.02,0xbeefff,0,0,0,1)
 solid(5.25,3.09,-4.39,.57,.57,.07,0xfff5be,0,0,0,1)
 for(let i=0;i<8;i++)box(2.72+i*.5,.1+sin(i*4)*.35,-4.35,.26,.8,.04,0x151c50);
 box(4.45,2,-4.2,.07,2.4,.07,blue);box(4.45,2,-4.2,2.1,.065,.07,blue);
 for(let s of [-1,1])for(let i=0;i<4;i++)solid(4.45+s*(2+i*.36),1.7,-4,.3,3.7,.24,i%2?0x45377c:0x5c4ca3,s*.048);
 box(0,-.9,-2.42,3.55,2.35,.28,wood);box(0,1.48,-2.4,3.7,.12,.36,0x945264);
 for(let s of [-1,1]){
 box(s*3.42,-.65,-2.2,.18,2.3,.28,wood);solid(s*3.42,1.7,-2.2,.27,.27,.27,0xb9685b)
 box(4.42*s,-2,-.83,1.07,1,.8,wood);box(s*4.42,-1,-.83,1.14,.1,.86,0xb36a61)
 for(let j=0;j<2;j++){box(s*4.42,-1.4-j*.7,0,.97,.3,.05,0x8a4954);solid(s*4.42,-1.4-j*.7,.09,.105,.1,.1,0xffc356)}
 }
 if(!broken){solid(-4.4,-.72,-.65,.4,.2,.4,0xe07041);box(-4.4,-.2,-.65,.07,.56,.07,0xfeac45)
 for(let i=0;i<13;i++)solid(-4.4,.08+i*.066,-.65,.83-i*.027,.13,.69-i*.021,0xffac42+i*0x402,0,0,0,.93)
 }else solid(-4.4,-.64,-.57,.59,.35,.44,0xd28054,.38)
 box(-4.4,2.9,-4.45,1.06,1.26,.1,wood,-.09);box(-4.4,2.9,-4.32,.94,1.14,.04,0x9e6c85,-.09)
 solid(-4.4,3.13,-4.22,.56,.56,.06,0xffaa63);solid(-4.39,2.87,-4.11,.86,.08,.1,white,.45)
 // Props change with the opponent, behind the headboard.
 const trim=cast[human][2];
 for(let j of [-1,1]){
  box(j*3.42,1.73,-1.96,.095,.27,.079,trim,0,.75)
  if(human===1||human===6){
   box(j*3.82,.68,-1.69,.043,2.51,.038,j>0?0x26ffef:0xff3eb3,0,1);
   box(j*3.78,.68,-1.75,.145,2.52,.131,ink)
  }
 }
 if(human===2){
  rod(3.38,5,-1.5,3.38,2.5,-1.5,.035,ink);
  solid(3.38,2.18,-1.5,.43,.73,.41,0xe74347);
  box(3.38,2.6,-1.06,.26,.066,.03,white)
 }
 if(human===3){
  for(let i=0;i<5;i++){
   let x=3.21+.14*i,y=2+.35*sin(i*2);
   rod(3.56,1.5,-1.2,x,y,-1.19,.024,0x67bc65);
   for(let k=0;k<5;k++)solid(x+.102*cos(k*1.257),y+.102*sin(k*1.257),-1.17,.088,.087,.067,0xf690db);
   solid(x,y,-1.09,.069,.069,.047,0xffec70)
  }
  solid(3.56,1.28,-1.25,.34,.41,.29,0x70d6e8)
 }
 if(human===4){
  for(let i=0;i<3;i++)box(3.8,.52+i*.9,-2.8,1.25,.036,.042,0x904359);
  solid(4.05,2.73,-2.98,.64,.64,.15,0xff6a45,0,0,0,.92)
 }
 if(human===5){
  for(let j=0;j<4;j++){
   let x=2.42+j*.39;
   solid(x,1.79,-1.49,.19,.21,.19,j%2?0x76ffa1:0xff65c2,0,0,0,.67);
   box(x,1.99,-1.49,.066,.195,.063,0x77cbee)
  }
 }
 box(0,-2.55,1.6,3.55,.53,3.7,0x8285cf)
 for(let s of [-1,1])solid(s*1.04,-.35,-1.15,1.99,1.49,.73,0xc9bbdf,s*.18)
 solid(0,-1.87,1,2.47,.81,2.3,0x33a8ab)
 solid(0,-2.05,3.27,3.88,1.04,2.33,cast[human][2])
 solid(0,-1.55,2.34,3.65,.49,.62,0x878ce3)
 for(let i=-4;i<=4;i++)solid(i*.76,-1.9,3.78,.26,.82-.016*i*i,1.9,cast[human][2],0,i*.028)
}
function face(){
 let x=fx,y=fy,a=phase,angry=a>=2,awake=a>0,flinch=ouch>0;
 let color=cast[human][3];
 for(let i=0;i<a;i++)color=(min(255,(color>>16)+10)<<16)|(max(0,((color>>8)&255)-11)<<8)|max(0,(color&255)-5);
 let hair=[0x332039,0x20122a,0x20152d,0xdbcdd1,0x17223a,0xd5effe,0x404970][human];
 rod(-2.12,-1.21,.87,-1.22,-1.55,.28,.36,color);rod(2.12,-1.21,.87,1.22,-1.55,.28,.36,color);
 solid(-2.08,-1.1,.95,.59,.38,.44,color,.29)
 solid(2.08,-1.1,.95,.59,.38,.44,color,-.29)
 
 for(let s of [-1,1]){
 solid(x+s*1.45,y-.07,0,.37,.49,.32,color,s*-.18)
 solid(x+s*1.54,y-.09,.23,.18,.295,.11,0xc65749,s*-.18)}
 solid(x,y,0,1.56,1.53,1.1,color);
 solid(x,y+.76,-.19,1.64,1.09,1.13,hair)
 for(let i=-3;i<=3;i++)solid(x+i*.425,y+1.31-.051*i*i,.49,.48,.365,.36,hair,.47)
 for(let s of [-1,1]){
 solid(x+s*1.371,y+.65,.27,.187,.54,.26,hair,s*.27)
 solid(x+s*.92,y-.32,.862,.29,.13,.048,0xf47b65,s*.12,s*.44)
 let X=x+s*.59,Y=y+.16,blink=flinch||!awake||t%3.8<.12;
 if(blink){
 for(let j=-2;j<=2;j++)solid(X+j*.115,Y+j*j*.015,1.045-j*s*.036,.104,.046,.045,ink,j*.23)
 }else{
 let b=angry?.33:.21;solid(X,Y,1.01,.367,b,.167,white,angry?s*.28:0)
 let dx=clamp(((talk>0?1.54*sin(t*10):px)-s*.59)*.13,-.157,.157),dy=clamp(py*.12,-.09,.09)
 solid(X+dx,Y+dy,1.166,.116,.135,.051,ink);solid(X+dx-.037,Y+dy+.047,1.21,.038,.04,.023,white)
 }
 solid(X,y+.55+(angry?-.043:.02),.962,.402,.087,.09,ink,s*(angry?.45:-.12))
 }
 solid(x,y-.777,.949,angry?.47:.243,flinch?.32:talk>0?.22+.09*sin(t*27):angry?.196:.145+.055*sin(t*2),.104,0x511d32)
 if(angry)solid(x,y-.741,1.022,.419,.088,.055,white)
 else solid(x,y-.856,1.03,.143,.059,.038,0xf36975)
 if(human===0||human===5)for(let s of [-1,1])solid(x+s*.29,y-.49,1.075,.38,.162,.16,ink,-s*.26)
 solid(x,y-.172,1.163,.34,.279,.33,0xff8c66)
 solid(x-.114,y-.077,1.45,.069,.037,.03,0xffc796)
 if(bruise>0)for(let i=0;i<4;i++)solid(x+sideHit*(.8+.083*i),y-.28,.96-i*.03,.032,.154,.051,0xb73547,-.29*sideHit)
 if(phase>=4)for(let j of [-1,1])solid(x+j*.82,y-.12-.62*((t*1.5)%1),1.09,.044,.09,.04,0x69d9ff)
 if(human===1||talk>0&&reaction==='Ça bourdonne !'){
  for(let j of [-1,1]){
   rod(x+j*1.55,y,.34,x+j*1.35,y+1.38,.14,.095,ink)
   solid(x+j*1.54,y,.35,.37,.55,.38,ink)
   solid(x+j*1.63,y,.56,.259,.38,.25,j>0?0x2ae6fc:0xff419c,0,0,0,.78)
  }
  solid(x,y+1.49,.11,1.44,.49,.57,0x45326c)
 }
 if(human===2){solid(x,y+1,.73,1.46,.257,.48,0xb22034);box(x+.62,y-.33,1.058,.26,.084,.028,white,.24)}
 if(human===3||human===5){
  solid(x,y+1.85,-.12,.78,.65,.57,hair)
  for(let j of [-1,1])for(let i=0;i<18;i++){
   let b=i*PI/9;
   solid(x+j*.59+.47*cos(b),y+.16+.38*sin(b),1.235,.096,.04,.036,human===3?0x9e2657:ink,b+PI/2)
  }
  box(x,y+.26,1.25,.15,.034,.03,ink)
 }
 if(human===4){solid(x,y-.77,.68,1.33,.78,.79,0x172137);solid(x,y+.99,.81,1.52,.41,.54,ink);box(x,y+1.02,1.328,.28,.155,.06,0xd35344)}
 if(human===6){box(x,y+.21,1.246,1.18,.24,.08,ink);box(x,y+.21,1.335,.94,.055,.012,0xff263f,0,1)}
 if(cover>0)solid(x,-1.24+min(.73,cover*1.8),1.41,2.64,.58,.21,cast[human][2])
 if(eventId===3){box(x+1.8,.32,.81,.32,.64,.076,ink,.2);box(x+1.8,.32,.9,.27,.56,.03,0x61f8c2,.2,1)}
 
}
function bug(x,y,z,size,yaw,bank){
 let dark=0x281831,[,body,gold,eyes,wings]=skins[mode==='skins'?shown:selected];
 function pt(a,b,d){
 let X=a*cos(yaw)+d*sin(yaw),Z=d*cos(yaw)-a*sin(yaw);
 return [x+(X*cos(bank)-b*sin(bank))*size,y+(X*sin(bank)+b*cos(bank))*size,z+Z*size]}
 function orb(a,b,d,A,B,D,col,r=0,p=0,lit=0){
  const close=mode==='menu'||mode==='skins'||mode==='help';
  solid(...pt(a,b,d),A*size,B*size,D*size,col,bank+r,yaw,p,lit,close&&A>.1?3:0)
 }
 function stick(a,b,d,A,B,D,r,col){rod(...pt(a,b,d),...pt(A,B,D),size*r,col)}
 // Les membranes suivent exactement l'axe entre le thorax et le bout de l'aile.
 function wing(s,j,flap){
  const root=pt(s*.16,.18,-.12-j*.16);
  const tip=pt(s*(1.5+.38*cos(flap)-j*.27),.61+1.16*sin(flap)-j*.59,-1.04-j*.28);
  const [dx,dy,dz]=tip.map((v,i)=>v-root[i]),length=hypot(dx,dy,dz);
  const angle=atan2(dy,dx),pitch=-Math.asin(clamp(dz/length,-1,1));
  const center=root.map((v,i)=>mix(v,tip[i],.51));
  const width=size*(j?.184:.249);
  solid(...center,length*.51,width,.073*size,j?0x69b7ec:wings,angle,pitch,0,.38);
  if(mode==='menu'||mode==='skins'||mode==='help'){
   const vein=center.map((v,i)=>v+(i===2?.068*size:0));
   rod(...root,...vein,size*.016,0xf4ffff);
   rod(...vein,...tip,size*.011,0xe4ffff);
   solid(vein[0]-sin(angle)*width*.54,vein[1]+cos(angle)*width*.54,vein[2],length*.29,size*.023,size*.014,0xfaffff,angle,pitch,0,.8)
  }
 }
 const flap=.69+.52*sin(t*(mode==='play'?88:15));
 for(let s of [-1,1]){
  wing(s,1,flap);wing(s,0,flap);
 for(let j=0;j<3;j++){
 let d=.42-j*.47,A=s*(.72+j*.11),B=-.33+sin(t*7+j)*.11;
 stick(s*.21,-.1,d,A,B,d,.048,dark);stick(A,B,d,A*.83,B-.59,d-.32,.039,dark)
 orb(A*.83,B-.59,d-.32,.079,.082,.13,dark)
 }}
 orb(0,0,-.07,.48,.462,.6,body)
 for(let j=0;j<6;j++){let r=.41-j*j*.008;orb(0,-.052*j,-.57-j*.194,r,r,.277,j%2?dark:gold)}
 orb(0,.16,.57,.671,.637,.57,body)
 for(let s of [-1,1]){
 stick(s*.22,.56,.65,s*.45,1.08,.8,.038,dark)
 orb(s*.45,1.08,.8,.075,.075,.074,gold)
 orb(s*.392,.22,.844,.397,.429,.349,dark)
 orb(s*.4,.219,.902,.361,.39,.351,eyes,0,0,.32)
 orb(s*.398,.23,1.165,.235,.271,.157,0x160f30)
 orb(s*.4-.065,.338,1.30,.072,.084,.04,0xffffff,0,0,.96)
 orb(s*.4+.073,.168,1.32,.031,.031,.022,0xd5fcff,0,0,.95)
 stick(s*.07,.533,1.124,s*.641,.72,.95,.071,dark)
 }
 stick(0,-.06,.99,0,-.45,2.37,.045,0xd9ebff)
 stick(0,-.06,.99,0,-.22,1.54,.097,dark)
 orb(0,-.065,1.11,.148,.13,.128,gold)
}
function fan(){
 let x=4.3,y=.24,z=-.52;
 box(x,-.45,z,.059,.48,.06,0x87bce7)
 solid(x,-.831,z,.48,.098,.34,blue)
 solid(x,y,z,.933,.933,.16,0x202047)
 for(let j=0;j<5;j++){let a=(['menu','skins','setup','help'].includes(mode)?t:rotor)+j*PI*.4;solid(x+.463*cos(a),y+.463*sin(a),z+.18,.383,.153,.054,0xa4daec,a+.21)}
 solid(x,y,z+.21,.18,.18,.13,0xeb7962)
}
function attack(){
 if(!strike)return;
 let {x,y,r,kind,wait,duration}=strike;
 let s=x>=0?1:-1,p=clamp(1-wait/duration),u=wait>0?p**5:clamp(1+wait*2.8),X=x+s*(1-u)*2.26,Y=y+(1-u)*1.1,Z=1.65+.55*(1-u);
 if(strike.sweep){X=x+(-1+2*clamp((.24-wait)/.48))*3;Y=y}
 if(kind===1){
 box(x-1.17,y-.22,1.9,.178,.38,.2,0x50bfac,-.32)
 box(x-1.07,y+.17,1.9,.09,.089,.095,white)
 for(let i=0;i<14;i++){let a=i*2.4,d=u*(.52+.37*sin(7*i));solid(x+d*cos(a),y+d*sin(a),1.75+i*.012,.28*u+.02,.27*u+.02,.22,0x9dda74)}
 }else if(kind===2){
 rod(X,Y,Z,X+s*1.84,Y-2.5,Z,.11,ink)
 solid(X,Y,Z,.95,.95,.053,0x35e8ff)
 solid(X,Y,Z+.04,.83,.83,.05,ink)
 for(let i=-4;i<=4;i++){let m=Math.sqrt(.67-i*i*.029);box(X+.17*i,Y,Z+.095,.014,m,.014,0xb0ffff,0,1);box(X,Y+.17*i,Z+.095,m,.014,.014,0xb0ffff,0,1)}
 }else{
 let elbow=[X+s*1.42,Y-1.8,Z-.69];
 rod(X,Y,Z,...elbow,.345,cast[human][3]);solid(...elbow,.382,.38,.385,cast[human][3]);rod(...elbow,s*2.04,-1.73,.23,.38,cast[human][3]);
 if(human===2){solid(X,Y,Z,.81,.76,.55,0xc5233c);box(X,Y-.61,Z,.48,.18,.4,white);return}
 if(human===3){solid(X,Y,Z,.66,1.15,.174,0xff6c93,.3);solid(X,Y+.13,Z+.19,.61,.34,.17,0xffc938,.28);return}
 if(human===4){solid(X,Y,Z,.71,.68,.241,ink);return}
 solid(X,Y,Z,.626,.615,.26,cast[human][3])
 for(let i=0;i<4;i++)solid(X+s*(i*.232-.58),Y+.52-.06*abs(i-1),Z,.151,.55-.04*abs(i-1),.145,cast[human][3],s*(.48-.087*i))
 solid(X-.566*s,Y-.188,Z,.428,.169,.183,cast[human][3],-s*.24)
 }
}
