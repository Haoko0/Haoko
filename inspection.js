(() => {
  "use strict";
  globalThis.createCeramicInspector=(render,ceramic,onHeld)=>{
    const dialog=document.getElementById("ceramic-inspector");
    const canvas=document.getElementById("ceramic-view");
    let ctx,studio;
    const home={yaw:0,pitch:.14,zoom:.91};
    let mesh,view={...home},drag=null,frame=0;
    function requestDraw(){
      if(!dialog.open||frame) return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        if(!dialog.open)return;
        const rect=canvas.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        const ratio=Math.min(devicePixelRatio||1,2,(drag?630:1040)/Math.max(rect.width,rect.height));
        const w=Math.max(1,Math.round(ratio*rect.width)),h=Math.max(1,Math.round(ratio*rect.height));
        if(studio){studio.draw(w,h,view);return;}
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
        ceramic.light(mesh,view.yaw,view.pitch);
        const image=ctx.createImageData(w,h);
        image.data.set(render(mesh,w,h,view));ctx.putImageData(image,0,0);
      });
    }
    function orbit(dx,dy) {
      view.yaw=(view.yaw+dx)%(2*Math.PI);
      view.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,view.pitch+dy));
      requestDraw();
    }
    function open(){
      if(dialog.open)return;
      mesh??=ceramic.create(true);
      if(!ctx&&!studio){
        studio=globalThis.createGlazedViewer?.(canvas,mesh);
        if(!studio)ctx=canvas.getContext("2d",{alpha:false});
      }
      view={...home};drag=null;dialog.showModal();onHeld(true);
      canvas.focus({preventScroll:true});requestDraw();
    }
    document.getElementById("pick-up-doll").addEventListener("click",open);
    dialog.addEventListener("close",()=>{drag=null;onHeld(false);});
    dialog.addEventListener("click",e=>{
      const action=e.target.closest("button")?.dataset.inspect;
      if(action==="return")dialog.close();
      if(action==="left")orbit(-Math.PI/6,0);
      if(action==="right")orbit(Math.PI/6,0);
      if(action==="base"){view.pitch=-Math.PI/2;requestDraw();}
      if(action==="front"){view={...home};requestDraw();}
    });
    canvas.addEventListener("pointerdown",e=>{
      if(drag||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    canvas.addEventListener("pointermove",e=>{
      if(!drag||e.pointerId!==drag.id)return;
      orbit((drag.x-e.clientX)*.013,(e.clientY-drag.y)*.011);
      drag.x=e.clientX;drag.y=e.clientY;
    });
    function release(e){if(drag?.id===e.pointerId){drag=null;requestDraw();}}
    for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,release);
    canvas.addEventListener("keydown",e=>{
      const delta={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key];
      if(delta){e.preventDefault();orbit(...delta);}
    });
    if(typeof ResizeObserver==="function")new ResizeObserver(requestDraw).observe(canvas);
    else window.addEventListener("resize",requestDraw);
    return open;
  };
})();
