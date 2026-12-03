(()=>{
  const button=id=>document.getElementById(id),body=document.body,env=button("decorate"),music=button("music"),clean=button("clean");
  function panel(open){body.classList.toggle("panel-open",open);env.setAttribute("aria-expanded",String(open));}
  const sounds=button("sound-panel");
  function soundPanel(open){sounds.hidden=!open;music.setAttribute("aria-expanded",String(open));}
  function sync(){for(const row of sounds.querySelectorAll("[data-audio-key]"))row.setAttribute("aria-checked",String(roomAudio.state[row.dataset.audioKey]));}
  sync();document.addEventListener("room-audio-change",sync);
  sounds.onclick=e=>{const row=e.target.closest("[data-audio-key]");if(row)roomAudio.toggle(row.dataset.audioKey);};
  env.onclick=()=>{soundPanel(false);panel(!body.classList.contains("panel-open"));};
  clean.onclick=()=>{soundPanel(false);panel(false);clean.setAttribute("aria-pressed",String(body.classList.toggle("pure")));};
  music.onclick=()=>{panel(false);soundPanel(sounds.hidden);};
  document.addEventListener("pointerdown",e=>{
    if(!e.target.closest("#room-controls,#decorate"))panel(false);
    if(!e.target.closest("#sound-panel,#music"))soundPanel(false);
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){
    if(!sounds.hidden){soundPanel(false);music.focus();}
    panel(false);body.classList.remove("pure");clean.setAttribute("aria-pressed","false");
  }});
  const toast=document.createElement("div");toast.id="hud-toast";toast.hidden=true;body.append(toast);
  let timer;new MutationObserver(()=>{toast.textContent=button("reaction").textContent;toast.hidden=body.classList.contains("panel-open");clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2200);}).observe(button("reaction"),{childList:true,subtree:true,characterData:true});
})();
