const yellow='#ffe353',cream='#fffbe9',navy='#111028',coral='#ff637d',mint='#71fcd6',panel='#131632ee',lilac='#c0c7ef';
let buttons=[],hoverX=-1,hoverY=-1;
function rect(x,y,a,b,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()}
function label(str,x,y,n,col=cream,align='center',outline=0,display=false){
 c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';c.font='700 '+n+'px '+(display?'BuzzTitle,':'BuzzUI,')+' Arial,sans-serif';c.fillStyle=col;
 if(outline){c.strokeStyle=navy;c.lineWidth=outline;c.strokeText(str,x,y)}
 c.fillText(str,x,y)
}
function ring(x,y,r,col,l=3,p=1,start=-PI/2){
 c.beginPath();c.arc(x,y,r,start,start+PI*2*min(.9999,p));c.lineWidth=l;c.strokeStyle=col;c.stroke()
}
function plate(x,y,a,b,r=16,fill=panel){
 rect(x-1,y-1,a+2,b+2,'#b3d0ff4f',r+1);rect(x,y,a,b,fill,r)
}
function path(coords,col){
 c.beginPath();for(let [x,y] of coords)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()
}
function icon(k,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);c.lineCap='round';
 if(k==='play')path([[-.61,-.88],[.84,0],[-.61,.88]],col)
 if(k==='pause')for(let s of [-1,1])rect(.38*s-.19,-.77,.38,1.54,col,.09)
 if(k==='bolt')path([[.3,-1],[-.76,.14],[-.12,.14],[-.29,1],[.78,-.21],[.13,-.21]],col)
 if(k==='sound'){
 path([[-1,-.29],[-.58,-.29],[-.1,-.81],[-.1,.81],[-.58,.29],[-1,.29]],col)
 if(sound)for(let l of [.55,.98])ring(-.14,0,l,col,.15,.26,-.817)
 else{c.rotate(.785);rect(.03,-.44,1,.15,col);rect(.45,-.87,.15,1,col)}
 }
 if(k==='heart'){
 c.beginPath();c.moveTo(0,.85);c.bezierCurveTo(-2,-.32,-.54,-1.48,0,-.52);c.bezierCurveTo(.54,-1.48,2,-.32,0,.85);c.fillStyle=col;c.fill()
 }
 if(k==='moon'){
 c.beginPath();c.arc(0,0,.92,-1.37,.22,true);c.quadraticCurveTo(-.21,.33,.18,-.9);c.fillStyle=col;c.fill()
 }
 c.restore()
}
function btn(x,y,a,b,str,fn,primary=false,symbol=''){
 buttons.push([x-a/2,y-b/2,a,b,fn]);
 const over=abs(x-hoverX)<a/2&&abs(y-hoverY)<b/2;
 let r=b*.32,fg=primary?navy:cream;
 rect(x-a/2,y-b/2+4,a,b,primary?'#e28a27':'#0b0b23',r);
 plate(x-a/2,y-b/2,a,b,r,primary?(over?'#fff2a1':yellow):(over?'#414477':'#252948'))
 if(symbol)icon(symbol,x-(str?a*.325:0),y,b*(str?.18:.28),fg);
 if(str)label(str,x+(symbol?a*.07:0),y+b*.024,b*(primary?.48:.39),fg,'center',0,true)
}
function toggle(){
 sound=!sound;if(sound)activate();syncAudio();
 try{localStorage.setItem('mosquitoAudio',sound?'on':'off')}catch{}
 if(sound)tone(340,710)
}
function back(){
 if(style===2&&['lost','pause','play','fall'].includes(mode))human=startingHuman;
 clearInput();mode='menu';syncAudio();wind=bruise=cover=talk=frenzy=panic=0;broken=false;eventId=-1;strike=cloud=null;phase=ouch=fx=fy=flash=0;
}
function smallSound(u){
 btn(w-49*u,45*u,51*u,49*u,'',toggle,false,'sound')
}
function home(){
 let portrait=w/h<1,sc=portrait?min(w/612,h/1010):S;
 let x=portrait?w*.5:w*.284,y=portrait?h*.61:h*.467;
 let grad=c.createLinearGradient(0,0,portrait?0:w,portrait?h:0);
 grad.addColorStop(0,portrait?'#090b2611':'#090b26fa');grad.addColorStop(.39,portrait?'#080c2d36':'#0b1034bc');grad.addColorStop(.72,portrait?'#080c2dee':'#100d2d00');grad.addColorStop(1,portrait?'#070a23':'#100d2d00');rect(0,0,w,h,grad)
 c.save();c.translate(x,y);c.scale(sc,sc);
 c.save();c.rotate(-.05)
 rect(-107,-245,214,50,'#171939',22);icon('moon',-70,-220,16,yellow);label('03:00 AM',14,-219,26,mint);
 function title(str,y,n,col,len){
 c.font='700 '+n+'px BuzzTitle,Arial,sans-serif';
 c.save();c.transform(len/c.measureText(str).width,0,-.12,1,0,0);
 label(str,0,y+9,n,'#fc794d','center',20,true);label(str,0,y+7,n,'#ec7346','center',5,true);label(str,0,y,n,col,'center',4,true);c.restore()
 }
 title('MOSQUITO',-117,160,cream,530);title('SIMULATOR',-3,136,yellow,507);c.restore()
 label('3 MODES    /    7 DORMEURS    /    1 MOUSTIQUE',0,92,19,'#cae1ff')
 c.restore()
 btn(x,y+169*sc,360*sc,75*sc,'JOUER',setup,true,'play')
 btn(x-110*sc,y+251*sc,226*sc,52*sc,'COMMENT JOUER',()=>{mode='help'})
 btn(x+120*sc,y+251*sc,191*sc,52*sc,'MOUSTIQUES',()=>{shown=selected;mode='skins'})
 label('Record   '+best.toLocaleString('fr-FR')+' pts',x,y+318*sc,20*sc,mint)
 label('V3.1',w-14,h-13,12,lilac,'right',3,true);
 smallSound(max(.84,sc))
}
function how(){
 rect(0,0,w,h,'#060920cf');let u=min(w/575,h/640,1.42),x=w/2,y=h/2;
 plate(x-265*u,y-300*u,530*u,600*u,30*u)
 label('NUIT BLANCHE',x,y-243*u,51*u,yellow,'center',0,true)
 let touch='ontouchstart' in window;
 let rows=[
 ['01   GUIDE LE MOUSTIQUE',touch?'Glisse ton doigt pour voler.':'Souris ou flèches • Z plonge, S recule.'],
 ['02   BOURDONNE OU PIQUE','Choisis un cercle et reste dedans pour marquer.'],
 ['03   ESQUIVE',touch?'Fuis le rouge ou touche Éclair.':'Fuis le rouge ou appuie sur Espace.'],
 ['04   RÉSISTE AU VENT','Frein ou Maj réduit la poussée pendant 3 s.'],
 ['05   FRÉNÉSIE   ×3','3 esquives parfaites de suite à moins de 0,1 s.']
 ];
 rows.forEach(([a,b],i)=>{label(a,x-223*u,y+(-173+i*74)*u,25*u,mint,'left',0,true);label(b,x-223*u,y+(-144+i*74)*u,18*u,cream,'left')})
 btn(x-139*u,y+228*u,157*u,55*u,'RETOUR',back)
 btn(x+87*u,y+228*u,249*u,60*u,'JOUER',setup,true,'play')
}
function hud(){
 let side=w/h<1,u=side?min(w/465,h/720):min(h/590,w/916,1.64);
 let L=levels[phase],left=max(0,Math.ceil(stageSeconds()-levelTime)),clock=style===0?180+Math.floor(elapsed):style===1?Math.ceil(60-elapsed):Math.floor(elapsed);
 let [A,B]=project(px,py,flightZ);
 if(eventId===0){
 let dark=c.createRadialGradient(A,B,25*u,A,B,245*u);dark.addColorStop(0,'#02032015');dark.addColorStop(1,'#02031cdf');rect(0,0,w,h,dark)
 }
 if(wind){
 c.save();c.globalAlpha=min(1,wind);let flow=c.createLinearGradient(w,0,w*.54,0);
 flow.addColorStop(0,'#40deff63');flow.addColorStop(1,'#39deff00');rect(w*.54,0,w*.46,h,flow);
 for(let i=0;i<34;i++){
 let x=w-((i*119+t*(980+50*(i%6)))%(w+240)),y=h*.15+(i*67)%(h*.7)+sin(i+t*6)*9*u;
 rect(x,y,46+i%5*22,2,'#a8faff96',1)
 if(i%5===0)path([[x-9*u,y],[x+5*u,y-6*u],[x+5*u,y+6*u]],'#b9ffffaa')
 }
 c.restore()
 }
 for(let i=trail.length-1;i>0;i--){let [x,y]=project(...trail[i],flightZ);ring(x,y,max(1,(9-i)*u*.63),'#a0faff88',u*2)}
 if(cloud){
 let [x,y,k]=project(cloud.x,cloud.y,flightZ),r=k*cloud.r;
 c.save();c.globalAlpha=min(1,cloud.left*3);let haze=c.createRadialGradient(x,y,0,x,y,r);haze.addColorStop(0,'#bafc41cb');haze.addColorStop(1,'#9ee42f45');rect(x-r,y-r,r*2,r*2,haze,r)
 ring(x,y,r,'#d8ff71',2*u);label('GAZ',x,y,19*u,cream,'center',5*u);c.restore()
 }
 const warning=strike&&strike.wait>0;
 if(warning){
 let a=strike,[x,y,k]=project(a.x,a.y,flightZ),rr=k*a.r,frac=a.wait/a.duration;
 if(a.sweep){
 rect(0,y-rr,w,2*rr,'#ff124555')
 for(let i of [-1,1]){rect(0,y+i*rr,w,4*u,coral);rect(0,y+i*rr*frac,w,2*u,cream)}
 }else{
 c.beginPath();c.arc(x,y,rr,0,7);c.fillStyle='#ff193c45';c.fill()
 ring(x,y,rr,'#ff3354',4*u);ring(x,y,rr*frac,'#ffb5be',3*u)
 }
 }
 for(let i=0;i<zones.length;i++){
 if(!visible(i))continue;
 let [X,Y,K]=project(...point(i),flightZ),r=K*radius(i),hot=focus===i&&charge>0,col=i<2?mint:i<4?yellow:'#ff92cf';
 if(hot){ring(X,Y,r+6*u,'#11203c',6*u);ring(X,Y,r+6*u,'#ffffff',5*u,charge)}
 ring(X,Y,r,navy,4*u);ring(X,Y,r,col,2.3*u)
 if(!hot)label(''+zones[i][3],X,Y,Math.min(17*u,r*.84),cream,'center',4*u,true)
 }
 if(frenzy>0){
 c.save();c.globalCompositeOperation='screen';
 for(let i=0;i<16;i++){let angle=i*PI/8+t*2,d=36*u+sin(t*20+i)*7*u;
 rect(A+cos(angle)*d,B+sin(angle)*d,3*u,3*u,mint,1)}
 let rad=c.createRadialGradient(A,B,2*u,A,B,55*u);rad.addColorStop(0,'#30fff950');rad.addColorStop(1,'#19f4fc00');rect(A-55*u,B-55*u,110*u,110*u,rad);c.restore();
 ring(A,B,28*u,'#5fffff',3*u);ring(A,B,36*u,'#5fffff',2*u,frenzy/5)}
 for(let b of bits){let [x,y]=project(b[0],b[1],1.6);rect(x,y,11*b[4]*u,15*b[4]*u,b[5],2)}
 if(inv>0||unhurt>0)ring(A,B,30*u,mint,3*u)
 if(flash>0){c.globalAlpha=flash;rect(0,0,w,h,'#ff1436');c.globalAlpha=1}
 let a=side?143:207;
 plate(15*u,15*u,a*u,76*u,17*u)
 for(let j=0;j<4;j++)icon('heart',(39+27*j)*u,38*u,12*u,j<life?coral:'#564c70')
 label(score.toLocaleString('fr-FR')+' pts',29*u,68*u,23*u,cream,'left',0,true)
 if(combo>1){
 let q=side?114:181,d=side?110:42;
 rect((q-20)*u,(d-14)*u,40*u,28*u,yellow,9*u);label('×'+combo,q*u,d*u,17*u,navy)
 }
 let b=side?221:382,l=side?170*u:(w-b*u)/2;
 plate(l,15*u,b*u,76*u,17*u);
 label(style===2?'VAGUE '+(wave+1):style===1?'BLITZ   '+(phase+1)+'/5':(phase+1)+'/5   '+(side?['CALME','DOUBLE','VENT','GAZ','BOSS'][phase]:L.name),l+16*u,39*u,22*u,L.color,'left',0,true)
 label(left+' s',l+(b-17)*u,39*u,21*u,left<=7?coral:cream,'right')
 let bar=(b-95)*u;
 rect(l+16*u,62*u,bar,10*u,'#414669',4*u);rect(l+16*u,62*u,bar*(style?levelTime/stageSeconds():clamp(hits/L.goal)),10*u,style?mint:hits>=L.goal?mint:yellow,4*u)
 label(style?'× '+bites:hits+'/'+L.goal,l+(b-17)*u,67*u,18*u,hits>=L.goal?mint:cream,'right')
 let clockStr=String(Math.floor(clock/60)).padStart(2,'0')+':'+('0'+clock%60).slice(-2);
 if(!side){
 plate(w-215*u,16*u,125*u,52*u,16*u)
 icon('moon',w-192*u,41*u,12*u,yellow);label(clockStr,w-141*u,42*u,26*u,cream,'center',0,true)
 }else label(clockStr,w/2,118*u,24*u,cream,'center',4*u,true)
 btn(w-38*u,42*u,45*u,49*u,'',pause,false,'pause')
 if(frenzy>0||chain)label(frenzy>0?'FRÉNÉSIE ×3   '+frenzy.toFixed(1)+' s':'PARFAIT   '+chain+'/3',side?w/2:115*u,side?155*u:116*u,20*u,mint,'center',4*u,true)
 if(eventId>=0){
 let ev=surprises[eventId];label(ev[0]+'   /   '+Math.ceil(eventTime)+' s',w/2,side?188*u:113*u,23*u,yellow,'center',5*u,true);
 if(eventTime>min(ev[2],stageSeconds()-9)-1.85)label(ev[1],w/2,side?218*u:139*u,15*u,cream,'center',4*u)
 }
 if(notice>0&&banner<=0)label(msg,w/2,h*.754,24*u,yellow,'center',6*u,true)
 if(talk>0&&banner<=0&&!(side&&eventId>=0)){
 let q=side?w*.5:133*u,y=side?h*.28:155*u;plate(q-118*u,y-20*u,236*u,40*u,16*u,cream);
 label(reaction,q,y,16*u,navy)
 }
 let tip=warning?(strike.sweep?'Monte ou descends !':strike.follow?'Double attaque !':['Esquive !','Évite le nuage !','Raquette !'][strike.kind]):second?'Deuxième coup !':windSoon?'Rafale dans '+windSoon.toFixed(1)+' s':wind?(brake>1.85?'Frein actif':'Vent ! Freine ou vise à droite'):cloud?'Évite le gaz vert !':charge>0?zones[focus][0]+'   +'+zones[focus][3]:(style===0&&hits>=L.goal?(life<4&&phase<4?(hits>=L.goal+3?'Vie gagnée au prochain palier':'Encore '+(L.goal+3-hits)+' pour une vie'):'Objectif atteint • Garde ton combo !'):bites===0?'Reste dans un cercle':'Choisis ta prochaine cible');
 let bw=side?w-30*u:367*u;
 let x=w/2, y=h-(side?141:54)*u;
 if(banner<=0)plate(x-bw/2,y-25*u,bw,50*u,16*u,warning?'#661735fa':panel)
 if(banner<=0)label(tip,x,y+1*u,18*u,warning?cream:mint)
 btn(102*u,h-55*u,162*u,55*u,brake>1.85?'ANCRÉ':brake>0?brake.toFixed(1)+' s':'FREIN',brace,!!windSoon||!!wind&&brake<=0)
 btn(w-97*u,h-55*u,154*u,55*u,cool>0?cool.toFixed(1)+' s':'ÉCLAIR',dash,cool<=0,'bolt')
 if(!side){label('MAJ',102*u,h-98*u,14*u,cream,'center',3*u);label('ESPACE',w-97*u,h-98*u,14*u,cream,'center',3*u)}
 if(banner>0){
 let x=w/2,y=side?h*.265:h-56*u;
 c.save();c.globalAlpha=clamp(banner*2.9);
 plate(x-200*u,y-44*u,400*u,92*u,22*u,'#0d1028ef')
 label(style===2?'VAGUE '+(wave+1)+'  /  '+cast[human][0]:'0'+(phase+1)+'   '+L.name,x,y-13*u,30*u,L.color,'center',0,true)
 label(L.detail,x,y+20*u,17*u,cream);c.restore()
 }
}
function overlay(){
 rect(0,0,w,h,'#060820bc');let q=min(w/560,h/600,1.4),x=w/2,y=h/2;
 let paused=mode==='pause',ok=mode==='win';
 plate(x-253*q,y-269*q,506*q,538*q,32*q)
 label(variants[style]+'  /  '+(wave+1)+'     •     '+Math.floor(elapsed/60)+' min '+String(Math.floor(elapsed%60)).padStart(2,'0')+' s',x,y-222*q,17*q,lilac)
 label(paused?'PAUSE':ok?(style===1?'BLITZ TERMINÉ':'NUIT BLANCHE !'):life?'IL S’EST RENDORMI':'ÉCRABOUILLÉ !',x,y-159*q,49*q,life?yellow:coral,'center',0,true)
 label(paused?levels[phase].detail:ok?cast[human][0]+'  •  '+(style===1?'60 secondes':'6 h du matin'):reason,x,y-108*q,19*q,cream)
 label(score.toLocaleString('fr-FR')+' PTS',x,y-42*q,42*q,mint,'center',0,true)
 label(!paused&&unlock?'DÉBLOQUÉ  •  '+unlock:!paused&&wonBest?'NOUVEAU RECORD !':'Record   '+record.toLocaleString('fr-FR'),x,y+1*q,17*q,yellow)
 label(bites+' cibles     •     Combo ×'+peak+'     •     '+perfect+' parfaites',x,y+55*q,17*q,lilac)
 btn(x,y+126*q,286*q,64*q,paused?'REPRENDRE':'REJOUER',paused?pause:begin,true,'play')
 btn(x-153*q,y+208*q,118*q,49*q,'MENU',back)
 btn(x+6*q,y+208*q,168*q,49*q,ok&&style===0?'NUIT SUIVANTE':'MODES',ok&&style===0?()=>{human=(human+1)%7;begin()}:setup)
 btn(x+163*q,y+208*q,76*q,49*q,'',toggle,false,'sound')
}
function setup(){back();mode='setup';readRecord()}
function selectNight(){
 const vertical=w<h,u=min(w/(vertical?568:1090),h/(vertical?1000:675),1.7),x=vertical?w*.5:w*.278,y=vertical?h*.674:h*.494;
 let grad=c.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
 grad.addColorStop(0,vertical?'#08092200':'#060a26ff');grad.addColorStop(.47,'#0a1033ed');grad.addColorStop(1,vertical?'#030821ff':'#10103700');rect(0,0,w,h,grad);
 label('CHOISIS TA NUIT',x,y-248*u,54*u,cream,'center',0,true)
 for(let i=0;i<3;i++)btn(x+(i-1)*164*u,y-168*u,153*u,49*u,variants[i].toUpperCase(),()=>{style=i;readRecord()},style===i)
 label(['3 min   •   Atteins les 5 quotas','60 s   •   Marque un maximum de points','Survis   •   Nouveau dormeur toutes les 25 s'][style],x,y-105*u,18*u,mint)
 plate(x-240*u,y-60*u,480*u,157*u,24*u,'#14183dee')
 label((medals&(1<<human)?'VAINCU    /    ':'')+'0'+(human+1)+'   SUR   07',x,y-28*u,15*u,yellow)
 label(cast[human][0].toUpperCase(),x,y+12*u,34*u,cream,'center',0,true)
 label(cast[human][1],x,y+64*u,17*u,lilac)
 for(let i of [-1,1])btn(x+i*202*u,y+10*u,46*u,58*u,i<0?'<':'>',()=>{human=(human+7+i)%7;readRecord()})
 label('Record   '+record.toLocaleString('fr-FR')+' pts',x,y+137*u,19*u,cream)
 btn(x+73*u,y+222*u,283*u,67*u,'VOLER',begin,true,'play')
 btn(x-155*u,y+222*u,129*u,55*u,'RETOUR',back)
}
