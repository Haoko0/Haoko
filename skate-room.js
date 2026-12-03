(()=>{
  const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  let audio;
  globalThis.boardSound=type=>{
    if(document.getElementById("music").getAttribute("aria-pressed")!=="true")return;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{
      audio??=new AC();if(audio.state==="suspended")audio.resume().catch(()=>{});
      const wheel=type==="wheel",landing=type==="land",dur=wheel?.22:landing?.11:.065;
      const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*dur),audio.sampleRate),data=buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(wheel?.64+.36*Math.sin(i*.017):1);
      const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),amp=audio.createGain();
      src.buffer=buf;filter.type=wheel?"bandpass":"lowpass";filter.frequency.value=wheel?2300:landing?850:3400;
      amp.gain.setValueAtTime(wheel?.06:.14,audio.currentTime);amp.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+dur);
      src.connect(filter).connect(amp).connect(audio.destination);src.start();src.onended=()=>{src.disconnect();filter.disconnect();amp.disconnect();};
    }catch{/* The experience also runs silently when audio is unavailable. */}
  };
  globalThis.makeBoardFocus=(room,schedule,camera,overview,render)=>{
    const api=globalThis.HaokoBoard,model=room.boardModel,rest=api.rest;
    const subject={yaw:.22,pitch:.25,focus:[rest.x,.74,rest.z,2.16,2.12]};
    const wide={yaw:.50,pitch:.63,focus:[.73,.35,.52,5.72,4.12]};
    const grounded={x:.16,y:.164,z:-.50,tilt:0,roll:0,yaw:.08,spin:0};
    const rim={...grounded,x:.76,z:-.07,yaw:0};
    const $=id=>document.getElementById(id),dialog=$("board-inspect"),canvas=$("board-view");
    let active=false,anim=null,inspectRAF=0,pointer=null,spin=0,velocity=0,yaw=.25,pitch=.40,last=0;
    const mesh={pos:new Float32Array(model.local.length),idx:new Uint32Array(model.idx),
      color:new Uint8Array(model.rgb.length),groups:new Uint8Array(model.local.length/3),sky:[242,237,227],printUV:model.printUV,prints:room.prints};
    model.artReady?.then(()=>{if(dialog.open)requestInspect();}).catch(console.error);
    const ctx=canvas.getContext("2d");
    function inspection(t){
      inspectRAF=0;if(!dialog.open)return;
      const dt=Math.min(.04,(t-(last||t))/1000);last=t;spin+=velocity*dt;velocity*=Math.exp(-4*dt);
      api.pose(model,{x:0,y:0,z:0,tilt:0,roll:0,yaw:0,spin},mesh.pos);
      const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2,(pointer||Math.abs(velocity)>.2?760:1280)/Math.max(1,rect.width));
      const w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      for(let i=0;i<model.norm.length;i+=3){
        const light=.78+.24*Math.max(0,model.norm[i]*Math.sin(yaw-.42)*Math.cos(pitch)+model.norm[i+1]*Math.sin(pitch+.4)+model.norm[i+2]*Math.cos(yaw-.42)*Math.cos(pitch));
        for(let c=0;c<3;c++)mesh.color[i+c]=Math.min(255,model.rgb[i+c]*light);
      }
      const across=1.46*Math.abs(Math.cos(yaw))+.51*Math.abs(Math.sin(yaw));
      const upright=(1.46*Math.abs(Math.sin(yaw))+.51*Math.abs(Math.cos(yaw)))*Math.abs(Math.sin(pitch))+.39*Math.abs(Math.cos(pitch));
      const focus=[0,-.035,0,across+.16,upright+.16];
      mesh.printBrightness=1;
      const img=ctx.createImageData(w,h);img.data.set(render(mesh,w,h,{yaw,pitch,zoom:1,focus}));ctx.putImageData(img,0,0);
      if(Math.abs(velocity)>.18)requestInspect();
    }
    function requestInspect(){if(!inspectRAF&&dialog.open)inspectRAF=requestAnimationFrame(inspection);}
    canvas.onpointerdown=e=>{if(pointer)return;canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};};
    canvas.onpointermove=e=>{
      if(pointer?.id!==e.pointerId)return;
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,speed=Math.hypot(dx,dy)/Math.max(4,e.timeStamp-pointer.t);
      yaw-=dx*.013;pitch=(pitch+dy*.013)%TAU;
      if(speed>.55){if(Math.abs(velocity)<4)boardSound("wheel");velocity=Math.min(58,speed*21)*(dx<0?-1:1);}
      Object.assign(pointer,{x:e.clientX,y:e.clientY,t:e.timeStamp});requestInspect();
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer?.id){pointer=null;requestInspect();}};
    canvas.onkeydown=e=>{const delta={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[e.key];if(delta){e.preventDefault();yaw+=delta[0];pitch+=delta[1];requestInspect();}};
    $("board-flipview").onclick=()=>{yaw+=Math.PI;pitch=-pitch;requestInspect();};
    $("board-return").onclick=()=>dialog.close();
    dialog.addEventListener("close",()=>{cancelAnimationFrame(inspectRAF);inspectRAF=0;pointer=null;velocity=0;last=0;});
    if(typeof ResizeObserver==="function")new ResizeObserver(requestInspect).observe(canvas);
    function put(p){api.pose(model,p,room.pos,room.boardOffset);room.boardPose=p;room.boardVersion=(room.boardVersion||0)+1;}
    function blend(a,b,t){return Object.fromEntries(Object.keys(rest).map(k=>[k,mix(a[k],b[k],ease(t))]));}
    function cancel(){anim=null;put(rest);}
    function open(){if(active)return;active=true;document.body.classList.add("board-focus");document.body.classList.remove("panel-open","pure");$("decorate").setAttribute("aria-expanded","false");$("clean").setAttribute("aria-pressed","false");camera(subject);$("board-exit").focus({preventScroll:true});}
    function close(){active=false;cancel();document.body.classList.remove("board-focus");overview();schedule();$("scene").focus({preventScroll:true});}
    $("board-exit").onclick=close;
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active&&!document.querySelector("dialog[open]"))close();});
    $("board-actions").onclick=e=>{
      const action=e.target.closest("[data-board]")?.dataset.board;if(!action)return;
      cancel();camera(action==="ride"?wide:subject);
      if(action==="inspect"){yaw=-Math.PI/2;pitch=1.20;spin=velocity=0;dialog.showModal();canvas.focus();requestInspect();}
      else if(action==="run")globalThis.openRoomExtra("skateboard");
      else {anim={kind:action,start:performance.now(),popped:false,landed:false};schedule();}
    };
    function frame(now){
      if(!anim)return false;const t=(now-anim.start)/1000;
      if(anim.kind==="flip"){
        let p;
        if(t<.48)p=blend(rest,grounded,t/.48);
        else if(t<1.38){const u=(t-.48)/.90;if(!anim.popped){anim.popped=true;boardSound("pop");}
          p={...grounded,y:grounded.y+3.6*u*(1-u),roll:TAU*ease(u),tilt:.20*Math.sin(TAU*u),spin:14*u};}
        else if(t<1.72){if(!anim.landed){anim.landed=true;boardSound("land");navigator.vibrate?.(12);}
          p={...grounded,y:grounded.y-.024*Math.abs(Math.sin((t-1.38)*22))*Math.exp(-12*(t-1.38))};}
        else if(t<2.32)p=blend(grounded,rest,(t-1.72)/.6);
        else{cancel();return false;}put(p);
      }else{
        let p;
        if(t<.6)p=blend(rest,grounded,t/.6);
        else if(t<1.4)p=blend(grounded,rim,(t-.6)/.8);
        else if(t<7.4){const u=(t-1.4)/6,a=TAU*u-Math.PI/2;
          p={...rim,x:.76+1.58*Math.cos(a),z:.95+1.02*Math.sin(a),yaw:-Math.atan2(1.02*Math.cos(a),-1.58*Math.sin(a)),roll:.09*Math.sin(Math.PI*u),spin:TAU*16*u};
        }else if(t<8.2)p=blend(rim,grounded,(t-7.4)/.8);
        else if(t<8.8)p=blend(grounded,rest,(t-8.2)/.6);
        else{cancel();camera(subject);return false;}put(p);
      }
      return true;
    }
    return {open,frame};
  };
})();
