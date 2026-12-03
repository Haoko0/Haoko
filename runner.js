(()=>{
  const $=id=>document.getElementById(id),dlg=$("runner"),canvas=$("runner-canvas"),g=canvas.getContext("2d");
  const input=$("runner-jump"),status=$("runner-state"),points=$("runner-score"),record=$("runner-record");
  let W=760,H=380,ground=298,px=143;
  let request=0,phase="idle",last=0,distance=0,bonus=0,alt=0,vy=0,jumps=0,spin=0,grinding=null;
  let obstacles=[],tokens=[],next=0,best=0,eggTimer=0,session=0;
  try{best=Number(localStorage.getItem("haoko.runner.best"))||0;}catch{}
  const score=()=>Math.floor(distance/16+bonus);
  function cancel(){if(request)cancelAnimationFrame(request);request=0;}
  function queue(){if(!request&&phase==="run"&&dlg.open&&!document.hidden)request=requestAnimationFrame(tick);}
  function reset(){
    cancel();last=distance=bonus=alt=vy=jumps=spin=0;grinding=null;next=.42;obstacles=[];tokens=[];
    phase="ready";input.textContent="开始滑行";status.textContent="轻点起跳，空中再点翻板。落上铁杆即可滑杆。";
    draw();scoreboard();
  }
  function scoreboard(){points.textContent="得分 "+score();record.textContent="最高 "+best;}
  function action(){
    if(!dlg.open)return;
    if(phase!=="run"){reset();phase="run";input.textContent="起跳 / 翻板";status.textContent="";queue();return;}
    if(jumps>=2)return;
    grinding=null;jumps++;vy=jumps===1?445:365;globalThis.boardSound(jumps===1?"pop":"flip");
    if(jumps===2){spin=.44;bonus+=8;status.textContent="空中翻板 +8";}
  }
  function finish(){
    phase="over";cancel();best=Math.max(best,score());try{localStorage.setItem("haoko.runner.best",String(best));}catch{}
    status.textContent="落板失误 · 本次 "+score()+" 分";input.textContent="再来一局";globalThis.boardSound("land");scoreboard();
  }
  function spawn(speed){
    const rail=Math.random()<.38,o={x:W+55,w:rail?85+Math.random()*65:22+Math.random()*13,h:rail?35:25+Math.random()*17,rail};
    obstacles.push(o);if(Math.random()<.73)tokens.push({x:o.x+o.w*.5,h:65+Math.random()*58});
    next=(o.w+speed*(1.22+Math.random()*.72))/speed;
  }
  function advance(dt){
    const speed=Math.min(425,218+distance*.009),prev=alt;distance+=speed*dt;next-=dt;if(next<=0)spawn(speed);
    for(const o of obstacles)o.x-=speed*dt;for(const t of tokens)t.x-=speed*dt;
    if(grinding&&(px>grinding.x+grinding.w||px<grinding.x)){grinding=null;jumps=1;vy=0;}
    if(grinding){alt=grinding.h;bonus+=dt*22;}
    else{vy-=1150*dt;alt=Math.max(0,alt+vy*dt);if(!alt){if(prev>0)globalThis.boardSound("land");vy=0;jumps=0;}}
    spin=Math.max(0,spin-dt);
    for(const o of obstacles){
      if(o.rail){
        if(!grinding&&px>=o.x&&px<=o.x+o.w&&vy<=0&&prev>=o.h-.5&&alt<=o.h){
          grinding=o;alt=o.h;vy=0;jumps=0;spin=0;status.textContent="Grind · 滑杆加分";globalThis.boardSound("wheel");
        }
      }else if(o.x<px+13&&o.x+o.w>px-13&&alt<o.h-3){finish();return;}
    }
    for(const t of tokens)if(!t.used&&Math.hypot(t.x-px,t.h-alt-23)<27){t.used=true;bonus+=30;status.textContent="黑胶唱片 +30";}
    obstacles=obstacles.filter(o=>o.x+o.w>-35);tokens=tokens.filter(t=>!t.used&&t.x>-24);
  }
  function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  function line(coords,color,width){g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.lineCap="round";g.stroke();}
  function draw(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
    W=Math.max(490,380*w/h);H=W*h/w;ground=H*.76;px=Math.min(143,W*.21);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    g.setTransform(w/W,0,0,h/H,0,0);
    const sky=g.createLinearGradient(0,0,0,ground);sky.addColorStop(0,"#383d67");sky.addColorStop(.65,"#ac839d");sky.addColorStop(1,"#f0c4ab");g.fillStyle=sky;g.fillRect(0,0,W,H);
    circle(W*.74,ground*.28,25,"#ffdfad");
    for(let i=0;i<32;i++)circle((i*113+30)%W,16+(i*43)%(ground*.53),i%5===0?1.3:.7,"#f3dfcc");
    for(let layer=0;layer<2;layer++){
      const cell=layer?58:86,shift=distance*(layer?.22:.10),first=Math.floor(shift/cell);
      for(let i=-1;i<W/cell+2;i++){
        const index=first+i,x=i*cell-shift%cell,top=ground-89-layer*4+34*Math.sin(index*2.73+layer);
        g.fillStyle=layer?"#595777":"#82758a";g.fillRect(x,top,cell-4,ground-top);
        if(layer)for(let j=0;j<3;j++)if((index+j)%3!==0){g.fillStyle="#d6b38f";g.fillRect(x+10+j*12,top+13,4,7);}
      }
    }
    g.fillStyle="#e5b89e";g.fillRect(0,ground,W,9);g.fillStyle="#71617a";g.fillRect(0,ground+9,W,H-ground-9);
    for(let x=-(distance%96);x<W;x+=96)line([[x,ground+12],[x-18,H]],"#655b72",1.2);
    for(const o of obstacles){
      if(o.rail){for(const x of [o.x+8,o.x+o.w-8])line([[x,ground],[x,ground-o.h]],"#514c66",5);
        line([[o.x,ground-o.h],[o.x+o.w,ground-o.h]],"#cbd6cd",6);}
      else{g.fillStyle="#e68e77";g.beginPath();g.moveTo(o.x,ground);g.lineTo(o.x+o.w/2,ground-o.h);g.lineTo(o.x+o.w,ground);g.fill();g.fillStyle="#fbe0b9";g.fillRect(o.x+o.w*.32,ground-o.h*.48,o.w*.36,5);}
    }
    for(const t of tokens){circle(t.x,ground-t.h,13,"#383442");circle(t.x,ground-t.h,6,"#e4a794");circle(t.x,ground-t.h,1.6,"#534b62");}
    g.save();g.translate(px,ground-alt);g.save();const angle=spin?Math.PI*2*(1-spin/.44):0;
    g.translate(0,-8);g.scale(1,Math.cos(angle));line([[-26,-4],[-21,0],[21,0],[26,-4]],Math.cos(angle)<0?"#e69378":"#72b7aa",5);
    for(const x of [-16,16])circle(x,4,4,"#403945");g.restore();
    line([[-16,-13],[-9,-28],[1,-36],[13,-27],[17,-13]],"#34384f",7);
    line([[1,-38],[-3,-54]],"#e69b82",13);line([[-2,-52],[8,-45],[19,-52]],"#d1aa91",4);
    circle(-1,-65,9,"#d4ac8e");line([[-9,-69],[6,-72],[13,-71]],"#527f7f",5);g.restore();
    scoreboard();
  }
  function tick(t){request=0;if(phase!=="run"||!dlg.open||document.hidden)return;
    const dt=Math.min(.045,(t-(last||t))/1000);last=t;
    for(let i=0;i<3&&phase==="run";i++)advance(dt/3);draw();queue();
  }
  canvas.onpointerdown=e=>{e.preventDefault();action();};input.onclick=action;
  dlg.addEventListener("keydown",e=>{if((e.code==="Space"||e.code==="ArrowUp")&&e.target!==$("runner-close")){e.preventDefault();if(!e.repeat)action();}});
  $("runner-close").onclick=()=>dlg.close();
  dlg.addEventListener("close",()=>{session++;cancel();clearTimeout(eggTimer);
    if(score()>best){best=score();try{localStorage.setItem("haoko.runner.best",String(best));}catch{}}
    phase="idle";globalThis.skateRunning=false;document.dispatchEvent(new Event("runner-resumed-room"));});
  document.addEventListener("visibilitychange",()=>{last=0;if(document.hidden)cancel();else queue();});
  if(typeof ResizeObserver==="function")new ResizeObserver(()=>{if(dlg.open&&phase!=="run")draw();}).observe(canvas);
  globalThis.openSkateRunner=reveal=>{
    if(dlg.open)return;globalThis.skateRunning=true;dlg.showModal();reset();input.focus();const id=++session,egg=$("runner-egg");egg.hidden=true;
    reveal(()=>{if(session!==id||!dlg.open)return;egg.hidden=false;eggTimer=setTimeout(()=>egg.hidden=true,2300);});
  };
})();
