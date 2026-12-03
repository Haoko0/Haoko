(()=>{
  const music=document.getElementById("room-bgm");
  const keys=["isBgmOn","isCatSfxOn","isSkateSfxOn"];
  const state=Object.fromEntries(keys.map(k=>{
    try{return [k,localStorage.getItem(k)!=="false"];}catch{return [k,true];}
  }));
  let ctx,bgmGainNode,catGainNode,skateGainNode,attempt=0,releaseTimer=0,volumeFrame=0;
  const activeSfxNodes=new Set();
  let duckUntil=0,targetLevel=1,nativeBase=null;
  function graph(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!ctx){
      ctx=new AC();
      catGainNode=ctx.createGain();skateGainNode=ctx.createGain();
      catGainNode.gain.value=+state.isCatSfxOn;skateGainNode.gain.value=+state.isSkateSfxOn;
      catGainNode.connect(ctx.destination);skateGainNode.connect(ctx.destination);
      if(location.protocol!=="file:"){
        const source=ctx.createMediaElementSource(music);bgmGainNode=ctx.createGain();
        source.connect(bgmGainNode).connect(ctx.destination);
      }
    }
    if(ctx.state!=="running")ctx.resume().catch(()=>{});
    return ctx;
  }
  function level(to,seconds){
    if(to===targetLevel)return;
    targetLevel=to;
    if(bgmGainNode){
      const p=bgmGainNode.gain,t=ctx.currentTime;
      if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
      else{const current=p.value;p.cancelScheduledValues(t);p.setValueAtTime(current,t);}
      p.linearRampToValueAtTime(to,t+seconds);
    }else{
      cancelAnimationFrame(volumeFrame);
      nativeBase??=music.volume;
      const start=performance.now(),from=music.volume,destination=nativeBase*to;
      const step=now=>{const u=Math.min(1,(now-start)/(1000*seconds));
        music.volume=from+(destination-from)*u;
        if(u<1)volumeFrame=requestAnimationFrame(step);else if(to===1)nativeBase=null;};
      volumeFrame=requestAnimationFrame(step);
    }
  }
  function release(){
    clearTimeout(releaseTimer);
    if(activeSfxNodes.size)return;
    const remaining=duckUntil-performance.now();
    if(remaining>0){releaseTimer=setTimeout(release,remaining+1);return;}
    level(1,.34);
  }
  function dispose(entry,stop){
    if(!activeSfxNodes.delete(entry))return;
    entry.source.onended=null;
    if(stop){try{entry.source.stop();}catch{}}
    for(const node of [entry.source,...entry.effects])node.disconnect();
  }
  function playSfx(channel,build){
    if(!state[channel])return;
    try{
      if(!graph())return;
      const entry=build(ctx);entry.channel=channel;
      const output=channel==="isCatSfxOn"?catGainNode:skateGainNode;
      for(const old of activeSfxNodes)dispose(old,true);
      entry.effects[entry.effects.length-1].connect(output);
      activeSfxNodes.add(entry);
      entry.source.onended=()=>{dispose(entry,false);release();};
      entry.source.start();entry.source.stop(ctx.currentTime+entry.duration);
      duckUntil=performance.now()+1200;clearTimeout(releaseTimer);
      if(state.isBgmOn&&!music.paused)level(.25,.08);
    }catch{for(const entry of activeSfxNodes)dispose(entry,true);release();}
  }
  function remember(key,on){
    state[key]=on;try{localStorage.setItem(key,String(on));}catch{}
    document.dispatchEvent(new Event("room-audio-change"));
  }
  function startMusic(){
    if(!state.isBgmOn||!music.paused)return;
    const ticket=++attempt;
    try{graph();}catch{/* Native playback remains available. */}
    music.play().catch(err=>{
      if(ticket===attempt&&err.name!=="AbortError"&&err.name!=="NotAllowedError")remember("isBgmOn",false);
    });
  }
  function set(key,on){
    if(!keys.includes(key))return;
    remember(key,on);
    if(key==="isBgmOn"){
      if(on)startMusic();else{++attempt;music.pause();}
      return;
    }
    const bus=key==="isCatSfxOn"?catGainNode:skateGainNode;
    if(bus)bus.gain.value=+on;
    if(!on){
      for(const entry of activeSfxNodes)if(entry.channel===key){dispose(entry,true);duckUntil=0;release();}
    }
  }
  music.addEventListener("playing",()=>{if(!state.isBgmOn){music.pause();return;}
    if(activeSfxNodes.size||performance.now()<duckUntil)level(.25,.08);});
  music.addEventListener("pause",()=>{if(music.paused&&state.isBgmOn)remember("isBgmOn",false);});
  // A browser may require a trusted gesture before starting the default-enabled music.
  function unlock(e){
    if(!e.isTrusted||e.target.closest?.("#sound-panel,#music"))return;
    if(state.isBgmOn&&music.paused)startMusic();
    else if(ctx||state.isCatSfxOn||state.isSkateSfxOn){try{graph();}catch{}}
  }
  document.addEventListener("click",unlock,true);document.addEventListener("keydown",unlock,true);
  window.addEventListener("storage",e=>{
    if(keys.includes(e.key)&&state[e.key]!== (e.newValue!=="false"))set(e.key,e.newValue!=="false");
  });
  globalThis.roomAudio={state,playSfx,set,toggle:key=>set(key,!state[key])};
})();
