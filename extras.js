(()=>{
  const modal=document.querySelector("#extra"),body=document.querySelector("#extra-body"),title=document.querySelector("#extra-title");
  let frame=0;
  const stop=()=>{cancelAnimationFrame(frame);frame=0;};
  modal.addEventListener("close",()=>{stop();body.replaceChildren();});
  document.querySelector("#extra-close").onclick=()=>modal.close();
  function page(name,html){stop();title.textContent=name;body.innerHTML=html;if(!modal.open)modal.showModal();}
  const back='<button id="desktop-back">返回桌面</button>';
  function desktop(){
    page("Haoko 的桌面",'<div class="desk-icons"><button id="folder"><b>📁</b>关于我</button><button id="fish"><b>🐟</b>大鱼吃小鱼</button></div>');
    body.querySelector("#folder").onclick=()=>{page("关于我","<p>我是 Haoko，喜欢滑板和打游戏。欢迎来我的房间，墙上挂着我珍惜的礼物和涂鸦。</p>"+back);body.querySelector("button").onclick=desktop;};
    body.querySelector("#fish").onclick=game;
  }
  function game(){
    page("大鱼吃小鱼",'<canvas id="aquarium" tabindex="0" width="660" height="380" aria-label="方向键或拖动控制金鱼"></canvas><p>拖动、点击或用方向键游动。吃掉比自己小的鱼，避开大鱼。</p><strong id="score" role="status"></strong> <button id="again">重新开始</button>'+back);
    body.querySelector("#desktop-back").onclick=desktop;body.querySelector("#again").onclick=game;
    const canvas=body.querySelector("canvas"),g=canvas.getContext("2d"),score=body.querySelector("#score");
    let x=330,y=190,tx=x,ty=y,r=13,count=0,spawn=0,last=0,fish=[],keys=new Set();
    score.textContent="吃到 0 条";canvas.focus();
    function aim(e){const b=canvas.getBoundingClientRect();tx=(e.clientX-b.left)*660/b.width;ty=(e.clientY-b.top)*380/b.height;}
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);aim(e);};canvas.onpointermove=e=>{if(e.buttons)aim(e);};
    canvas.onkeydown=e=>{if(e.key.startsWith("Arrow")){e.preventDefault();keys.add(e.key);}};canvas.onkeyup=e=>keys.delete(e.key);canvas.onblur=()=>keys.clear();
    function paint(x,y,r,dir,color){g.save();g.translate(x,y);g.scale(dir,1);g.fillStyle=color;g.beginPath();g.moveTo(-r*.6,0);g.lineTo(-r*1.55,-r*.65);g.lineTo(-r*1.55,r*.65);g.fill();g.beginPath();g.ellipse(0,0,r,r*.63,0,0,7);g.fill();g.fillStyle="#29393e";g.beginPath();g.arc(r*.46,-r*.15,Math.max(1,r*.12),0,7);g.fill();g.restore();}
    function tick(t){
      const dt=Math.min(.045,(t-(last||t))/1000);last=t;spawn-=dt;
      if(spawn<=0){const dir=Math.random()<.5?1:-1,small=Math.random()<.68;fish.push({x:dir>0?-42:702,y:25+Math.random()*330,r:small?6+Math.random()*Math.max(3,r-7):r+4+Math.random()*12,dir,v:45+Math.random()*66});spawn=.55;}
      if(keys.size){tx=x+((+keys.has("ArrowRight"))-(+keys.has("ArrowLeft")))*180*dt;ty=y+((+keys.has("ArrowDown"))-(+keys.has("ArrowUp")))*180*dt;}
      const dx=tx-x,dy=ty-y,k=Math.min(1,200*dt/(Math.hypot(dx,dy)||1));x=Math.max(r,Math.min(660-r,x+dx*k));y=Math.max(r,Math.min(380-r,y+dy*k));
      g.fillStyle="#c6e9e5";g.fillRect(0,0,660,380);let lost=false;
      fish=fish.filter(f=>{f.x+=f.dir*f.v*dt;paint(f.x,f.y,f.r,f.dir,f.r<r?"#58a7ad":"#696491");
        if(Math.hypot(f.x-x,(f.y-y)*1.4)<.82*(r+f.r)){if(f.r>=r)lost=true;else{count++;r=Math.min(39,13+count*.85);score.textContent="吃到 "+count+" 条";}return false;}return f.x>-65&&f.x<725;});
      paint(x,y,r,dx<0?-1:1,"#ed9554");if(lost){score.textContent="被大鱼抓住了！共吃到 "+count+" 条。";return;}frame=requestAnimationFrame(tick);
    }frame=requestAnimationFrame(tick);
  }
  globalThis.openRoomExtra=kind=>{
    if(kind==="monitor")return desktop();
    if(kind==="speaker")return page("房间音响",'<p>Nujabes feat. Shing02 · Luv(sic.) pt3</p><iframe title="Luv(sic.) pt3 官方播放器" src="https://www.youtube-nocookie.com/embed/Fwv2gnCFDOc" allow="encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe><a href="https://www.youtube.com/watch?v=Fwv2gnCFDOc" target="_blank" rel="noopener">在 YouTube 收听</a>');
    const [i,name]=({grip:[0,"DIY 砂纸"],art2:[1,"方格纸涂鸦"],art3:[2,"LOVE 涂鸦"]})[kind];
    page(name,'<img src="./wall'+i+'.webp" alt="'+name+'">'+(i===0?"<p>最好的礼物</p>":""));
  };
})();
