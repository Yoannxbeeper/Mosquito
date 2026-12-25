// Appelé dans le même contexte JS que le jeu (Node ou navigateur isolé).
function regressions(){
 const failures=[];
 let count=0;
 function check(value,name){count++;if(!value)failures.push(name)}
 function step(n){for(let i=0;i<n&&mode==='play';i++){t+=.01;update(.01)}}
 function reset(player=0,variant=0){back();human=player;style=variant;t=0;begin()}
 reset();
 // Quitter la cible pour ne pas la repiquer dès sa réapparition.
 for(let k=0;k<6;k++){
  reset();[px,py]=[tx,ty]=point(k);step(148);
  check(bites===1&&score===zones[k][3]&&!visible(k),'cible '+k);
  px=tx=2.4;py=ty=1.65;step(500);check(visible(k),'réapparition '+k)
 }
 reset();px=tx=0;py=ty=0;danger();strike.wait=.06;step(10);
 check(life===3,'impact centré');
 reset();pz=4.8;keys.KeyS=true;danger();strike.wait=.06;step(10);
 check(life===4,'recul face à une claque');
 reset(6);pz=4.8;keys.KeyS=true;danger();strike.wait=.06;step(10);
 check(life===3,'recul insuffisant contre la raquette');
 reset();px=tx=-2.62;py=ty=0;tx=-2.65;ty=.48;danger();dash();
 check(tx>=-2.63&&ty<=2.01,'destination de l’éclair dans le terrain');
 reset();px=tx=0;py=ty=2.01;tx=0;ty=2.08;danger();strike.wait=.5;dash();
 check(ty<py,'éclair vertical dirigé vers la zone jouable');
 reset(2);danger();check(strike.follow,'premier crochet du boxeur');step(200);
 check(strike&&strike.kind===0&&!strike.follow,'deuxième crochet du boxeur');
 reset(5);enterLevel(1);danger();strike.wait=.01;step(1);
 check(!!cloud&&life===3,'gaz initial');px=tx=-2;step(290);
 check(!cloud&&life===3,'sortie du gaz');
 reset(6);enterLevel(4);events=2;danger();strike.wait=.01;px=tx=-2;step(2);
 check(strike.sweep&&life===3,'balayage sur toute la largeur');
 reset(6);enterLevel(4);events=2;eventId=2;eventTime=4;py=ty=1.23;danger();strike.wait=.01;step(2);
 check(life===4,'invasion sans balayage sur le joueur');
 reset();danger();strike.wait=.2;strike.inside=false;strike.exit=.05;step(22);
 check(life===3&&!perfect,'retour dans le danger');
 for(const [wait,gain] of [[.1,500],[.101,250],[.2,250],[.201,200]]){
  reset();px=tx=py=ty=0;danger();strike.wait=wait;dash();step(25);
  check(life===4&&score===gain,'limite esquive '+wait)
 }
 reset();advanceFrame(.2);check(abs(elapsed-.2)<1e-6,'image de 200 ms');
 reset();enterLevel(2);levelTime=3;step(1);check(windSoon>0&&!wind,'avertissement de rafale');
 px=tx=0;py=ty=-1.35;step(145);const pushed=abs(px);
 reset();enterLevel(2);levelTime=3.01;px=tx=0;py=ty=-1.35;brace();step(145);
 check(pushed>.45&&abs(px)<.09,'frein et vent');
 reset();enterLevel(2);levelTime=4;step(1);enterLevel(3);
 check(!wind&&!windSoon&&!strike&&!cloud&&!charge,'nettoyage en début de palier');
 reset();enterLevel(4);levelTime=41.99;hits=8;step(1);
 check(mode==='lost'&&life===4,'quota final manqué malgré les vies');
 reset();levelTime=29.998;hits=5;step(1);
 check(Math.abs(levelTime-.008)<1e-6,'temps conservé au palier suivant');
 reset(0,1);enterLevel(1);bag=[1];levelTime=4;weather(0);
 check(eventId===1&&eventTime===6,'événement Blitz');step(610);check(eventId===-1,'fin de l’événement');
 reset();levelTime=29.98;nextEvent=0;weather(.01);
 check(eventId===-1,'aucun événement de durée négative');
 reset();let ids=[];
 for(let j=0;j<5;j++){
  enterLevel(j);levelTime=16;weather(.01);ids.push(eventId);
  if(eventId===3)check(timer>eventTime,'appel sans attaque');
  if(eventId===4){danger();check(strike.duration<levels[phase].warn+.22,'rage')}
 }
 check(new Set(ids).size===5&&ids.every(i=>i>=0&&i<5),'sac des cinq événements');
 reset(6,2);levelTime=24.99;step(1);check(human===0&&wave===1,'rotation Endless');
 finish(false);begin();check(human===6,'rejouer Endless avec le dormeur sélectionné');
 reset();pause();window.onkeydown({code:'ArrowRight'});pause();step(1);
 check(tx===0,'pas de touche accumulée en pause');
 reset();window.onkeydown({key:'z',code:'KeyW'});step(10);
 check(pz<2.4&&ty===1.49,'plongée Z sur AZERTY');
 reset();window.onkeydown({key:'q',code:'KeyA'});step(5);
 check(tx<0,'gauche Q sur AZERTY');
 reset();dragId=7;ui.onpointercancel?.({pointerId:7});check(dragId===null,'annulation tactile');
 reset();dragId=9;ui.onpointerup?.({pointerId:9});check(dragId===null,'fin tactile');
 reset();pause();const before=elapsed;step(10);check(elapsed===before,'pause de la simulation');
 if(typeof localStorage!=='undefined'){
  reset();localStorage.setItem('mosquitoNightRecord','999999');localStorage.setItem(keyForRecord(),'888888');localStorage.setItem('nightCrowns','63');score=100;finish(false);
  check(best===999999&&record===888888&&medals===63,'records de plusieurs onglets');
  localStorage.setItem(keyForRecord(),'Infinity');readRecord();check(Number.isFinite(record),'record invalide ignoré');

 }
 back();
 return {count,failures}
}
