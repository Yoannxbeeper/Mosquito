let breeze,air,ac,hum,volume,pan,filter,fxBuffer,master,sound=true;
function sample(raw){
 let u=atob(raw),a=ac.createBuffer(1,u.length/2,16000),v=a.getChannelData(0);
 for(let i=0;i<v.length;i++)v[i]=((u.charCodeAt(2*i)|(u.charCodeAt(2*i+1)<<8))<<16)/2147483648;
 return a
}
function syncAudio(){
 if(master)master.gain.value=sound&&mode!=='pause'&&!document.hidden?1:0
}
function stereo(){
 if(ac.createStereoPanner)return ac.createStereoPanner();
 return ac.createGain()
}
function activate(){
 if(!sound)return;
 try{
 if(!ac){
 ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);syncAudio();
 hum=ac.createBufferSource();hum.buffer=sample('{{wings.pcm}}');hum.loop=true;
 filter=ac.createBiquadFilter();filter.frequency.value=2500;pan=stereo();volume=ac.createGain();volume.gain.value=0;
 hum.connect(filter).connect(pan).connect(volume).connect(master);hum.start();
 fxBuffer=sample('{{effects.pcm}}');
 air=ac.createBufferSource();air.buffer=fxBuffer;air.loop=true;air.loopStart=1.58;air.loopEnd=2.08;
 let low=ac.createBiquadFilter();low.frequency.value=1260;
 breeze=ac.createGain();breeze.gain.value=0;air.playbackRate.value=.4;
 air.connect(low).connect(breeze).connect(master);air.start(0,1.59)
 }
 if(ac.state!=='running')ac.resume().catch(()=>{})
 }catch{
  // Une initialisation incomplète ne doit ni bloquer la partie ni laisser de boucle sonore.
  ac?.close?.().catch(()=>{});
  ac=master=volume=fxBuffer=breeze=null
 }
}
function foley(id,x=0,gain=.5){
 if(!fxBuffer||!sound)return;
 const a=ac.createBufferSource(),v=ac.createGain(),b=stereo();
 a.buffer=fxBuffer;if(b.pan)b.pan.value=clamp(x*.42,-.95,.95);
 v.gain.value=gain;a.connect(v).connect(b).connect(master);
 a.start(0,id*1.5,1.5)
}
function mixSound(){
 if(!volume)return;
 const now=ac.currentTime,nearEar=Math.exp(-2.9*hypot(abs(px)-1.24,py-fy)),speed=min(1,hypot(vx,vy)*.16);
 const active=mode==='play'&&sound;
 if(breeze)breeze.gain.setTargetAtTime(active?wind*.48:0,now,.09);
 volume.gain.setTargetAtTime(active?(.067+.278*nearEar+.042*speed+.048*charge)*clamp(1.48-.26*pz,.18,1):0,now,.045)
 filter.frequency.setTargetAtTime(1120+3420*nearEar+660*speed,now,.05);
 pan.pan?.setTargetAtTime(clamp(px*.62+.078*sin(t*5),-.95,.95),now,.043);
 hum.playbackRate.setTargetAtTime(.985+speed*.066+.02*sin(t*6.3)-.045*charge-.023*vy,now,.055)
}
function tone(f,e,d=.14,v=.08,type='sine'){
 if(!ac||!sound||!master)return;let a=ac.createOscillator(),b=ac.createGain(),now=ac.currentTime;
 a.type=type;a.frequency.setValueAtTime(f,now);a.frequency.exponentialRampToValueAtTime(e,now+d);b.gain.setValueAtTime(v*.48,now);b.gain.exponentialRampToValueAtTime(.0001,now+d);a.connect(b).connect(master);a.start();a.stop(now+d)
}
