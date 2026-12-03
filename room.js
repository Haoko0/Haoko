// A small orthographic room. World units are metres, with Y pointing up.
(() => {
  "use strict";
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const unit = (v) => {
    const length = Math.hypot(...v) || 1;
    return v.map(n => n / length);
  };
  const rgb = (hex) => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const initial = { yaw: .56, pitch: .49, zoom: 1 };
  const ceramic=typeof module!=="undefined" && module.exports ? require("./figurine.js") : globalThis.HaokoCeramic;
  const backdrop = [229, 246, 239];
  // Each placed object owns its touch target, including repeated flowers and stones.
  const experiences = {
    skateboard:["滑板","去街上滑一圈。"],
    bookcase:["转角书架","我的科幻启蒙：《海底两万里》。"],
    grip:["DIY 砂纸","最好的礼物"],album:["墙上相框","翻看照片和贴纸"],speaker:["音响","播放或暂停房间音乐"],
    water:["海水","水面漾开一圈涟漪。"], island:["草地和沙岸","小岛轻轻浮了一下。"],
    stone:["踏脚石","踏脚石跳了一下。"],bush:["灌木","叶子晃了晃。"],
    tree:["果树","树枝和果子一起摇了摇。"], fruit:["果子","果子变成了蜜桃色。","果子恢复了杏色。"],
    flower:["小花","小花向你点了点头。"],floor:["木地板","木地板换成了烟熏胡桃色。","木地板换回了深胡桃色。"],
    wall:["墙面","换上了冷灰色。","换回了深岩灰。"],
    window:["窗户","窗外天色暗了，房间进入傍晚。","阳光又照进房间了。"],
    wardrobe:["衣柜","打开柜门，里面是叠好的衣服。","两扇小门合上了。"],
    bed:["床架和床垫","床垫轻轻颠了一下。"],quilt:["蓝白条纹被","被面鼓起一个小波浪。"],
    pillow:["枕头","枕头被按扁，又鼓起来了。"],cat:["被子上的奶牛猫","摸摸小猫"],
    shelf:["展示搁板","搁板上放着一起画的陶瓷娃娃。"],doll:["陶瓷娃娃","拿起来看看。"],desk:["书桌","桌面轻轻晃了晃。"],
    mat:["桌垫","桌垫换成了蓝灰色。","桌垫换回了石墨色。"],
    monitor:["显示器","屏幕切到了像素星空。","屏幕切回了落日山景。"],
    keyboard:["键盘","键帽一起亮了一下。"],key:["键帽","按下了这个键。"],
    mouse:["鼠标","鼠标切换了屏幕上的指针位置。"],
    tower:["电脑主机","电脑休眠了，屏幕熄灭。","电脑启动了，屏幕亮起。"],
    lamp:["蘑菇灯","灯亮了，桌面落下一圈暖光。","灯关上了。"],
    chair:["椅子","把椅子拉出来了。","把椅子推回桌边了。"],
    rug:["织边地毯","地毯换成了克莱因蓝棋盘格。","地毯换回了黑白棋盘格。"]
  };

  function buildRoom() {
    const surfaces = [], blockers = [], items=[];
    let group, part="";
    function item(kind,label=experiences[kind][0],parent=null) {
      group=items.length; part="";
      items.push({kind,label,parent,min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]});
      return group;
    }
    const water=item("water");
    // Boxes with a radius have a rounded silhouette and smooth edge normals.
    function box(center, size, hex, options = {}) {
      const { radius = 0, step = .37, angle = 0, texture, shade = false } = options;
      const half = size.map(n => n / 2);
      const r = Math.min(radius, ...half.map(v => v * .98));
      const c = Math.cos(angle), s = Math.sin(angle);
      const turn = ([x,y,z]) => [c*x + s*z, y, -s*x + c*z];
      const base = rgb(hex);
      const id = surfaces.length;
      if (shade) blockers.push({center, half, id});
      if(r>=.028 && !texture && !options.seams && globalThis.RoomAddons && ["bed","quilt","wardrobe","desk","speaker","monitor","wall","floor","tower"].includes(items[group].kind)){
        const geo=new RoomAddons.RoundedBoxGeometry(...size,3,r);
        const pts=geo.attributes.position, norms=geo.attributes.normal, vertices=[],indices=[];
        for(let i=0;i<pts.count;i++){
          const pos=turn([pts.getX(i),pts.getY(i),pts.getZ(i)]).map((v,k)=>v+center[k]);
          vertices.push({pos,n:turn([norms.getX(i),norms.getY(i),norms.getZ(i)]),base});
          indices.push(i);
        }
        surfaces.push({id,vertices,indices,group,part});geo.dispose();return;
      }
      function stops(h) {
        const inner = h-r;
        const n = Math.max(1, Math.ceil(inner*2/step));
        const values = Array.from({length:n+1}, (_,i) => -inner + 2*inner*i/n);
        return r ? [-h, -h+r*.45, ...values, h-r*.45, h] : values;
      }
      const axes = half.map(stops);
      if (options.seams) {
        axes[2]=[...new Set([...axes[2],...options.seams])].sort((a,b)=>a-b);
      }
      for (let axis = 0; axis < 3; axis++) for (const sign of [-1,1]) {
        // The underside of the floor and the outside wall faces are culled naturally.
        const a = (axis+1)%3, b = (axis+2)%3;
        const rows = axes[a], cols = axes[b], vertices = [], indices = [];
        for (let j=0; j<cols.length; j++) for (let i=0; i<rows.length; i++) {
          const p = [0,0,0]; p[axis]=sign*half[axis]; p[a]=rows[i]; p[b]=cols[j];
          let normal = [0,0,0]; normal[axis]=sign;
          if (r) {
            const core = p.map((v,k) => clamp(v,-half[k]+r,half[k]-r));
            normal = unit(p.map((v,k) => v-core[k]));
            p.forEach((_,k) => { p[k]=core[k]+normal[k]*r; });
          }
          const pos = turn(p).map((v,k) => v+center[k]);
          vertices.push({pos, n:turn(normal), base: texture ? texture(p, axis, sign, base) : base});
          if (i && j) {
            const d=vertices.length-1, l=d-1, u=d-rows.length, ul=u-1;
            if (sign>0) indices.push(ul,u,d,ul,d,l);
            else indices.push(ul,d,u,ul,l,d);
          }
        }
        surfaces.push({id,vertices,indices,group,part});
      }
    }
    function puff(center,size,color) {
      const vertices=[],indices=[],base=rgb(color),steps=24,rings=12;
      for(let j=0;j<=rings;j++) for(let i=0;i<=steps;i++) {
        const a=i/steps*Math.PI*2,b=(j/rings-.5)*Math.PI;
        const dir=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];
        const pos=dir.map((v,k)=>center[k]+v*size[k]/2);
        vertices.push({pos,n:unit(dir.map((v,k)=>v/size[k])),base});
        if(i&&j) {
          const d=vertices.length-1,l=d-1,u=d-steps-1,ul=u-1;
          indices.push(ul,d,u,ul,l,d);
        }
      }
      surfaces.push({id:surfaces.length,vertices,indices,group,part});
    }
    const oak="565654", paleOak="e9be91", walnut="bd896d", linen="ece8e1";
    function timber(center,size,color,options={}) {
      box(center,size,color,{radius:.012,...options});
    }
    // Loft an uneven oval shoreline through rings of sand and soft grass.
    function island() {
      const vertices=[],indices=[],count=80;
      const rings=[
        [.025,-.82,"4e5052"],[.89,-.82,"666764"],[.982,-.72,"898783"],
        [1,-.61,"afaca4"],[.991,-.54,"b7b3aa"],[.966,-.49,"838981"],
        [.955,-.405,"737c72"],[.938,-.311,"899284"],[.88,-.29,"99a08e"],[.015,-.29,"99a08e"]
      ];
      for(let j=0;j<rings.length;j++) for(let i=0;i<=count;i++) {
        const a=i*2*Math.PI/count,[scale,y,col]=rings[j];
        const wobble=1+.022*Math.sin(3*a+.7)+.017*Math.cos(5*a-.4);
        const x=5.48*scale*Math.cos(a)*wobble,z=4.57*scale*Math.sin(a)*wobble;
        const normal=j<2 ? [0,-1,0] : j>=8 ? [0,1,0] : unit([Math.cos(a),.15+(j-2)*.21,Math.sin(a)]);
        vertices.push({pos:[x,y,z],n:normal,base:rgb(col)});
        if(i&&j) {
          const d=vertices.length-1,l=d-1,u=d-count-1,ul=u-1;
          indices.push(ul,d,u,ul,l,d);
        }
      }
      surfaces.push({id:surfaces.length,vertices,indices,group,part});
    }
    item("island"); island();
    // Three short stepping stones lead from the lawn to the open side.
    for(const [i,[x,z,w]] of [[1.10,3.11,.60],[1.30,3.44,.54],[1.51,3.78,.44]].entries()) {
      item("stone","踏脚石 "+(i+1));
      puff([x,-.261,z],[w,.12,.28],"e6cab0");
    }
    function bush(x,z,k,label) {
      item("bush",label);
      puff([x,-.10,z],[.83*k,.59*k,.69*k],"92c49b");
      puff([x-.30*k,-.13,z+.09*k],[.55*k,.43*k,.50*k],"aed29c");
    }
    bush(-4.06,-.76,1.04,"窗外的灌木"); bush(3.81,-1.13,.99,"果树旁的灌木"); bush(-2.31,3.13,.61,"花丛旁的灌木");
    // A round fruit tree grows beside the house.
    const tree=item("tree");
    box([4.03,.12,-1.51],[.205,.89,.21],"c59974",{radius:.09});
    puff([4.03,.94,-1.51],[.96,1.13,.91],"9bc99a");
    puff([3.81,.82,-1.53],[.62,.66,.63],"a7d19d");
    for(const [i,[x,y,z]] of [[4.24,1.08,-1.14],[3.83,.81,-1.14],[4.33,.78,-1.31]].entries()) {
      item("fruit","果子 "+(i+1),tree);
      puff([x,y,z],[.17,.18,.16],"f2ae91");
    }
    function blossom(x,z,petal) {
      const y=-.03;
      box([x,-.12,z],[.029,.30,.029],"92b786");
      for(let j=0;j<5;j++) {
        const a=j*2*Math.PI/5;
        puff([x+.073*Math.cos(a),y+.048*Math.sin(a),z+.057*Math.sin(a)],
          [.112,.095,.104],petal);
      }
      puff([x,y+.034,z+.038],[.076,.076,.062],"f2c669");
    }
    for(const [i,[x,z,col]] of [[-1.84,3.24,"fff0cd"],[-1.56,3.48,"edb0a8"],[-1.22,3.25,"fff0cd"],
      [3.91,.35,"ffc4b7"],[4.17,.06,"fff1c6"],[-4.04,1.24,"ffdfa8"]].entries()) {
      item("flower","岸边小花 "+(i+1)); blossom(x,z,col);
    }
    // A pastel lagoon is suggested by soft, irregular tide lines.
    group=water;
    for(const [x,z,w] of [[-2.1,4.42,.85],[-2.5,4.55,.38],[3.72,3.79,.64],
      [4.01,3.66,.37],[5.35,.95,.63],[-5.23,1.55,.49]]) {
      puff([x,-.79,z],[w,.018,.12],"c1dfd0");
    }
    // Cutaway walls, staggered oak boards, and warm white skirting.
    item("floor"); box([0,-.20,0],[7.48,.40,5.88],"35373c",{radius:.165});
    box([0,-.077,0],[7.31,.14,5.70],"a8a39a",{radius:.06});
    const planks=["2e2a27","39332f","413a34","35302d","38312c"];
    for(let row=0;row<15;row++) {
      let start=-3.6, index=0;
      while(start<3.599) {
        const end=Math.min(3.6,start+(index===0 ? [1.15,2.4,.7][row%3] : 2.55));
        box([(start+end)/2,.002,-2.78+(row+.5)*5.56/15],
          [end-start-.012,.018,5.56/15-.009],planks[(row*2+index*3)%5],{step:.21});
        start=end; index++;
      }
    }
    item("wall","展示墙"); for(const [x,y,w,h] of [[-1.865,1.46,3.63,2.92],[3.355,1.46,.65,2.92],[1.49,.67,3.10,1.34],[1.49,2.82,3.10,.20]])
      box([x,y,-2.84],[w,h,.39],"252830",{radius:.085});
    box([0,-.28,0],[7.45,.22,5.86],"282a30",{radius:.075});
    box([0,.092,-2.684],[7.09,.18,.105],"ece8e1",{radius:.045});
    item("wall","窗边的墙"); box([-3.70,1.46,0],[.39,2.92,5.72],"252830",{step:.19,radius:.10});
    box([-3.474,.092,0],[.12,.18,5.48],"ece8e1",{radius:.05});

    // Recessed window, blue daylight, timber mullions and a projecting sill.
    item("window"); part="sky"; box([-3.485,1.91,.22],[.10,1.44,2.06],"d4a884",{radius:.048});
    box([-3.423,1.91,.22],[.022,1.23,1.85],"c5d6cf",{step:.08,
      texture:(p,axis,sign,base)=>{
        const hill=-.21+.085*Math.cos(p[2]*4)+.021*Math.sin(p[2]*9);
        if(p[1]<hill) return p[1]<hill-.13 ? [166,180,157] : [183,195,176];
        return base.map((v,i)=>v+(p[1]+.3)*[12,12,17][i]);
      }
    });
    part="blind";
    for(let i=0;i<8;i++) timber([-3.345,1.38+i*.151,.22],[.108,.026,1.89],"5c5754",{radius:.011});
    part="";
    for(const z of [-.73,.22,1.17]) timber([-3.403,1.91,z],[.095,1.36,.069],"ece8e1",{radius:.032});
    for(const y of [1.25,1.84,2.57]) timber([-3.399,y,.22],[.098,.075,1.99],"ece8e1",{radius:.035});
    timber([-3.39,1.23,.22],[.32,.10,2.13],"99968e",{radius:.048});

    // Wardrobe at the back left, with two framed doors and dark brass pulls.
    item("wardrobe");
    for(const x of [-3.17,-2.05]) puff([x,.105,-1.88],[.27,.25,.26],"cf9b81");
    timber([-2.61,1.22,-2.17],[1.73,2.23,.92],"454953",{shade:true,radius:.21});
    // Folded linens behind the hinged doors.
    box([-2.61,1.20,-1.705],[1.49,1.93,.046],"966f66");
    for(const y of [.53,1.16,1.79]) {
      for(let n=0;n<2;n++) box([-2.79,y+.08+n*.12,-1.66],[.58,.11,.055],n?"b3c9c1":"e7c5a1",{radius:.026});
      box([-2.61,y,-1.67],[1.40,.055,.06],"dfba99");
    }
    for(const x of [-3.017,-2.203]) {
      part=x < -2.61 ? "leftDoor" : "rightDoor";
      timber([x,1.22,-1.70],[.789,2.01,.16],"63656b",{radius:.075});
      timber([x,1.22,-1.633],[.678,1.89,.09],"76777b",{radius:.042});
      puff([x < -2.61 ? -2.73:-2.49,1.17,-1.55],[.14,.14,.11],"c5f135");
    }
    part="";
    // A shallow scalloped trim, like the edge of a biscuit tin.
    for(const x of [-3.06,-2.24]) timber([x,1.92,-1.573],[.23,.027,.02],"ece8e1",{radius:.012});

    // Bed below the window. The blue-and-ivory bands continue down both sides.
    const bed=item("bed");
    const bx=-2.28, bz=.7;
    for(const x of [bx-.77,bx+.77]) for(const z of [bz-1.17,bz+1.17])
      puff([x,.14,z],[.265,.27,.26],"34353a");
    timber([bx,.32,bz],[2.05,.39,3.00],"636467",{shade:true,radius:.182});
    timber([bx,.64,-.77],[2.02,.91,.22],"777777",{shade:true,radius:.106});
    for(let i=0;i<3;i++) puff([bx+(i-1)*.57,1.0,-.77],[.85,i===1?.79:.58,.23],"777777");
    box([bx,.502,bz],[1.91,.3,2.84],"ece8e1",{radius:.14,shade:true});
    item("quilt",undefined,bed);
    part="duvet";box([bx,.676,.999],[2.00,.385,2.32],"ece8e1",{radius:.184,shade:true});
    part="";box([bx+.73,.870,1.81],[.23,.014,.082],"2b59ff",{radius:.006});
    box([bx,.793,-.10],[1.95,.195,.26],"d6d2ca",{radius:.091});
    for(const x of [bx-.43,bx+.43]) {
      item("pillow",x<bx?"左边的枕头":"右边的枕头",bed);
      puff([x,.744,-.48],[.88,.31,.53],linen);
    }
    const quiltMin=[Infinity,Infinity,Infinity],quiltMax=[-Infinity,-Infinity,-Infinity];
    for(const surface of surfaces)if(surface.part==="duvet")for(const {pos} of surface.vertices){
      for(let axis=0;axis<3;axis++){quiltMin[axis]=Math.min(quiltMin[axis],pos[axis]);quiltMax[axis]=Math.max(quiltMax[axis],pos[axis]);}
    }
    const catId=item("cat",undefined,bed);
    const cat=(globalThis.HaokoCat||require("./cat.js")).create((quiltMin[0]+quiltMax[0])/2,quiltMax[1],(quiltMin[2]+quiltMax[2])/2);
    for(const surface of cat.surfaces)surfaces.push({...surface,id:surfaces.length,group,part:""});
    cat.surfaces.length=0;

    // The unobstructed central wall is reserved for the skateboard and griptape.
    // A small shelf below it is sized for a ceramic figure.
    for(const [i,[kind,x,y,w,h]] of [["grip",-.77,2.12,1.86,.51],["album",1.56,2.39,.90,.60]].entries()){
      item(kind);
      if(kind==="album") box([x,y,-2.70],[w+.12,h+.12,.08],"ad8769",{radius:.032});
      box([x,y,-2.681],[w+.025,h+.025,.055],"a98c79");
      const pixels=globalThis.wallTextures?.[i];
      part="print";
      box([x,y,-2.645],[w,h,.015],"eed4c2",{step:w/62,texture:(p,axis,sign,base)=>{
        if(!pixels||axis!==2||sign<0)return base;
        const ix=clamp(Math.round((p[0]/w+.5)*63),0,63),iy=clamp(Math.round((.5-p[1]/h)*31),0,31);
        return Array.from(pixels.subarray((iy*64+ix)*3,(iy*64+ix)*3+3));
      }});
    }
    item("wall","搁板洞洞板");part="peg";
    box([-3.464,1.43,.12],[.066,.70,1.46],"83858a",{radius:.031});
    part="";for(const z of [-.43,.68])puff([-3.406,1.66,z],[.087,.045,.045],"ece8e1");
    item("speaker");box([2.92,.34,-.86],[.48,.68,.42],"d2cfc6",{radius:.095});
    for(const [y,d] of [[.24,.32],[.50,.15]]){
      puff([2.92,y,-.649],[d,d,.057],"292c32");
      puff([2.92,y,-.625],[d*.79,d*.79,.048],y<.3?"2b59ff":"7e8080");
      puff([2.92,y,-.601],[d*.39,d*.39,.047],"292c32");
    }
    box([.60,1.265,-2.22],[.32,.44,.27],"ccc9c0",{radius:.064});
    for(const [y,r] of [[1.19,.103],[1.365,.056]]){
      part="ring";puff([.60,y,-2.088],[r*2,r*2,.030],"a9a7a1");
      part="";puff([.60,y,-2.073],[r*1.68,r*1.68,.031],y<1.3?"2b59ff":"31313a");
      puff([.60,y,-2.051],[r*.65,r*.65,.019],"574749");
    }
    const shelf=item("shelf");
    timber([-.84,.99,-2.54],[1.32,.12,.34],"b2ada4",{shade:true,radius:.057});
    for(const x of [-1.33,-.35]) timber([x,.91,-2.61],[.045,.12,.15],oak);
    item("doll",undefined,shelf);
    const miniature=ceramic.create(false),clayVertices=[];
    for(let i=0;i<miniature.pos.length;i+=3) {
      clayVertices.push({pos:[-.84+miniature.pos[i]*.177,1.051+miniature.pos[i+1]*.177,-2.53+miniature.pos[i+2]*.177],
        n:miniature.normal.subarray(i,i+3),base:Array.from(miniature.base.subarray(i,i+3))});
    }
    surfaces.push({id:surfaces.length,vertices:clayVertices,indices:miniature.idx,group,part:""});

    // Desk and gaming PC.
    const desk=item("desk");
    const dx=1.65,dz=-1.99;
    for(const x of [dx-1.15,dx+1.15]) for(const z of [dz-.42,dz+.42])
      timber([x,.484,z],[.16,.925,.16],"4d4f52",{shade:true,radius:.07});
    timber([dx,.857,dz-.40],[2.37,.13,.085],oak);
    timber([dx,.944,dz],[2.61,.214,1.12],"cec9bf",{radius:.104,shade:true});
    part="pot";puff([2.71,1.17,-1.72],[.19,.245,.19],"deb997");
    puff([2.71,1.276,-1.72],[.161,.024,.161],"543c32");
    for(let k=0;k<10;k++){const a=k*Math.PI/9;puff([2.79+.072*Math.sin(a),1.17+.057*Math.cos(a),-1.72],[.033,.044,.035],"deb997");}
    item("mat",undefined,desk); box([1.49,1.071,-1.94],[1.36,.029,.57],"343944",{radius:.013});
    item("monitor",undefined,desk);
    box([1.44,1.078,-2.197],[.43,.036,.23],"535554",{radius:.016});
    box([1.44,1.24,-2.23],[.079,.32,.07],"4c5051");
    box([1.44,1.56,-2.243],[1.39,.84,.164],"484c54",{radius:.077,shade:true});
    part="screen";
    const displayStart=surfaces.length;
    box([1.44,1.564,-2.154],[1.263,.693,.016],"232529",{radius:.007,step:.15});
    for(const face of surfaces.slice(displayStart)){
      if(!face.vertices.some(v=>v.n[2]>.99))continue;
      for(const v of face.vertices){
        v.print=[(v.pos[0]-1.44)/1.263+.5,.5-(v.pos[1]-1.564)/.693,4];
        v.base=[255,255,255];
      }
    }
    const keyboard=item("keyboard",undefined,desk); box([1.39,1.09,-1.82],[.76,.036,.238],"414747",{radius:.013});
    const rows=["1234567890-+=","QWERTYUIOP[]↵","ASDFGHJKL;'↑→",["Ctrl","Alt","Fn","空格","AltGr","←","↓","→"]];
    for(let row=0;row<4;row++) for(let k=0;k<(row===3?8:13);k++) {
      const wide=row===3&&k===3;
      const offset=(row===3&&k>3)?.24:0;
      item("key",rows[row][k]+" 键",keyboard);
      box([1.067+k*.052+offset+(wide?.12:0),1.112,-1.894+row*.047],
        [wide?.279:.044,.013,.032],row===0&&k===0?"ff5a26":wide?"b0afab":row===0?"80838b":"ece8e1");
    }
    item("mouse",undefined,desk); box([1.985,1.113,-1.80],[.109,.073,.168],"ece8e1",{radius:.033});
    item("tower");
    box([2.62,.463,-2.01],[.449,.864,.71],"353840",{radius:.089,shade:true});
    box([2.62,.461,-1.658],[.349,.706,.046],"62666b",{radius:.021});
    for(let i=0;i<6;i++) box([2.62,.29+i*.055,-1.628],[.195,.015,.015],"34363d",{radius:.007});
    part="indicator"; puff([2.69,.71,-1.626],[.046,.046,.027],"c5f135");
    // A little mushroom reading lamp, in apricot and strawberry milk.
    item("lamp",undefined,desk);
    puff([2.52,1.104,-2.11],[.32,.097,.30],"41434a");
    puff([2.52,1.27,-2.11],[.16,.35,.15],"ece8e1");
    part="shade"; puff([2.52,1.461,-2.11],[.50,.31,.47],"ff5a26");
    for(const [x,y,z] of [[2.42,1.549,-1.964],[2.62,1.528,-1.947],[2.53,1.597,-2.1]])
      puff([x,y,z],[.072,.04,.065],"ece8e1");

    // Tucked-in chair, with a muted olive upholstered seat and shaped back.
    item("chair");
    const cx=1.34,cz=-.86;
    for(const x of [cx-.25,cx+.25]) for(const z of [cz-.22,cz+.22])
      timber([x,.258,z],[.105,.50,.105],oak,{radius:.044,shade:true});
    box([cx,.51,cz],[.75,.192,.68],"7a7975",{radius:.091,shade:true});
    for(const x of [cx-.255,cx+.255]) timber([x,.783,cz+.243],[.057,.54,.061],oak);
    puff([cx,.974,cz+.247],[.78,.42,.18],"93918c");

    // A woven, pale rug anchors the otherwise clear floor.
    item("rug");
    box([.68,.050,.86],[3.10,.080,1.86],"46484b",{radius:.038});
    part="pile";box([.68,.078,.86],[3.04,.032,1.80],"ece8e1",{radius:.015,step:.12});
    item("bush","角落的琴叶榕");
    part="pot";puff([3.17,.258,1.75],[.49,.53,.47],"ccc7bd");
    puff([3.17,.47,1.75],[.412,.035,.396],"4d4139");
    part="";timber([3.17,.84,1.75],[.037,.77,.038],"87674e");
    for(let i=0;i<9;i++){
      const a=i*2.4, y=.60+i*.071, length=.27+.065*Math.sin(i);
      const vertices=[],indices=[];
      for(let j=0;j<=10;j++)for(let k=-2;k<=2;k++){
        const t=j/10,side=k/2,along=length*t*1.45;
        const width=(.006+.11*Math.sin(t*Math.PI)**.85)*(1+.08*Math.sin(t*14));
        const height=.11*Math.sin(t*3.8)-side*side*width*.36;
        vertices.push({pos:[3.17+Math.cos(a)*along-Math.sin(a)*side*width,y+height,1.75+Math.sin(a)*along+Math.cos(a)*side*width],
          n:unit([-.22*Math.cos(a)-side*.3*Math.sin(a),1,-.22*Math.sin(a)+side*.3*Math.cos(a)]),
          base:rgb(k===0?"79966d":i%2?"487657":"648762")});
        const d=vertices.length-1;
        if(j&&k>-2)indices.push(d-6,d-5,d,d-6,d,d-1);
      }
      surfaces.push({id:surfaces.length,vertices,indices,group,part});
    }
    const boardId=item("skateboard");
    const boardAPI=globalThis.HaokoBoard || require("./board.js");
    const boardModel=boardAPI.create(), atRest=new Float32Array(boardModel.local.length);
    boardAPI.pose(boardModel,boardAPI.rest,atRest);
    const boardVertices=[];
    for(let i=0;i<atRest.length;i+=3)boardVertices.push({pos:Array.from(atRest.subarray(i,i+3)),n:boardModel.norm.slice(i,i+3),base:boardModel.rgb.slice(i,i+3),print:boardModel.printUV.subarray(i,i+3)});
    surfaces.push({id:surfaces.length,vertices:boardVertices,indices:boardModel.idx,group:boardId,part:""});
    item("bookcase");
    for(const x of [-1.61,-.65])timber([x,1.20,-2.45],[.075,2.40,.45],"535358");
    for(const y of [.12,.68,1.24,1.80,2.36])timber([-1.13,y,-2.45],[1.03,.07,.45],"9c9990");
    const spines=["7f8385","5e626d","d9d5cb","6e7989","93867b"];
    for(let row=0;row<4;row++)for(let col=0;col<6;col++){
      const x=-1.51+col*.137,y=.16+row*.56,h=.29+.11*Math.abs(Math.sin(row+col*2));
      box([x,y+h/2,-2.40],[.105,h,.29],spines[(col+row)%5],{radius:.009});
      box([x,y+.07,-2.249],[.074,.016,.008],"e2d9c1");
    }
    // A face-out volume at the front of the middle shelf.
    box([-1.13,1.52,-2.19],[.34,.47,.065],"135361",{radius:.014});
    box([-1.13,1.66,-2.153],[.24,.022,.008],"e4bd73");
    puff([-1.13,1.47,-2.153],[.19,.049,.014],"d7ad68");
    // Move the display to the left wall and set the large window behind the desk.
    for(const surface of surfaces){
      const kind=items[surface.group].kind;
      if(!["window","shelf","doll","album","grip"].includes(kind))continue;
      for(const vertex of surface.vertices){
        const [x,y,z]=vertex.pos,[nx,ny,nz]=vertex.n;
        if(surface.part==="print"&&nz>.999){
          const album=kind==="album";
          vertex.print=[(x-(album?1.56:-.77))/(album?.90:1.86)+.5,.5-(y-(album?2.39:2.12))/(album?.60:.51),album?2:1];
        }
        if(kind==="window"){vertex.pos=[1.48-(z-.22)*1.53,y+.12,-2.65+(x+3.44)];vertex.n=[-nz,ny,nx];}
        else {vertex.pos=[-3.49+(z+2.7),y,-x+(kind==="album"?3.35:-.72)];vertex.n=[nz,ny,-nx];}
      }
    }
    // Bake soft directional light and contact shade into the vertex colours.
    const direction=unit([-.51,1,.62]);
    const shadowRays=[[-.42,1,.40],[-.64,1,.62],[-.49,1,.81],[-.24,1,.68]];
    function blocked(p,d,b) {
      let near=.014,far=6;
      for(let a=0;a<3;a++) {
        const lo=(b.center[a]-b.half[a]-p[a])/d[a], hi=(b.center[a]+b.half[a]-p[a])/d[a];
        near=Math.max(near,Math.min(lo,hi)); far=Math.min(far,Math.max(lo,hi));
        if(far<near) return false;
      }
      return true;
    }
    const vertices=[], colors=[], indices=[], groups=[], parts=[],printUV=[],normals=[],albedo=[];
    const partIds={"":0,leftDoor:1,rightDoor:2,screen:3,indicator:4,shade:5,sky:6,blind:7,pot:8,ring:9,peg:10,pile:11,duvet:12};
    for(const surface of surfaces) {
      const start=vertices.length/3;
      for(const {pos,n,base,print} of surface.vertices) {
        printUV.push(...(print||[0,0,0]));
        const p=pos.map((v,k)=>v+n[k]*.022);
        let occlusion=0;
        for(const b of blockers) {
          if(b.id===surface.id) continue;
          const gaps=p.map((v,i)=>Math.max(0,Math.abs(v-b.center[i])-b.half[i]));
          const dist=Math.hypot(...gaps);
          if(dist<.55) occlusion=Math.max(occlusion,.18*(1-dist/.55)**2);
        }
        const diffuse=Math.max(0,direction.reduce((sum,v,i)=>sum+v*n[i],0));
        const shadow=diffuse ? shadowRays.filter(d=>blockers.some(b=>b.id!==surface.id && blocked(p,d,b))).length/4 : 0;
        const light=.81+.14*n[1]+.095*n[2]+.18*diffuse*(1-.86*shadow)-occlusion;
        vertices.push(...pos);normals.push(...n);albedo.push(...base);
        groups.push(surface.group);
        parts.push(partIds[surface.part]||0);
        const object=items[surface.group];
        for(let k=0;k<3;k++) {
          object.min[k]=Math.min(object.min[k],pos[k]);
          object.max[k]=Math.max(object.max[k],pos[k]);
        }
        colors.push(...base.map((v,k)=>clamp(v*light+[2,1,-1][k]*diffuse,0,255)));
      }
      for(const i of surface.indices) indices.push(start+i);
    }
    for(const object of items) object.center=object.min.map((v,k)=>(v+object.max[k])/2);
    const pos=new Float32Array(vertices),color=new Uint8Array(colors);
    return {cat,catId,catOffset:groups.indexOf(catId)*3,normals:new Float32Array(normals),albedo:new Uint8Array(albedo),pos,color,boardModel,boardOffset:groups.indexOf(boardId)*3,printUV:new Float32Array(printUV),prints:[null,null,null,null],restPos:pos.slice(),restColor:color.slice(),parts:new Uint8Array(parts),
      idx:new Uint32Array(indices),groups:new Uint8Array(groups),items,sky:backdrop};
  }

  // Rebuild the pose from the resting model so independent switches compose and reverse exactly.
  function setAppearance(scene,state) {
    scene.colorVersion=(scene.colorVersion||0)+1;
    const {pos,color,restPos,restColor,groups,parts,items}=scene;
    const on=kind=>state[items.findIndex(item=>item.kind===kind)];
    const dusk=on("window"),warm=on("lamp"),sleep=on("tower"),stars=on("monitor"),cursor=on("mouse");
    scene.lightState={dusk,warm,sleep,cursor,blueRug:on("rug")};scene.sky=dusk?[185,195,215]:backdrop;
    pos.set(restPos); color.set(restColor);
    for(let i=0;i<groups.length;i++) {
      const j=i*3,id=groups[i],kind=items[id].kind,part=parts[i],active=state[id];
      const x=pos[j],y=pos[j+1],z=pos[j+2];
      let r=color[j],g=color[j+1],b=color[j+2];
      if(part===7 && dusk){const center=1.50+Math.round((y-1.50)/.151)*.151;pos[j+1]=center+(y-center)*.94+(z+2.555)*.34;}
      if(active) {
        if(kind==="wardrobe" && (part===1||part===2)) {
          const left=part===1,hx=left?-3.412:-1.808,hz=-1.70;
          const a=left?-1.21:1.21;
          pos[j]=hx+(x-hx)*Math.cos(a)+(z-hz)*Math.sin(a);
          pos[j+2]=hz-(x-hx)*Math.sin(a)+(z-hz)*Math.cos(a);
        }
        if(kind==="chair") pos[j+2]+=.43;
        if(kind==="fruit") {r+=6;g-=42;b+=5;}
        if(kind==="wall") {r-=17;g-=28;b+=20;}
        if(kind==="floor") {g-=13;b-=25;}
        if(kind==="rug") {r-=29;g-=6;b+=99;}
        if(kind==="mat") {r+=5;g+=12;b+=49;}
      }
      if(dusk) {r*=.78;g*=.75;b=Math.min(255,b*.90+9);}
      if(warm && ((kind==="lamp"&&part===5)||kind==="desk"||kind==="wall"||kind==="mat")) {
        const reach=part===5?1:Math.max(0,1-Math.hypot(x-2.52,y-1.46,z+2.11)/1.38);
        r+=(255-r)*reach*.93;g+=(233-g)*reach*.93;b+=(153-b)*reach*.9;
      }
      if(part===3) {
        if(sleep) {r=48;g=57;b=61;}
        else {
          if(stars) {
            const u=x-1.44,v=y-1.564;
            const star=Math.cos(u*53+v*12)*Math.cos(v*67-u*13)>.91 && v>-.12;
            r=star?249:68+22*v;g=star?218:77+23*v;b=star?162:115+33*v;
          }
          if(cursor && Math.abs(x-1.66)<.038 && Math.abs(y-1.60)<.037) {r=252;g=244;b=219;}
        }
      }
      if(part===4 && sleep) {r=92;g=98;b=91;}
      color[j]=clamp(r,0,255);color[j+1]=clamp(g,0,255);color[j+2]=clamp(b,0,255);
    }
  }

  function project(scene,w,h,view) {
    const c=Math.cos(view.yaw),s=Math.sin(view.yaw),ct=Math.cos(view.pitch),st=Math.sin(view.pitch);
    const right=[c,0,-s], up=[-s*st,ct,-c*st], depth=[s*ct,st,c*ct];
    const pos=scene.pos, projected=new Float32Array(pos.length);
    let left=Infinity,rightEdge=-Infinity,top=-Infinity,bottom=Infinity;
    for(let i=0;i<pos.length;i+=3) {
      let x=pos[i],y=pos[i+1],z=pos[i+2];
      const id=scene.groups[i/3];
      if(view.squish && view.affected[id]) {
        const {center,min,kind}=scene.items[view.picked],amount=view.squish;
        if(kind==="island"||kind==="stone") y+=Math.abs(amount)*(kind==="stone"?1.5:.67);
        else if(kind==="flower"||kind==="bush"||kind==="tree"||kind==="shelf") {
          const a=amount*1.1,dx=x-center[0],dy=y-min[1];
          x=center[0]+Math.cos(a)*dx-Math.sin(a)*dy;
          y=min[1]+Math.sin(a)*dx+Math.cos(a)*dy;
        } else if(kind==="quilt") y+=amount*.9*Math.cos((z-center[2])*2.6);
        else if(kind==="key"||kind==="keyboard") y-=Math.abs(amount)*.17;
        else {
          x=center[0]+(x-center[0])*(1+amount*.4);
          y=min[1]+(y-min[1])*(1-amount);
          z=center[2]+(z-center[2])*(1+amount*.4);
        }
      }
      const u=x*right[0]+z*right[2],v=x*up[0]+y*up[1]+z*up[2];
      projected[i]=u; projected[i+1]=v; projected[i+2]=x*depth[0]+y*depth[1]+z*depth[2];
      left=Math.min(left,u); rightEdge=Math.max(rightEdge,u); top=Math.max(top,v); bottom=Math.min(bottom,v);
    }
    let scale=Math.min(.94*w/(rightEdge-left),.93*h/(top-bottom))*view.zoom;
    let cx=(left+rightEdge)/2,cy=(top+bottom)/2;
    if(view.focus){
      const [x,y,z,width,height]=view.focus;
      cx=x*right[0]+z*right[2];cy=x*up[0]+y*up[1]+z*up[2];
      scale=Math.min(w/width,h/height)*view.zoom;
    }
    for(let i=0;i<pos.length;i+=3) {
      projected[i]=(projected[i]-cx)*scale+w/2;
      projected[i+1]=h/2-(projected[i+1]-cy)*scale;
    }
    return projected;
  }

  // Depth-buffered triangle rasterizer, also used for the no-script cover image.
  // Rendering only on interaction keeps an idle page still and power efficient.
  function render(scene,width,height,view=initial,hitMap=null) {
    const xy=project(scene,width,height,view), colors=scene.color, ids=scene.idx;
    const pixels=new Uint8ClampedArray(width*height*4), buffer=new Float32Array(width*height);
    buffer.fill(-Infinity);
    const sky=scene.sky;
    new Uint32Array(pixels.buffer).fill((255<<24)|(sky[2]<<16)|(sky[1]<<8)|sky[0]);
    for(let t=0;t<ids.length;t+=3) {
      if(view.held!==undefined && scene.groups[ids[t]]===view.held) continue;
      const a=ids[t]*3,b=ids[t+1]*3,c=ids[t+2]*3;
      const uv=scene.printUV,art=uv?.[a+2],tex=(art!==4||!scene.lightState?.sleep)&&uv&&scene.prints[art];
      const ax=xy[a],ay=xy[a+1], bx=xy[b],by=xy[b+1],cx=xy[c],cy=xy[c+1];
      const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
      if(det>=-.0001) continue;
      const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)-.5));
      const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy)-.5));
      const ub=(cy-ay)/det, uc=(ay-by)/det, vb=(ax-cx)/det,vc=(bx-ax)/det;
      for(let y=y0;y<=y1;y++) {
        let k=y*width+x0, s=(x0+.5-ax)*ub+(y+.5-ay)*vb, q=(x0+.5-ax)*uc+(y+.5-ay)*vc;
        for(let x=x0;x<=x1;x++,k++,s+=ub,q+=uc) {
          if(s<-.00001||q<-.00001||s+q>1.00001) continue;
          const z=xy[a+2]+s*(xy[b+2]-xy[a+2])+q*(xy[c+2]-xy[a+2]);
          if(z<=buffer[k]) continue;
          buffer[k]=z;
          if(hitMap) hitMap[k]=scene.groups[ids[t]];
          if(tex){
            const u=clamp(uv[a]+s*(uv[b]-uv[a])+q*(uv[c]-uv[a]),0,1)*(tex.width-1);
            const v=clamp(uv[a+1]+s*(uv[b+1]-uv[a+1])+q*(uv[c+1]-uv[a+1]),0,1)*(tex.height-1);
            const ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy,tl=4*(iy*tex.width+ix);
            const tr=tl+(ix+1<tex.width?4:0),row=iy+1<tex.height?4*tex.width:0;
            for(let ch=0;ch<3;ch++)pixels[k*4+ch]=((1-fy)*((1-fx)*tex.data[tl+ch]+fx*tex.data[tr+ch])+fy*((1-fx)*tex.data[tl+row+ch]+fx*tex.data[tr+row+ch]))*(art===4?1:scene.printBrightness??(sky===backdrop?1:.78));
            continue;
          }
          for(let ch=0;ch<3;ch++) pixels[k*4+ch]=colors[a+ch]+s*(colors[b+ch]-colors[a+ch])+q*(colors[c+ch]-colors[a+ch]);
        }
      }
    }
    return pixels;
  }
  if(typeof module!=="undefined" && module.exports) {
    module.exports={buildRoom,render,project,initial,setAppearance,experiences};
    return;
  }
  const canvas=document.querySelector("#scene"), viewport=canvas.parentElement;
  const ctx=canvas.getContext("2d",{alpha:false});
  if(!ctx) return;
  const room=buildRoom(), view={...initial};
  if(typeof Image!=="undefined")["wall0.webp","niko.webp"].forEach((file,i)=>{
    const img=new Image();img.onload=()=>{
      const sheet=document.createElement("canvas");sheet.width=img.naturalWidth;sheet.height=img.naturalHeight;
      const paint=sheet.getContext("2d");paint.drawImage(img,0,0);
      room.prints[i+1]=paint.getImageData(0,0,sheet.width,sheet.height);schedule();
    };img.src="./"+file;
  });
  room.boardModel.artReady?.then(pixels=>{room.prints[3]=pixels;schedule();}).catch(console.error);
  const zones={desk:{yaw:.22,pitch:.27,focus:[1.55,1.31,-1.91,3.39,3.12]},
    gallery:{yaw:1.32,pitch:.15,focus:[-3.28,1.83,.75,3.65,2.65]},
    bed:{yaw:.75,pitch:.49,focus:[-2.1,.85,.55,3.65,3.25]},
    all:{yaw:.49,pitch:.35,focus:[0,1,-.42,8.3,5.85]}};
  let cameraTarget=null,cameraTime=0;
  function selectZone(key){
    if(!view.focus||window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      Object.assign(view,zones[key],{focus:[...zones[key].focus],zoom:1,squish:0});cameraTarget=null;
    }else{cameraTarget=zones[key];cameraTime=performance.now();}
    document.querySelector(".zones").style.setProperty("--zone",["all","desk","gallery","bed"].indexOf(key));
    document.querySelectorAll("[data-zone]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.zone===key)));
  }
  document.querySelectorAll("[data-zone]").forEach(b=>b.onclick=()=>{bounce=null;selectZone(b.dataset.zone);schedule();});
  selectZone(window.innerWidth<=680?"desk":"all");
  const gpu=globalThis.makeTwilightRoom?.(viewport,room) || globalThis.roomGraphics?.(viewport,room);
  const inspect=globalThis.createCeramicInspector(render,ceramic,held=>{
    if(held) view.held=room.items.findIndex(object=>object.kind==="doll");
    else delete view.held;
    feedback.textContent=held?"拿起了陶瓷娃娃。":"陶瓷娃娃放回了展示搁板。";
    schedule();
  });
  const states=new Uint8Array(room.items.length);
  for(const kind of ["lamp","window"])states[room.items.findIndex(o=>o.kind===kind)]=1;
  setAppearance(room,states);
  const picker=document.getElementById("object-picker"),feedback=document.getElementById("reaction");
  const sections={};
  const outdoor=new Set(["water","island","stone","bush","tree","fruit","flower"]);
  for(const [id,object] of room.items.entries()) {
    const section=outdoor.has(object.kind)?"岛上与海边":object.kind==="key"?"键盘上的按键":"房间里";
    if(!sections[section]) {
      sections[section]=document.createElement("optgroup");
      sections[section].label=section; picker.append(sections[section]);
    }
    const option=document.createElement("option");
    option.value=String(id); option.textContent=object.label; sections[section].append(option);
  }
  picker.value=String(room.items.findIndex(object=>object.kind==="lamp"));
  let typed="";
  let pending=false, drag=null, bounce=null, hitMap;
  const bubble=document.createElement("span");
  bubble.className="cat-bubble";bubble.hidden=true;bubble.setAttribute("role","status");viewport.append(bubble);
  const catPoint=new THREE.Vector3();
  let bubbleStart=-Infinity,catTimer=0;
  // Bound the cost of fur and shadows on high-density touchscreens.
  const touchDisplay=window.matchMedia("(pointer:coarse)").matches;
  let catRatio=Math.min(window.devicePixelRatio||1,2),intervalSum=0,frameCount=0,previousFrame=0;
  function placeBubble(now,rect){
    room.cat.anchor(catPoint);
    const [x,y,z,fw,fh]=view.focus,scale=Math.min(rect.width/fw,rect.height/fh)*view.zoom;
    const dx=catPoint.x-x,dy=catPoint.y-y,dz=catPoint.z-z;
    const sn=Math.sin(view.yaw),cs=Math.cos(view.yaw);
    const u=rect.width/2+(dx*cs-dz*sn)*scale;
    const v=rect.height/2-(dy*Math.cos(view.pitch)-(dx*sn+dz*cs)*Math.sin(view.pitch))*scale;
    const visible=u>-.45*scale&&u<rect.width+.45*scale&&v>-.6*scale&&v<rect.height+.6*scale;
    const age=now-bubbleStart;
    bubble.hidden=!visible||age>=1800;
    if(!bubble.hidden){
      bubble.style.left=u+"px";bubble.style.top=v+"px";
      bubble.style.opacity=String(Math.min(1,(1800-age)/300));
    }
    return visible;
  }
  const modalOpen=()=>!!document.querySelector("dialog[open]");
  const wakeCat=()=>{if(!document.hidden&&!modalOpen())schedule();};
  document.addEventListener("visibilitychange",wakeCat);
  for(const d of document.querySelectorAll("dialog"))d.addEventListener("close",wakeCat);
  function interact(id,point) {
    const object=room.items[id];
    if(!object || document.body.classList.contains("board-focus")&&object.kind!=="skateboard") return;
    const {kind,label}=object,entry=experiences[kind];
    if(kind==="cat"){
      const now=performance.now(),reaction=room.cat.react(now/1000);
      if(reaction){bubbleStart=now;bubble.textContent=reaction.text;HaokoCat.sound(reaction.type);schedule();}
      return;
    }
    if(kind==="skateboard"){boardFocus.open();return;}
    if(["bookcase","grip","album","monitor","speaker"].includes(kind)){
      if(kind==="monitor"){states[room.items.findIndex(o=>o.kind==="tower")]=0;setAppearance(room,states);schedule();}
      globalThis.openRoomExtra(kind);return;
    }
    if(kind==="doll" || kind==="shelf") {
      bounce=null;view.squish=0;inspect();return;
    }
    let message=entry[1];
    const tower=room.items.findIndex(item=>item.kind==="tower");
    if(entry.length===3) {
      states[id]^=1; message=entry[states[id]?1:2];
    }
    if(kind==="mouse") {
      states[id]^=1;
      message=states[id]?"屏幕上出现了一个亮点。":"屏幕上的亮点消失了。";
    }
    if(kind==="key") {
      if(states[tower]) message="电脑正在休眠，点主机可以唤醒它。";
      else {
        const key=label.slice(0,-2);
        if(key==="↵") {typed="";message="换行了。";}
        else if(key.length===1||key==="空格") {
          typed=(typed+(key==="空格"?"　":key)).slice(-32);
          message="输入了「"+typed+"」。";
        } else message="按下了 "+key+"。";
      }
    }
    if(states[tower] && (kind==="monitor"||kind==="mouse")) {
      states[id]^=1; message="屏幕正在休眠，点主机可以唤醒它。";
    }
    if(entry.length===3 || kind==="mouse") setAppearance(room,states);
    if(kind==="window"&&!room.lightState.dusk&&!room.lightState.warm)message="窗边暗了下来。";
    picker.value=String(id);
    feedback.textContent=label+" · "+message;
    view.picked=id;
    view.affected=room.items.map((item,index)=>{
      if(kind==="island") return item.kind!=="water";
      let ancestor=index;
      while(ancestor!==null) {
        if(ancestor===id) return true;
        ancestor=room.items[ancestor].parent;
      }
      return false;
    });
    view.squish=0;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bounce=reduced?null:{start:performance.now(),point:point||[.16,.80]};
    schedule();
  }
  document.getElementById("play-object").addEventListener("click",()=>interact(Number(picker.value)));
  const boardFocus=globalThis.makeBoardFocus(room,schedule,target=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)Object.assign(view,target,{focus:[...target.focus],zoom:1});
    else {cameraTarget=target;cameraTime=performance.now();}
    schedule();
  },()=>selectZone("all"),render);
  document.addEventListener("runner-resumed-room",schedule);
  function draw(now) {
    pending=false;
    if(globalThis.skateRunning)return;
    if(boardFocus.frame(now))schedule();
    if(cameraTarget){
      const a=1-Math.exp(-Math.max(1,now-cameraTime)/85);cameraTime=now;
      let error=0;
      const step=(v,to)=>{error=Math.max(error,Math.abs(to-v));return v+(to-v)*a;};
      view.yaw=step(view.yaw,cameraTarget.yaw);view.pitch=step(view.pitch,cameraTarget.pitch);
      view.zoom=step(view.zoom,1);view.focus=view.focus.map((v,i)=>step(v,cameraTarget.focus[i]));
      if(error<.001){Object.assign(view,cameraTarget,{focus:[...cameraTarget.focus],zoom:1});cameraTarget=null;}
      else schedule();
    }
    const rect=viewport.getBoundingClientRect();
    if(!rect.width||!rect.height) return;
    let time=0;
    if(bounce) {
      time=(now-bounce.start)/1000;
      view.squish=.18*Math.exp(-5.8*time)*Math.sin(16*time);
      if(time>.73) { bounce=null; view.squish=0; }
    }
    clearTimeout(catTimer);
    const reacting=room.cat.pose(now/1000,view.yaw);
    const quiltWave=(bounce&&room.items[view.picked].kind==="quilt") ? .9*view.squish : 0;
    const phase=quiltWave?(room.cat.root.position.z-room.items[view.picked].center[2])*2.6:0;
    room.cat.followQuilt(quiltWave*Math.cos(phase),-2.6*quiltWave*Math.sin(phase));
    const visibleCat=placeBubble(now,rect);
    const animateCat=visibleCat&&!document.hidden&&!modalOpen();
    room.catActive=reacting;
    if(animateCat){
      if(gpu?.physical&&gpu.available()&&(reacting||!window.matchMedia("(prefers-reduced-motion: reduce)").matches))schedule();
      else catTimer=setTimeout(schedule,180);
    }
    if(!gpu?.physical||!gpu.available())room.cat.bake(room.pos,room.catOffset);
    const moving=drag||bounce;
    const accelerated=gpu&&gpu.available()&&(gpu.physical||(!bounce&&view.held===undefined));
    const adapt=touchDisplay&&animateCat&&gpu?.physical&&accelerated;
    if(adapt&&previousFrame&&now-previousFrame<100){
      intervalSum+=now-previousFrame;frameCount++;
      if(frameCount>=45){
        const mean=intervalSum/frameCount,limit=Math.min(window.devicePixelRatio||1,2);
        if(mean>20)catRatio=Math.max(.9,catRatio-.15);
        else if(mean<17.3)catRatio=Math.min(limit,catRatio+.05);
        intervalSum=frameCount=0;
      }
    }else{intervalSum=frameCount=0;}
    previousFrame=adapt?now:0;
    const ratio=Math.min(window.devicePixelRatio||1,adapt?catRatio:accelerated?2:moving?1:2,(accelerated?2000:moving?720:1430)/rect.width);
    const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);
    if(gpu)gpu.layer.hidden=!accelerated;
    if(accelerated){
      if(gpu.physical){if(gpu.draw(view,w,h,bounce,time))schedule();}
      else gpu.draw(project(room,w,h,view),w,h);
      if(bounce)schedule();
      hitMap=null;
      viewport.classList.add("ready");document.getElementById("room-controls").hidden=false;return;
    }
    if(canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
    const image=ctx.createImageData(w,h);
    hitMap=new Uint8Array(w*h);
    image.data.set(render(room,w,h,view,hitMap));
    if(bounce && room.items[view.picked].kind==="water") {
      const [u,v]=bounce.point, radius=(.018+time*.17)*Math.min(w,h);
      const cx=u*w,cy=v*h,fade=Math.max(0,1-time/.74);
      for(let y=Math.max(0,Math.floor(cy-radius*.50-2));y<Math.min(h,cy+radius*.5+2);y++) {
        for(let x=Math.max(0,Math.floor(cx-radius-2));x<Math.min(w,cx+radius+2);x++) {
          const pixel=y*w+x;
          if(hitMap[pixel]!==0) continue;
          const d=Math.hypot(x-cx,(y-cy)*2);
          if(Math.min(Math.abs(d-radius),Math.abs(d-radius*.65))>1.9) continue;
          for(let c=0;c<3;c++) image.data[4*pixel+c]+=(108+c*30-image.data[4*pixel+c])*fade*.8;
        }
      }
    }
    if(bounce && ["key","keyboard"].includes(room.items[view.picked].kind)) {
      const glow=Math.max(0,1-time/.65)*.82;
      for(let i=0;i<hitMap.length;i++) if(view.affected[hitMap[i]]) {
        for(let c=0;c<3;c++) image.data[4*i+c]+=(255-c*18-image.data[4*i+c])*glow;
      }
    }
    ctx.putImageData(image,0,0);
    viewport.classList.add("ready");
    document.getElementById("room-controls").hidden=false;
    if(bounce) schedule();
  }
  function schedule() { if(!pending&&!globalThis.skateRunning) { pending=true; requestAnimationFrame(draw); } }
  function adjust(yaw,pitch,zoom) {
    cameraTarget=null;
    view.yaw=clamp(view.yaw+yaw,.06,1.44);
    view.pitch=clamp(view.pitch+pitch,.25,.95);
    view.zoom=clamp(view.zoom+zoom,.7,2.4);
    schedule();
  }
  let pinch=null;
  canvas.addEventListener("pointerdown",e=>{
    cameraTarget=null;
    if(e.button!==0)return;
    if(drag){
      if(pinch||drag.id===e.pointerId)return;
      drag.moved=true;canvas.setPointerCapture(e.pointerId);
      pinch={id:e.pointerId,x:e.clientX,y:e.clientY,zoom:view.zoom,start:Math.max(1,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))};
      return;
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if(pinch&&drag){
      const p=e.pointerId===pinch.id?pinch:e.pointerId===drag.id?drag:null;
      if(!p)return;p.x=e.clientX;p.y=e.clientY;
      view.zoom=clamp(pinch.zoom*Math.hypot(pinch.x-drag.x,pinch.y-drag.y)/pinch.start,.7,2.4);schedule();return;
    }
    if(!drag || e.pointerId!==drag.id) return;
    if(!drag.moved && Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<4) return;
    drag.moved=true;
    adjust((drag.x-e.clientX)*.007,(e.clientY-drag.y)*.005,0);
    drag.x=e.clientX; drag.y=e.clientY;
  });
  function end(e) {
    if(pinch&&(e.pointerId===pinch.id||e.pointerId===drag?.id)){drag=null;pinch=null;schedule();return;}
    if(!drag || drag.id!==e.pointerId) return;
    if(!drag.moved && e.type==="pointerup") {
      const rect=viewport.getBoundingClientRect();
      const nx=(e.clientX-rect.left)/rect.width,ny=(e.clientY-rect.top)/rect.height;
      if(gpu?.physical&&gpu.available()&&gpu.catHit(nx,ny)){
        interact(room.catId,[nx,ny]);drag=null;schedule();return;
      }
      if(gpu?.physical&&gpu.available()){
        const computer=gpu.computerHit(nx,ny);
        if(computer>=0){interact(computer,[nx,ny]);drag=null;schedule();return;}
      }
      const w=hitMap?canvas.width:Math.round(rect.width),h=hitMap?canvas.height:Math.round(rect.height);
      const map=hitMap||new Uint8Array(w*h);
      if(!hitMap){room.cat.bake(room.pos,room.catOffset);render(room,w,h,view,map);}
      const px=Math.floor((e.clientX-rect.left)*w/rect.width),py=Math.floor((e.clientY-rect.top)*h/rect.height);
      if(px>=0 && px<w && py>=0 && py<h){const id=map[py*w+px];if(!gpu?.physical||!gpu.available()||id!==room.catId)interact(id,[px/w,py/h]);}
    }
    drag=null; schedule();
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"]) canvas.addEventListener(event,end);
  const actions={left:()=>adjust(-.18,0,0),right:()=>adjust(.18,0,0),in:()=>adjust(0,0,.1),out:()=>adjust(0,0,-.1),
    reset:()=>{bounce=null;selectZone("all");schedule();}};
  document.getElementById("room-controls").addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(button && actions[button.dataset.action]) actions[button.dataset.action]();
  });
  canvas.addEventListener("keydown",e=>{
    const key={ArrowLeft:"left",ArrowRight:"right","+":"in","=":"in","-":"out",Home:"reset"}[e.key];
    if(key) {e.preventDefault(); actions[key]();}
    else if(e.key==="ArrowUp" || e.key==="ArrowDown") {e.preventDefault();adjust(0,e.key==="ArrowUp"?.07:-.07,0);}
  });
  if(typeof ResizeObserver==="function") new ResizeObserver(schedule).observe(viewport);
  else window.addEventListener("resize",schedule);
  document.querySelectorAll("[data-env]").forEach(b=>b.onclick=()=>interact(room.items.findIndex(o=>o.kind===b.dataset.env)));
  loadMonitorScreen(room,schedule);
  schedule();
})();
