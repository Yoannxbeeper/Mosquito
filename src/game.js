const levels=[
 {name:'SOMMEIL LÉGER',detail:'Choisis un cercle et reste dedans',time:30,goal:5,delay:3.7,warn:1.38,r:.74,reach:.47,color:'#7bffdd'},
 {name:'MAUVAISE HUMEUR',detail:'Attention aux doubles claques',time:33,goal:6,delay:2.98,warn:1.16,r:.85,reach:.42,color:'#ffdb49'},
 {name:'PLEIN VENT',detail:'Frein contre les rafales',time:36,goal:7,delay:2.39,warn:1.005,r:.9,reach:.39,color:'#80e6ff'},
 {name:'NUAGE TOXIQUE',detail:'Évite le gaz, même après le jet',time:39,goal:8,delay:2.12,warn:.977,r:.99,reach:.367,color:'#baff6a'},
 {name:'COURT-CIRCUIT',detail:'Fuis la bande électrique en hauteur',time:42,goal:9,delay:1.68,warn:.875,r:1.08,reach:.35,color:'#ff7886'}
];
let mode='menu',phase=0,fx=0,fy=0,ouch=0,px=0,py=0,pz=3,vx=0,vy=0,tx=0,ty=0,
 score=0,life=3,elapsed=0,bites=0,combo=0,charge=0,strike=null,cool=0,inv=0,flash=0,wind=0,timer=0,
 best=0,msg='',notice=0,keys={},pointer=null,trail=[],bits=[],events=0,
 levelTime=0,hits=0,cloud=null,second=false,reason='',perfect=0,peak=0,lastHit=-10,unhurt=0,banner=0,wonBest=false,phaseHits=0,dragId=null;
function savedInt(name){
 try{
  const n=Number(localStorage.getItem(name));
  return Number.isSafeInteger(n)&&n>=0?n:0
 }catch{return 0}
}
best=savedInt('mosquitoNightRecord');
try{sound=localStorage.getItem('mosquitoAudio')!=='off'}catch{}
const cast=[
 ['Le salarié','Claques et double riposte',0x5157b3,0xffaa76],
 ['Le gamer','Réflexes rapides et casque RGB',0x7041db,0xbf714d],
 ['Le boxeur','Enchaînements de crochets',0xc53c52,0x995136],
 ['Mamie','Claquette à large portée',0xb74992,0xe39c74],
 ['Le ninja','Frappes silencieuses',0x303e60,0xe79962],
 ['Le scientifique','Gaz persistant dès le deuxième palier',0x218e98,0xb56a42],
 ['L’exterminateur','Raquettes et balayages dès le début',0x745036,0xb6bac7]
];
const variants=['Nightmare','Blitz','Endless'];
const zones=[
 // Nom, ancrage x/y, points, durée, rayon de jeu, profondeur sur le modèle.
 ['Bras',-2.08,-1.07,100,.52,.37,1.25],['Front',0,.85,150,.62,.32,.93],
 ['Joue',.95,-.36,250,.72,.31,.91],['Oreille',-1.54,-.08,400,.78,.28,.34],
 ['Nez',0,-.172,600,.94,.245,1.49],['Paupière',.59,.16,1000,1.08,.20,1.18]
];
const surprises=[
 ['PANNE','Repère les cibles dans le noir',8],
 ['FRIGO','Il se lève ! Suis son visage',6],
 ['INVASION','Tes alliés attirent les coups',6],
 ['APPEL','Profite de sa distraction',5],
 ['RAGE','Ripostes accélérées',10]
];
let style=0,human=0,wave=0,chain=0,frenzy=0,locks=[],focus=-1,brake=0,windSoon=0,rotor=0,
 eventId=-1,eventTime=0,nextEvent=0,bag=[],reaction='',talk=0,bruise=0,sideHit=1,broken=false,panic=0,cover=0,
 record=0,medals=0,fall=0,hitStop=0;
let startingHuman=0;
const sessionRecords=new Map();
medals=savedInt('nightCrowns')&127;
function keyForRecord(){return style===2?'night3-endless':'night3-'+style+'-'+human}
function readRecord(){
 const key=keyForRecord();
 record=max(sessionRecords.get(key)||0,savedInt(key));
 best=max(best,record,savedInt('mosquitoNightRecord'));
 medals|=savedInt('nightCrowns')&127
}
function stageSeconds(){return style===1?12:style===2?25:levels[phase].time}
// Les cercles, le pointeur, les collisions et le moustique partagent le plan de vol.
const flightZ=1.58;
function cameraX(){return px*.18+max(0,flash)*.151*sin(t*85)}
function cameraY(){return .1+py*.19}
function cameraZ(){return 6.11+(pz-2.6)*.43-max(0,hitStop)*3.5}
function point(i){
 const z=zones[i],side=Math.floor(wave/2)%2?-1:1;
 const x=side*z[1]+(i?fx:0),y=z[2]+(i?fy:0);
 const depth=cameraZ(),k=(depth-flightZ)/(depth-z[6]);
 return [mix(cameraX(),x,k),mix(cameraY(),y,k)]
}
function radius(i){return zones[i][5]*(1.09-phase*.04)}
function visible(i){
 if(locks[i]>0||cover>0&&(i===0||i===2||i===4))return false;
 let [x,y]=point(i);
 return !cloud||hypot(x-cloud.x,y-cloud.y)>cloud.r+.12
}
function enterLevel(n){
 wave=n;phase=min(4,n);levelTime=events=hits=phaseHits=charge=0;strike=cloud=null;second=false;
 timer=n?2.45:3.9;banner=style===1?1.25:2.15;notice=wind=windSoon=0;locks=zones.map(()=>0);focus=-1;
 if(style===2&&n)human=(human+1)%cast.length;
 eventId=-1;eventTime=cover=0;nextEvent=style===1?(n===1||n===3?4:99):style===2?10:9+Math.random()*6;
 tone(310+phase*50,720+phase*80,.31,.07)
}
function clearInput(){
 keys={};pointer=null;dragId=null;buttons=[]
}
function begin(){
 if(style===2&&mode==='lost')human=startingHuman;
 startingHuman=human;
 clearInput();prev=null;activate();readRecord();mode='play';syncAudio();
 bites=elapsed=score=combo=inv=flash=ouch=perfect=peak=unhurt=fx=fy=0;
 chain=brake=frenzy=talk=bruise=panic=fall=hitStop=cool=0;broken=false;
 px=tx=0;py=ty=1.49;vx=vy=0;pz=3;life=4;bits=[];trail=[];reason='';lastHit=-10;wonBest=false;unlock='';bag=[];enterLevel(0)
}
function pause(){
 if(mode!=='pause'&&mode!=='play')return;
 clearInput();prev=null;
 mode=mode==='play'?'pause':'play';
 if(mode==='play')activate();
 syncAudio();mixSound()
}
function finish(ok){
 clearInput();readRecord();
 mode=ok?'win':'lost';unlock=skins.filter(k=>best<k[5]&&score>=k[5]).map(k=>k[0]).pop()||'';
 wonBest=score>record;record=max(record,score);best=max(score,best);
 sessionRecords.set(keyForRecord(),record);
 if(ok&&style===0)medals|=1<<human;
 try{localStorage.setItem('mosquitoNightRecord',best);localStorage.setItem(keyForRecord(),record);localStorage.setItem('nightCrowns',medals)}catch{}
 tone(ok?330:180,ok?1300:38,.72,.12,'triangle')
}
function say(m){msg=m;notice=.93}
function shout(m){reaction=m;talk=1.55}
function burst(x,y,col){
 for(let i=0;i<17;i++){let a=i*2.4;bits.push([x,y,cos(a)*(1+i%4),sin(a)*(1+i%4),.62,col])}
}
const limitX=x=>clamp(x,-2.63,2.63),limitY=y=>clamp(y,-1.46,2.01);
function dash(){
 if(cool>0||mode!=='play')return;
 cool=2.12;inv=.25;
 let x=tx-px,y=ty-py;
 if(strike?.sweep){x=0;y=strike.y>0?-1:1}
 else if(hypot(x,y)<.42){x=px>0?-1:1;y=py>0?-.38:.38}
 if(strike&&!strike.hit&&inDanger(strike))strike.dodge=strike.wait;
 const l=hypot(x,y);x/=l;y/=l;
 // Rebond vers le terrain si la direction choisie bute immédiatement sur un bord.
 if(hypot(limitX(px+1.57*x)-px,limitY(py+1.57*y)-py)<1.25){
  if(limitX(px+1.57*x)!==px+1.57*x)x=-x;
  if(limitY(py+1.57*y)!==py+1.57*y)y=-y
 }
 vx=18*x;vy=18*y;tx=limitX(px+1.57*x);ty=limitY(py+1.57*y);
 pointer=null;charge=0;foley(3,px,.26)
}
function brace(){
 if(mode==='play'&&brake<=0){brake=4.8;foley(3,px,.15)}
}
function danger(){
 let L=levels[phase],kind=phase===4?[2,0,2,1,2,0][events%6]:phase===3&&events%3===0?1:0;
 if(human===5&&phase>=1&&events%3===0)kind=1;
 if(human===6&&events%2===0)kind=2;
 if(second)kind=0;
 const pressure=min(.135,max(0,wave-4)*.018);
 let duration=max(.685,L.warn-pressure-(human===1?.075:0)-(eventId===4?.055:0))+(kind===1?.22:0)+(kind===2?.13:0);
 const decoy=eventId===2;
 // Une attaque détournée vise un insecte et ne balaie pas toute la pièce.
 const sweep=!decoy&&kind===2&&events%6===2;
 strike={kind,x:decoy?(px>0?-1.9:1.9):px,y:decoy?1.23:py,r:sweep?.47:kind===1?.98:L.r+(human===3&&kind===0?.14:0),wait:duration,duration,sweep,decoy,
 follow:!second&&kind===0&&(human===2?events%3!==2:phase>0&&(phase===1?events%3===0:events%4===1))};
 strike.inside=inDanger(strike);second=false;events++;if(human!==4)tone(kind===2?640:275,130,.2,.065,'triangle')
}
function inDanger(a){return (a.sweep?abs(py-a.y):hypot(px-a.x,py-a.y))<a.r&&(pz<4.3||a.kind!==0)}
function hurt(cause){
 if(unhurt>0||inv>0)return;
 life--;combo=charge=chain=0;phaseHits++;flash=.37;unhurt=1.68;reason=cause;
 burst(px,py,'#ff3a57');say(cause+'  −1');tone(145,40,.31,.1,'triangle');
 if(!life){clearInput();mode='fall';fall=.82}
}
function impact(a){
 a.hit=true;foley(a.kind,a.x,.45);
 if(a.kind===1)cloud={x:a.x,y:a.y,r:.64,left:human===5?2.8:1.92};
 if(inDanger(a)&&inv<=0){hurt(['CLAQUE','INSECTICIDE','ÉLECTROCUTION'][a.kind]);return}
 const self=a.kind===0&&hypot(a.x-fx,a.y-fy)<1.65;
 if(self){
  ouch=.44;sideHit=a.x>=fx?1:-1;bruise=4;panic++;
  if(panic%4===2){cover=1.55;shout('Je me cache !')}
  else if(panic===4){broken=true;shout('Ma lampe !')}
  else shout(['Debout dans trois heures…','Aïe ! C’était ma joue !','Il est où ?!','Un seul moustique ?!'][panic%4])
 }
 // Only the last real exit or an in-zone dash counts.
 const delta=a.decoy||unhurt>0?99:(a.dodge??a.exit??99);
 const tight=delta<=.100001,close=delta<=.200001;
 let gain=tight?500:close?250:self?200:50;
 if(tight){perfect++;chain++;cool=0;hitStop=.065}
 else if(!a.decoy)chain=0;
 score+=gain*(frenzy>0?3:1);say((tight?'PARFAIT':close?'DE JUSTESSE':self?'AUTO-CLAQUE':'ESQUIVE')+'  +'+gain*(frenzy>0?3:1));
 if(chain===3){chain=0;frenzy=5;say('FRÉNÉSIE  ×3');tone(420,1350,.35)}
 burst(a.x,a.y,tight?'#72ffff':'#fff2b2')
}
function weather(dt){
 eventTime-=dt;
 if(eventTime<=0&&eventId>=0)eventId=-1;
 if(levelTime>=nextEvent&&stageSeconds()-levelTime>1&&!strike&&!second){
  if(!bag.length)bag=[0,1,2,3,4];
  eventId=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
  eventTime=min(surprises[eventId][2],stageSeconds()-levelTime-.1);nextEvent=999;
  if(eventId===3){shout("Maman, je dors !");timer=eventTime+.25;tone(770,970,.36)}
  if(eventId!==3)timer=max(timer,1.45);
 }
 const p=levelTime%7.7,active=phase>=2;
 windSoon=active&&p>2.5&&p<3.7?3.7-p:0;
 const gust=active?clamp((p-3.7)*3)*clamp((6.9-p)*2.6):0;
 wind=gust*(.85+.15*sin(t*6.4))*(1+(phase-2)*.095);
 rotor+=dt*(2+wind*25);
}
function update(dt){
 const L=levels[phase];
 elapsed+=dt;levelTime+=dt;cool-=dt;inv-=dt;flash-=dt;notice-=dt;ouch-=dt;unhurt-=dt;banner-=dt;
 brake-=dt;frenzy-=dt;talk-=dt;bruise-=dt;cover-=dt;hitStop-=dt;
 const world=dt*(frenzy>0?.58:1);timer-=world;
 weather(dt);
 if(elapsed-lastHit>5.8)combo=0;
 let snack=eventId===1?clamp(eventTime*2)*clamp((surprises[1][2]-eventTime)*2):0;
 fx=sin(t*(1.1+phase*.23))*phase*.049+snack*.45*sin(t*2);
 fy=.065*sin(t*2)+.032*phase+max(ouch,0)*.28+snack*.36;
 let dx=+!!(keys.ArrowRight||keys.KeyD)-!!(keys.ArrowLeft||keys.KeyA||keys.KeyQ),dy=+!!(keys.ArrowUp||keys.KeyW)-!!keys.ArrowDown;
 if(dx||dy){pointer=null;tx+=dx*dt*4.65;ty+=dy*dt*4.65}
 if(pointer){
 let [u,v]=pointer;pointer=null;
 tx=CX+(u-w/2)*(CZ-flightZ)/F;ty=CY-(v-h/2)*(CZ-flightZ)/F;
 }
 tx=limitX(tx);ty=limitY(ty);
 if(inv<.16){
 const drag=brake>1.85?.1:1,push=wind*drag;
 let speed=1-Math.exp(-dt*19);
 vx=mix(vx,clamp((tx-px)*11,-7.8,9.3)-push*7.55,speed);vy=mix(vy,clamp((ty-py)*11,-7,7)+push*1.24*sin(t*5),speed)}
 px=limitX(px+vx*dt);py=limitY(py+vy*dt);
 let pull=keys.KeyS&&inv<=0,dive=keys.KeyZ;
 let nearest=-1,dist=1;
 for(let i=0;i<zones.length;i++){
  locks[i]-=dt;if(!visible(i))continue;
  let [x,y]=point(i),d=hypot(x-px,y-py)/radius(i);
  if(d<dist){dist=d;nearest=i}
 }
 const near=nearest>=0&&inv<=0&&!pull;
 pz=mix(pz,inv>0?3.56:pull?4.8:near?1.62:dive?1.94:2.62,1-Math.exp(-dt*(dive?12:6)));
 if(near&&focus!==nearest){focus=nearest;charge=0}
 if(near&&pz<1.96)charge+=dt*(frenzy>0?1.85:1)/(zones[focus][4]+phase*.023);
 else charge=max(0,charge-dt*1.25);
 if(charge>=1){
 const i=focus,[X,Y]=point(i),z=zones[i];charge=0;combo=min(8,combo+1);peak=max(peak,combo);lastHit=elapsed;
 let gain=z[3]*combo*(frenzy>0?3:1);
 score+=gain;bites++;hits++;ouch=.27;burst(X,Y,i===3?'#ffe056':'#ff5261');
 say(z[0].toUpperCase()+'  +'+gain);tone(480+30*combo,990+combo*60,.17,.055);
 locks[i]=3.15+i*.33;focus=-1;
 if(i===5)shout('Même les yeux ?!');
 if(i===3&&human!==1)shout('Ça bourdonne !');
 if(hits===L.goal&&style===0){score+=500;say('OBJECTIF ATTEINT   +500')}
 if(!strike&&!second&&eventId!==3)timer=min(timer,max(.14,1.64-phase*.21-i*.132))
 }
 if(cloud){
 cloud.left-=world;
 if(cloud.left<=0)cloud=null;
 else if(hypot(px-cloud.x,py-cloud.y)<cloud.r&&unhurt<=0&&inv<=0){hurt('GAZ TOXIQUE');cloud=null;if(!life)return}
 }
 if(timer<=0&&!strike&&stageSeconds()-levelTime>1.54)danger();
 if(strike){
 let a=strike,inside=inDanger(a);
 if(a.inside&&!inside)a.exit=a.wait;
 if(!a.inside&&inside){a.exit=undefined;if(inv<=0)a.dodge=undefined}
 a.inside=inside;a.wait-=world;
 if(a.wait<=0&&!a.hit){impact(a);if(!life)return}
 if(a.wait<-.32){second=a.follow;strike=null;timer=second?.23:max(.62,L.delay*(eventId===4?.48:1)-max(0,wave-4)*.115)}
 }
 bits=bits.filter(b=>{b[0]+=b[2]*dt;b[1]+=b[3]*dt;b[3]-=dt*6;b[4]-=dt;return b[4]>0});
 trail.unshift([px,py]);if(trail.length>9)trail.pop();
 if(levelTime+1e-7>=stageSeconds()){
 if(style===0&&hits<L.goal){reason='Objectif manqué · '+hits+' / '+L.goal;finish(false);return}
 if(!phaseHits)score+=1000;
 if(style!==2&&phase===4){elapsed=style===1?60:180;score+=life*500;finish(true);return}
 if(style===0&&hits>=L.goal+3&&life<4)life++;
 const remainder=max(0,levelTime-stageSeconds());
 enterLevel(wave+1);levelTime=remainder
 }
}
const skins=[
 ['CLASSIQUE',0x443050,0xffb52e,0xff353b,0xbdf8ff,0],
 ['LAGON',0x16486b,0x34ffd7,0xa8ff43,0x6affef,10000],
 ['NÉBULEUSE',0x7039ba,0xff83db,0x50edff,0xffaaf5,24000],
 ['SOLARIS',0xf78a25,0xffed70,0xff3459,0xffdd73,42000]
];
let selected=0,shown=0,unlock='';
try{let n=+localStorage.getItem('mosquitoColor');if(skins[n]&&best>=skins[n][5])selected=n}catch{}
function collection(){
 const u=min(w/580,h/694,1.45),x=w/2,y=h*.718,a=skins[shown],ready=best>=a[5];
 plate(x-246*u,y-62*u,492*u,131*u,27*u);
 label(a[0],x,y-21*u,36*u,ready?mint:yellow,'center',0,true)
 label(!ready?'Record requis · '+a[5].toLocaleString('fr-FR')+' pts':shown===selected?'Équipé':'Disponible',x,y+26*u,18*u,cream)
 btn(x-198*u,y,58*u,55*u,'<',()=>shown=(shown+3)%4)
 btn(x+198*u,y,58*u,55*u,'>',()=>shown=(shown+1)%4)
 btn(x-127*u,y+128*u,192*u,53*u,'RETOUR',back);
 btn(x+103*u,y+128*u,240*u,54*u,ready?'ÉQUIPER':'VERROUILLÉ',()=>{
 if(best>=skins[shown][5]){selected=shown;try{localStorage.setItem('mosquitoColor',selected)}catch{}back()}
 },ready)
}
