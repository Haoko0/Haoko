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
  const backdrop = [229, 246, 239];

  function buildRoom() {
    const surfaces = [], blockers = [];
    let group=0;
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
        surfaces.push({id,vertices,indices,group});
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
      surfaces.push({id:surfaces.length,vertices,indices,group});
    }
    const oak="dba17e", paleOak="e9be91", walnut="bd896d", linen="fff2dd";
    function timber(center,size,color,options={}) {
      box(center,size,color,{radius:.012,...options});
    }
    // Loft an uneven oval shoreline through rings of sand and soft grass.
    function island() {
      const vertices=[],indices=[],count=80;
      const rings=[
        [.025,-.82,"dac3a0"],[.89,-.82,"e4c193"],[.982,-.72,"ecc99a"],
        [1,-.61,"f8dcb0"],[.991,-.54,"f6dcad"],[.966,-.49,"dcce93"],
        [.955,-.405,"aaca9b"],[.938,-.311,"b8d8a4"],[.88,-.29,"c6dfa9"],[.015,-.29,"c6dfa9"]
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
      surfaces.push({id:surfaces.length,vertices,indices,group:0});
    }
    island();
    // Three short stepping stones lead from the lawn to the open side.
    for(const [x,z,w] of [[1.10,3.11,.60],[1.30,3.44,.54],[1.51,3.78,.44]])
      puff([x,-.261,z],[w,.12,.28],"e6cab0");
    function bush(x,z,k) {
      puff([x,-.10,z],[.83*k,.59*k,.69*k],"92c49b");
      puff([x-.30*k,-.13,z+.09*k],[.55*k,.43*k,.50*k],"aed29c");
    }
    bush(-4.06,-.76,1.04); bush(3.81,-1.13,.99); bush(-2.31,3.13,.61);
    // A round fruit tree grows beside the house.
    box([4.03,.12,-1.51],[.205,.89,.21],"c59974",{radius:.09});
    puff([4.03,.94,-1.51],[.96,1.13,.91],"9bc99a");
    puff([3.81,.82,-1.53],[.62,.66,.63],"a7d19d");
    for(const [x,y,z] of [[4.24,1.08,-1.14],[3.83,.81,-1.14],[4.33,.78,-1.31]])
      puff([x,y,z],[.17,.18,.16],"f2ae91");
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
    for(const [x,z,col] of [[-1.84,3.24,"fff0cd"],[-1.56,3.48,"edb0a8"],[-1.22,3.25,"fff0cd"],
      [3.91,.35,"ffc4b7"],[4.17,.06,"fff1c6"],[-4.04,1.24,"ffdfa8"]]) blossom(x,z,col);
    // A pastel lagoon is suggested by soft, irregular tide lines.
    for(const [x,z,w] of [[-2.1,4.42,.85],[-2.5,4.55,.38],[3.72,3.79,.64],
      [4.01,3.66,.37],[5.35,.95,.63],[-5.23,1.55,.49]]) {
      puff([x,-.79,z],[w,.018,.12],"c1dfd0");
    }
    // Cutaway walls, staggered oak boards, and warm white skirting.
    box([0,-.18,0],[7.42,.36,5.83],"ddb29b",{radius:.165});
    box([0,-.077,0],[7.31,.14,5.70],"efc396",{radius:.06});
    const planks=["e1bfa2","e5c6aa","eacbb0","e3c0a1","e6c5a7"];
    for(let row=0;row<15;row++) {
      let start=-3.6, index=0;
      while(start<3.599) {
        const end=Math.min(3.6,start+(index===0 ? [1.15,2.4,.7][row%3] : 2.55));
        box([(start+end)/2,.002,-2.78+(row+.5)*5.56/15],
          [end-start-.012,.018,5.56/15-.009],planks[(row*2+index*3)%5],{step:.21});
        start=end; index++;
      }
    }
    box([0,1.46,-2.82],[7.36,2.92,.21],"f3d8c5",{step:.19,radius:.10});
    box([-3.61,1.46,0],[.21,2.92,5.72],"fae6b9",{step:.19,radius:.10});
    box([0,.092,-2.684],[7.09,.18,.105],"e8bda3",{radius:.045});
    box([-3.474,.092,0],[.12,.18,5.48],"edc89f",{radius:.05});

    // Recessed window, blue daylight, timber mullions and a projecting sill.
    box([-3.485,1.91,.22],[.10,1.44,2.06],"d4a884",{radius:.048});
    box([-3.423,1.91,.22],[.022,1.23,1.85],"c5d6cf",{step:.08,
      texture:(p,axis,sign,base)=>{
        const hill=-.21+.085*Math.cos(p[2]*4)+.021*Math.sin(p[2]*9);
        if(p[1]<hill) return p[1]<hill-.13 ? [166,180,157] : [183,195,176];
        return base.map((v,i)=>v+(p[1]+.3)*[12,12,17][i]);
      }
    });
    for(const z of [-.73,.22,1.17]) timber([-3.403,1.91,z],[.095,1.36,.069],"fff0d3",{radius:.032});
    for(const y of [1.25,1.84,2.57]) timber([-3.399,y,.22],[.098,.075,1.99],"fff0d3",{radius:.035});
    timber([-3.39,1.23,.22],[.32,.10,2.13],"e1af87",{radius:.048});

    // Wardrobe at the back left, with two framed doors and dark brass pulls.
    group=1;
    for(const x of [-3.17,-2.05]) puff([x,.105,-1.88],[.27,.25,.26],"cf9b81");
    timber([-2.61,1.22,-2.17],[1.71,2.23,.90],"d49f97",{shade:true,radius:.14});
    for(const x of [-3.017,-2.203]) {
      timber([x,1.22,-1.70],[.789,2.01,.16],"eeb9b0",{radius:.075});
      timber([x,1.22,-1.633],[.678,1.89,.09],"f1c4b8",{radius:.042});
    }
    for(const x of [-2.73,-2.49]) puff([x,1.17,-1.55],[.14,.14,.11],"fff0b9");
    // A shallow scalloped trim, like the edge of a biscuit tin.
    for(let i=0;i<7;i++) puff([-3.27+i*.22,2.16,-1.635],[.26,.17,.11],"f7d2c4");

    // Bed below the window. The blue-and-ivory bands continue down both sides.
    group=2;
    const bx=-2.28, bz=.7;
    for(const x of [bx-.77,bx+.77]) for(const z of [bz-1.17,bz+1.17])
      puff([x,.14,z],[.265,.27,.26],"d39d81");
    timber([bx,.32,bz],[2.01,.36,2.97],"deb08d",{shade:true,radius:.145});
    timber([bx,.64,-.77],[2.02,.91,.22],"e7b58e",{shade:true,radius:.106});
    for(let i=0;i<3;i++) puff([bx+(i-1)*.57,1.0,-.77],[.85,i===1?.79:.58,.23],"e7b58e");
    box([bx,.502,bz],[1.91,.3,2.84],"f7e9de",{radius:.14,shade:true});
    const stripeColors=["80afd1","fff5e6","9abedc","fff4df"].map(rgb);
    const bandWidth=2.30/8;
    const seams=Array.from({length:7},(_,i)=>(i+1)*bandWidth-1.15)
      .flatMap(z=>[z-.001,z+.001]);
    box([bx,.676,.999],[1.985,.36,2.30],"e7e7df",{
      radius:.168,shade:true,seams,step:.16,
      texture:([x,y,z])=>stripeColors[clamp(Math.floor((z+1.15)/bandWidth),0,7)%4]
    });
    box([bx,.793,-.10],[1.95,.195,.26],"cbdfed",{radius:.091});
    for(const x of [bx-.43,bx+.43]) puff([x,.744,-.48],[.88,.31,.53],linen);
    // One sleepy butter-yellow cushion with two round ears.
    puff([bx,.97,-.45],[.63,.49,.28],"f4cc82");
    for(const side of [-1,1]) {
      puff([bx+side*.236,1.166,-.46],[.19,.18,.17],"eac282");
      puff([bx+side*.109,.994,-.315],[.048,.052,.032],"694e47");
      puff([bx+side*.158,.947,-.324],[.079,.039,.03],"e9a99e");
    }
    puff([bx,.944,-.309],[.078,.054,.035],"846354");

    // The unobstructed central wall is reserved for the skateboard and griptape.
    // A small shelf below it is sized for a ceramic figure.
    group=0;
    timber([-.84,.99,-2.54],[1.32,.12,.34],"dfaf93",{shade:true,radius:.057});
    for(const x of [-1.33,-.35]) timber([x,.91,-2.61],[.045,.12,.15],oak);

    // Desk and gaming PC.
    group=3;
    const dx=1.65,dz=-1.99;
    for(const x of [dx-1.15,dx+1.15]) for(const z of [dz-.42,dz+.42])
      timber([x,.484,z],[.16,.925,.16],"dcaf88",{shade:true,radius:.07});
    timber([dx,.857,dz-.40],[2.37,.13,.085],oak);
    timber([dx,.961,dz],[2.57,.18,1.09],"ecc499",{radius:.08,shade:true});
    box([1.49,1.071,-1.94],[1.36,.029,.57],"a7bbaf",{radius:.013});
    group=4;
    box([1.44,1.078,-2.197],[.43,.036,.23],"535554",{radius:.016});
    box([1.44,1.24,-2.23],[.079,.32,.07],"4c5051");
    box([1.44,1.56,-2.243],[1.39,.84,.164],"9bb8ad",{radius:.077,shade:true});
    box([1.44,1.564,-2.154],[1.263,.693,.016],"818f9b",{radius:.007,step:.045,
      texture:(p,axis,sign,base)=>{
        const ridge1=-.02+.084*Math.sin(p[0]*5+.8)+.035*Math.cos(p[0]*12);
        const ridge2=-.15+.065*Math.sin(p[0]*7-1.1);
        if(p[1]<ridge2) return [70,89,88];
        if(p[1]<ridge1) return [117,139,136];
        if(Math.hypot(p[0]-.32,p[1]-.15)<.067) return [249,215,160];
        return [202+p[1]*20,183+p[1]*20,158+p[1]*31];
      }});
    box([1.39,1.09,-1.82],[.76,.036,.238],"414747",{radius:.013});
    for(let row=0;row<4;row++) for(let k=0;k<(row===3?8:13);k++) {
      const wide=row===3&&k===3;
      const offset=(row===3&&k>3)?.24:0;
      box([1.067+k*.052+offset+(wide?.12:0),1.112,-1.894+row*.047],
        [wide?.279:.044,.013,.032],row===0?"84918e":"788481");
    }
    box([1.985,1.113,-1.80],[.109,.073,.168],"dfd8c9",{radius:.033});
    box([2.62,.463,-2.01],[.449,.864,.71],"99afa6",{radius:.089,shade:true});
    box([2.62,.461,-1.658],[.349,.706,.046],"b6c7b7",{radius:.021});
    for(let i=0;i<6;i++) box([2.62,.29+i*.055,-1.628],[.195,.015,.015],"81998e",{radius:.007});
    puff([2.69,.71,-1.626],[.046,.046,.027],"fadd9f");
    // A little mushroom reading lamp, in apricot and strawberry milk.
    group=3;
    puff([2.52,1.104,-2.11],[.32,.097,.30],"f3c2a3");
    puff([2.52,1.27,-2.11],[.16,.35,.15],"f2dfbf");
    puff([2.52,1.461,-2.11],[.50,.31,.47],"eea6a5");
    for(const [x,y,z] of [[2.42,1.549,-1.964],[2.62,1.528,-1.947],[2.53,1.597,-2.1]])
      puff([x,y,z],[.072,.04,.065],"ffddc8");

    // Tucked-in chair, with a muted olive upholstered seat and shaped back.
    group=5;
    const cx=1.34,cz=-.86;
    for(const x of [cx-.25,cx+.25]) for(const z of [cz-.22,cz+.22])
      timber([x,.258,z],[.105,.50,.105],oak,{radius:.044,shade:true});
    box([cx,.51,cz],[.75,.192,.68],"a5c9b8",{radius:.091,shade:true});
    for(const x of [cx-.255,cx+.255]) timber([x,.783,cz+.243],[.057,.54,.061],oak);
    puff([cx,.974,cz+.247],[.78,.42,.18],"a6cbbb");

    // A woven, pale rug anchors the otherwise clear floor.
    group=0;
    // A daisy-shaped tufted rug, with a custard centre.
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      puff([.24+.70*Math.cos(a),.047,.91+.55*Math.sin(a)],[.94,.075,.80],"ffefd3");
    }
    puff([.24,.061,.91],[1.33,.09,1.02],"fff0d9");
    puff([.24,.101,.91],[.81,.075,.67],"f0c66f");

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
    const vertices=[], colors=[], indices=[], groups=[];
    for(const surface of surfaces) {
      const start=vertices.length/3;
      for(const {pos,n,base} of surface.vertices) {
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
        vertices.push(...pos);
        groups.push(surface.group);
        colors.push(...base.map((v,k)=>clamp(v*light+[2,1,-1][k]*diffuse,0,255)));
      }
      for(const i of surface.indices) indices.push(start+i);
    }
    return {pos:new Float32Array(vertices), color:new Uint8Array(colors), idx:new Uint32Array(indices),groups:new Uint8Array(groups)};
  }

  const anchors=[[0,0,0],[-2.61,0,-2.17],[-2.28,0,.7],[1.65,0,-1.99],[1.6,1.05,-2.16],[1.34,0,-.86]];
  function project(scene,w,h,view) {
    const c=Math.cos(view.yaw),s=Math.sin(view.yaw),ct=Math.cos(view.pitch),st=Math.sin(view.pitch);
    const right=[c,0,-s], up=[-s*st,ct,-c*st], depth=[s*ct,st,c*ct];
    const pos=scene.pos, projected=new Float32Array(pos.length);
    let left=Infinity,rightEdge=-Infinity,top=-Infinity,bottom=Infinity;
    for(let i=0;i<pos.length;i+=3) {
      let x=pos[i],y=pos[i+1],z=pos[i+2];
      if(view.squish && view.picked===scene.groups[i/3]) {
        const [ox,oy,oz]=anchors[view.picked],amount=view.squish;
        x=ox+(x-ox)*(1+amount*.42); y=oy+(y-oy)*(1-amount); z=oz+(z-oz)*(1+amount*.42);
      }
      const u=x*right[0]+z*right[2],v=x*up[0]+y*up[1]+z*up[2];
      projected[i]=u; projected[i+1]=v; projected[i+2]=x*depth[0]+y*depth[1]+z*depth[2];
      left=Math.min(left,u); rightEdge=Math.max(rightEdge,u); top=Math.max(top,v); bottom=Math.min(bottom,v);
    }
    const scale=Math.min(.94*w/(rightEdge-left),.93*h/(top-bottom))*view.zoom;
    for(let i=0;i<pos.length;i+=3) {
      projected[i]=(projected[i]-(left+rightEdge)/2)*scale+w/2;
      projected[i+1]=h/2-(projected[i+1]-(top+bottom)/2)*scale;
    }
    return projected;
  }

  // Depth-buffered triangle rasterizer, also used for the no-script cover image.
  // Rendering only on interaction keeps an idle page still and power efficient.
  function render(scene,width,height,view=initial,hitMap=null) {
    const xy=project(scene,width,height,view), colors=scene.color, ids=scene.idx;
    const pixels=new Uint8ClampedArray(width*height*4), buffer=new Float32Array(width*height);
    buffer.fill(-Infinity);
    new Uint32Array(pixels.buffer).fill((255<<24)|(backdrop[2]<<16)|(backdrop[1]<<8)|backdrop[0]);
    for(let t=0;t<ids.length;t+=3) {
      const a=ids[t]*3,b=ids[t+1]*3,c=ids[t+2]*3;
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
          for(let ch=0;ch<3;ch++) pixels[k*4+ch]=colors[a+ch]+s*(colors[b+ch]-colors[a+ch])+q*(colors[c+ch]-colors[a+ch]);
        }
      }
    }
    return pixels;
  }
  if(typeof module!=="undefined" && module.exports) {
    module.exports={buildRoom,render,project,initial};
    return;
  }
  const canvas=document.querySelector("#scene"), viewport=canvas.parentElement;
  const ctx=canvas.getContext("2d",{alpha:false});
  if(!ctx) return;
  const room=buildRoom(), view={...initial};
  let pending=false, drag=null, bounce=null, hitMap;
  function draw(now) {
    pending=false;
    const rect=viewport.getBoundingClientRect();
    if(!rect.width||!rect.height) return;
    if(bounce) {
      const time=(now-bounce.start)/1000;
      view.squish=.18*Math.exp(-5.8*time)*Math.sin(16*time);
      if(time>.73) { bounce=null; view.squish=0; }
    }
    const moving=drag||bounce;
    const ratio=Math.min(window.devicePixelRatio||1.25,moving ? 1 : 2,(moving ? 720 : 1430)/rect.width);
    const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);
    if(canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
    const image=ctx.createImageData(w,h);
    hitMap=new Uint8Array(w*h);
    image.data.set(render(room,w,h,view,hitMap));
    ctx.putImageData(image,0,0);
    viewport.classList.add("ready");
    document.getElementById("room-controls").hidden=false;
    if(bounce) schedule();
  }
  function schedule() { if(!pending) { pending=true; requestAnimationFrame(draw); } }
  function adjust(yaw,pitch,zoom) {
    view.yaw=clamp(view.yaw+yaw,.06,1.44);
    view.pitch=clamp(view.pitch+pitch,.25,.95);
    view.zoom=clamp(view.zoom+zoom,.88,1.38);
    schedule();
  }
  canvas.addEventListener("pointerdown",e=>{
    if(drag || e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!drag || e.pointerId!==drag.id) return;
    if(!drag.moved && Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<4) return;
    drag.moved=true;
    adjust((drag.x-e.clientX)*.007,(e.clientY-drag.y)*.005,0);
    drag.x=e.clientX; drag.y=e.clientY;
  });
  function end(e) {
    if(!drag || drag.id!==e.pointerId) return;
    if(!drag.moved && e.type==="pointerup" && hitMap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const rect=viewport.getBoundingClientRect();
      const px=Math.floor((e.clientX-rect.left)*canvas.width/rect.width);
      const py=Math.floor((e.clientY-rect.top)*canvas.height/rect.height);
      const picked=hitMap[py*canvas.width+px];
      if(picked) {view.picked=picked; bounce={start:performance.now()};}
    }
    drag=null; schedule();
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"]) canvas.addEventListener(event,end);
  const actions={left:()=>adjust(-.18,0,0),right:()=>adjust(.18,0,0),in:()=>adjust(0,0,.1),out:()=>adjust(0,0,-.1),
    reset:()=>{bounce=null;Object.assign(view,initial,{squish:0});schedule();}};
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
  schedule();
})();
