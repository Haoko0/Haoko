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
    body.querySelector("#folder").onclick=folder;
    body.querySelector("#fish").onclick=game;
  }
  function folder(){
    page("关于我","<p>我是 Haoko，喜欢滑板和打游戏。欢迎来我的房间，墙上挂着我珍惜的礼物和涂鸦。</p><button id='clinic'>📄 无牌义体诊所 · 对话稿</button>"+back);
    body.querySelector("#desktop-back").onclick=desktop;
    body.querySelector("#clinic").onclick=()=>{
      page("无牌义体诊所",globalThis.clinicScript+'<button id="folder-back">返回文件夹</button>');
      body.querySelector("#folder-back").onclick=folder;modal.scrollTop=0;
    };
  }
  let eggSeen=false;
  async function revealEgg(show){
    const key="haoko.skate.encounter.1";
    function attempt(){
      try{if(eggSeen||localStorage.getItem(key)||Math.random()>=.2)return;localStorage.setItem(key,"1");}
      catch{return;}
      eggSeen=true;show();
    }
    if(navigator.locks)await navigator.locks.request(key,attempt);else attempt();
  }
  function skate(){
    page("滑板 · 海岸街道",'<div style="position:relative"><canvas id="run" width="720" height="340" tabindex="0" aria-label="滑板跑酷，按空格或点画面跳跃" style="width:100%;display:block;border-radius:12px;touch-action:manipulation"></canvas><output id="egg" hidden style="position:absolute;top:14%;left:50%;transform:translateX(-50%);padding:.6rem 1.3rem;background:#fff8ea;border-radius:2rem;font-size:1.4rem">可以啊</output></div><p>点画面或按空格起跳，越过街边路障。</p><button id="roll">开始滑行</button> <strong id="meters" role="status"></strong>');
    const canvas=body.querySelector("#run"),g=canvas.getContext("2d"),roll=body.querySelector("#roll"),meters=body.querySelector("#meters"),egg=body.querySelector("#egg");
    revealEgg(()=>{egg.hidden=false;setTimeout(()=>egg.hidden=true,2300);});
    let state="ready",dist=0,alt=0,vy=0,last=0,obs=[],spawn=0;
    function paint(){
      g.fillStyle="#c6e4e0";g.fillRect(0,0,720,340);g.fillStyle="#ffe5ac";g.beginPath();g.arc(575,64,33,0,7);g.fill();
      for(let i=0;i<16;i++){const x=i*70-(dist*.18%70),h=42+27*Math.cos(i*2);g.fillStyle="#acc9c6";g.fillRect(x,208-h,52,h);}
      g.fillStyle="#98bab0";g.fillRect(0,207,720,30);g.fillStyle="#dfc7ac";g.fillRect(0,237,720,103);
      g.fillStyle="#997c68";g.fillRect(0,257,720,3);
      for(const o of obs){g.fillStyle="#d7835e";g.beginPath();g.moveTo(o.x,257);g.lineTo(o.x+o.w*.5,257-o.h);g.lineTo(o.x+o.w,257);g.fill();g.fillStyle="#fde5bd";g.fillRect(o.x+o.w*.32,257-o.h*.48,o.w*.36,5);}
      g.save();g.translate(135,257-alt);g.rotate(-.08*Math.min(1,alt/20));g.lineCap="round";
      function line(points,color,width){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke();}
      function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();}
      dot(-16,-4,4,"#403e42");dot(17,-4,4,"#403e42");line([[-27,-12],[-22,-9],[22,-9],[28,-13]],"#39726b",5);
      line([[-16,-13],[-7,-29],[2,-38],[12,-28],[17,-13]],"#394953",6);line([[2,-39],[-2,-56]],"#cf805f",13);line([[-2,-53],[9,-47],[20,-51]],"#ab725a",4);dot(0,-68,9,"#c28b69");line([[-8,-72],[8,-74],[14,-73]],"#426a62",5);g.restore();
      g.fillStyle="#324d4a";g.font="bold 20px system-ui";g.fillText(Math.floor(dist/16)+" m",18,31);
    }
    function tick(t){
      const dt=Math.min(.035,(t-(last||t))/1000);last=t;const speed=Math.min(460,240+dist*.007);dist+=speed*dt;spawn-=dt;
      if(spawn<=0){obs.push({x:735,w:22+Math.random()*12,h:28+Math.random()*17});spawn=1.25+Math.random()*.75;}
      vy-=1250*dt;alt=Math.max(0,alt+vy*dt);if(!alt)vy=0;
      for(const o of obs)o.x-=speed*dt;obs=obs.filter(o=>o.x>-45);
      paint();if(obs.some(o=>o.x<149&&o.x+o.w>122&&alt<o.h-4)){state="over";roll.textContent="再滑一次";meters.textContent="本次滑行 "+Math.floor(dist/16)+" 米";return;}
      frame=requestAnimationFrame(tick);
    }
    function act(){if(state!=="run"){state="run";dist=alt=vy=last=0;obs=[];spawn=.3;meters.textContent="";roll.textContent="起跳";frame=requestAnimationFrame(tick);}else if(!alt)vy=465;}
    roll.onclick=act;canvas.onpointerdown=act;canvas.onkeydown=e=>{if([" ","ArrowUp","Enter"].includes(e.key)){e.preventDefault();if(!e.repeat)act();}};paint();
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
    if(kind==="skateboard")return skate();
    if(kind==="bookcase"){
      page("我的科幻启蒙",`<article class="verne">
        <figure class="verne-cover"><div aria-hidden="true"><span>JULES VERNE</span><b>海底<br>两万里</b><i>鹦鹉螺号</i></div>
        <img alt="《海底两万里》法文古典装帧封面" src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Vingt_mille_lieues_sous_les_mers.jpg"></figure>
        <section><h2>海底两万里</h2><p>儒勒·凡尔纳 著</p><p>这是我最喜欢的一本书，也是我的科幻启蒙。</p>
        <p>海上接连出现一个会发光的庞然大物。博物学家阿龙纳斯教授随船追踪，意外落水后，才发现脚下的“怪物”有一层金属外壳。</p><p>舱门打开，他和伙伴登上了尼摩船长的“鹦鹉螺号”。他们穿上潜水服，在海底森林间散步，也被困在南极的冰层之下。漫长航程中，最难看透的始终是那位熟悉每一道洋流、却不愿再踏上陆地的船长。</p>
        <small><a href="https://commons.wikimedia.org/wiki/File:Vingt_mille_lieues_sous_les_mers.jpg">封面装帧 · Jean Engel</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></section></article>`);
      const cover=body.querySelector(".verne-cover img");cover.onerror=()=>{cover.hidden=true;};
      return;
    }
    if(kind==="album"){
      const pages=[["NiKo","niko.webp"],["方格纸涂鸦","sticker1.webp"],["LOVE 涂鸦","sticker2.webp"]];
      const caption=["真拿你没办法，坐好了，那是2026科隆Major朗盛竞技场的决赛赛场，一场熬走十余年遗憾、击碎全网嘲讽的封神全胜碾压。整座电竞殿堂人声鼎沸，只剩下键鼠敲击的脆响、道具爆破的轰鸣与千万观众悬在嗓子眼的心跳。外界所有人心里都压着一个刻板定论：只要站上Major决赛舞台，NiKo一定会软脚，多年数次临门一脚轰然坠落，波士顿、斯德哥尔摩一场场痛失冠军的画面，早被观众刻成了甩不掉的魔咒标签。Falcons坐拥银河战舰豪华阵容，却长久困在NiKo的决赛心魔里，无数次常规赛大杀四方，决赛关键时刻骤然隐身，空有步枪天花板的名头，Major冠军奖杯永远隔着一层捅不破的窗户纸。谁也不会想到，这场BO5巅峰对决，昔日屡屡折戟决赛的悲情巨星，会彻底撕碎“软脚虾”的枷锁。","三图打完，比分定格在干脆利落的3:0横扫，Falcons全程没有给FURIA半点喘息翻盘的余地。曾经缠绕NiKo十余年的Major无冠诅咒、决赛软脚的嘲讽标签，在朗盛竞技场漫天灯光里彻底粉碎。过往无数次距离奖杯一步之遥的遗憾、直播间铺天盖地的质疑、一次次决赛拉胯的名场面，全都化作此刻捧起Major冠军奖杯的滚烫荣光。这一场3:0完胜。"];
      function show(i){
        const [name,file]=pages[i];
        page(name,'<nav aria-label="相框翻页"><button id="prev">上一张</button> '+(i+1)+' / 3 <button id="next">下一张</button></nav><img src="./'+file+'" alt="'+name+'">'+(i===0?caption.map(p=>"<p>"+p+"</p>").join(""):""));
        body.querySelector("#prev").onclick=()=>show((i+2)%3);
        body.querySelector("#next").onclick=()=>show((i+1)%3);modal.scrollTop=0;
      }
      return show(0);
    }
    if(kind==="monitor")return desktop();
    if(kind==="speaker"){
      let panel=document.getElementById("room-audio");
      if(!panel){
        panel=document.createElement("section");
        panel.id="room-audio";
        panel.setAttribute("aria-label","房间音响");
        panel.innerHTML='<p><strong>房间音响</strong> · Nujabes &amp; Shing02 — Luv(sic.) pt3</p><audio controls preload="metadata" style="display:block;width:min(100%,420px);margin:.5rem 0" src="./luv-pt3.m4a" aria-label="房间音响播放器"></audio><button type="button">继续逛小岛</button><button type="button">关闭音响</button>';
        document.querySelector("figure").after(panel);
        const [visit,off]=panel.querySelectorAll("button");
        visit.onclick=()=>{panel.hidden=true;document.getElementById("scene").focus({preventScroll:true});};
        off.onclick=()=>{panel.querySelector("audio").pause();panel.remove();document.getElementById("music").setAttribute("aria-pressed","false");document.getElementById("scene").focus();};
      }
      panel.hidden=false;
      return;
    }
    const [i,name]=({grip:[0,"DIY 砂纸"],art2:[1,"方格纸涂鸦"],art3:[2,"LOVE 涂鸦"]})[kind];
    page(name,'<img src="./wall'+i+'.webp" alt="'+name+'">'+(i===0?"<p>最好的礼物</p>":""));
  };
})();
