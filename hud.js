(()=>{
  const button=id=>document.getElementById(id),body=document.body,env=button("decorate"),music=button("music"),clean=button("clean");
  function panel(open){body.classList.toggle("panel-open",open);env.setAttribute("aria-expanded",String(open));}
  env.onclick=()=>{const audio=button("room-audio");if(audio)audio.hidden=true;panel(!body.classList.contains("panel-open"));};
  clean.onclick=()=>{panel(false);clean.setAttribute("aria-pressed",String(body.classList.toggle("pure")));};
  music.onclick=async()=>{
    panel(false);let audio=document.querySelector("#room-audio audio");
    if(!audio){globalThis.openRoomExtra("speaker");audio=document.querySelector("#room-audio audio");}
    if(audio.paused){try{await audio.play();button("room-audio").hidden=true;}catch{button("room-audio").hidden=false;}}
    else audio.pause();
  };
  const sync=()=>music.setAttribute("aria-pressed",String(!!document.querySelector("#room-audio audio")&&!document.querySelector("#room-audio audio").paused));
  for(const event of ["play","pause","ended"])document.addEventListener(event,sync,true);
  document.addEventListener("pointerdown",e=>{if(!e.target.closest("#room-controls,#decorate"))panel(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){panel(false);body.classList.remove("pure");clean.setAttribute("aria-pressed","false");}});
  const toast=document.createElement("div");toast.id="hud-toast";toast.hidden=true;body.append(toast);
  let timer;new MutationObserver(()=>{toast.textContent=button("reaction").textContent;toast.hidden=body.classList.contains("panel-open");clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2200);}).observe(button("reaction"),{childList:true,subtree:true,characterData:true});
})();
