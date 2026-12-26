// Short, filtered turbulence bursts, synthesized locally without samples.
function wind(){
 let audio,noise,mute=false;
 function rush(low,high,length,volume=.19){
   if(mute||!window.AudioContext)return;
   try{
     if(!audio){
       audio=new AudioContext();
       noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
       const data=noise.getChannelData(0);
       for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     }
     if(audio.state==='suspended')audio.resume().catch(()=>{});
     const start=audio.currentTime,filter=audio.createBiquadFilter(),gain=audio.createGain(),source=audio.createBufferSource();
     source.buffer=noise;filter.type='bandpass';filter.Q.value=.75;
     filter.frequency.setValueAtTime(low,start);filter.frequency.exponentialRampToValueAtTime(high,start+length);
     gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+length*.16);
     gain.gain.exponentialRampToValueAtTime(.0001,start+length);
     source.connect(filter).connect(gain).connect(audio.destination);source.start();source.stop(start+length);
   }catch{}
 }
 return {rush,toggle(){mute=!mute;if(!mute)rush(400,1800,.35);return mute}};
}
