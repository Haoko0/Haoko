(()=>{
  const T=globalThis.THREE||(typeof require==="function"&&require("./three.min.js"));
  const ivory=0xf5f0e7,ink=0x252423,pink=0xdfa5a1;
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  function furMaps(){
    if(typeof document==="undefined")return {};
    const sheet=document.createElement("canvas");sheet.width=sheet.height=256;
    const depth=sheet.cloneNode(),g=sheet.getContext("2d"),b=depth.getContext("2d");
    g.fillStyle="#efeeeb";b.fillStyle="#888";g.fillRect(0,0,256,256);b.fillRect(0,0,256,256);
    let seed=703;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<8900;i++){
      const x=random()*256,y=random()*256,l=2+random()*8,dx=l*(.45+.38*Math.cos(y/256*2*Math.PI)),dark=random()<.45;
      g.strokeStyle=dark?"#79757235":"#fffffa90";b.strokeStyle=dark?"#39393983":"#eeeeee8a";
      for(const ctx of [g,b]){
        ctx.lineWidth=.55+random()*.38;ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+dx*.6,y+l*.3,x+dx,y+l);ctx.stroke();
      }
    }
    function repeat(c){const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,2);return tex;}
    const map=repeat(sheet);map.colorSpace=T.SRGBColorSpace;return {map,bumpMap:repeat(depth),bumpScale:.0012};
  }
  function create(x,y,z){
    const meshes=[],materials=new Map(),ball=new T.SphereGeometry(1,18,12);
    const root=new T.Group();root.position.set(x,y,z);root.rotation.y=1.48;
    function joint(parent,x,y,z){
      const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
    }
    function shape(parent,geometry,color,x,y,z,sx,sy,sz,eye=false){
      const key=color+"/"+eye;
      if(!materials.has(key))materials.set(key,new T.MeshPhysicalMaterial({color,roughness:eye?.05:.88,clearcoat:eye?1:0,clearcoatRoughness:.04,envMapIntensity:eye?.7:.19}));
      const m=new T.Mesh(geometry,materials.get(key));m.castShadow=m.receiveShadow=true;
      m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);meshes.push(m);return m;
    }
    const oval=(parent,color,x,y,z,sx,sy,sz,eye=false)=>shape(parent,ball,color,x,y,z,sx,sy,sz,eye);
    const roll=joint(root,0,.162,0),body=joint(roll,0,-.017,-.03),head=joint(roll,0,.119,.336);
    function coat(parent,x,y,z,sx,sy,sz,pattern,warp){
      const geo=new T.SphereGeometry(1,64,40);
      const p=geo.attributes.position,colors=[],white=new T.Color(ivory),black=new T.Color(ink),tint=new T.Color();
      for(let i=0;i<p.count;i++){
        const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),a=pattern(px,py,pz);
        if(warp)p.setXYZ(i,...warp(px,py,pz));
        tint.copy(white).lerp(black,smooth(.5+a*18));colors.push(tint.r,tint.g,tint.b);
      }
      geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      if(warp)geo.computeVertexNormals();
      const m=shape(parent,geo,0xffffff,x,y,z,sx,sy,sz);
      m.material=m.material.clone();m.material.vertexColors=true;
    }
    coat(body,0,0,-.032,.167,.158,.421,
      (x,y,z)=>Math.max(Math.min(y-.03+.18*x,.84-(x+.32*z)**2*1.46-(z+.32)**2*1.77),
        .22-(x-.3)**2-(z-.48)**2*2-Math.max(0,.38-y),
        .18-(x+.84)**2-(z+.40)**2*2.1-(y-.32)**2*1.15+.026*Math.sin(12*z+9*y)),
      (x,y,z)=>[x*(.92-.12*Math.cos(z*4)+.12*Math.exp(-((z-.56)**2)/.09))+.14*(1-z*z),y*(.95-.07*z)+.12*Math.cos(z*3)+.23*z,z]);
    oval(body,ivory,0,.056,.245,.115,.133,.163).rotation.x=-.32;
    coat(head,0,.018,.012,.146,.133,.149,
      (x,y,z)=>Math.min(y+.12+.19*x,Math.abs(x+.12*y-.085)-(.39-.33*y)+Math.max(0,-z)*.58+.045*Math.sin(9*y+7*z)),
      (x,y,z)=>[x*(1+.12*y-.10*z),y,z+.10*Math.max(0,-y)]);
    const triangle=new T.Shape();triangle.moveTo(-.66,0);triangle.quadraticCurveTo(-.81,.03,-.73,.18);
    triangle.lineTo(-.16,1.44);triangle.quadraticCurveTo(0,1.67,.14,1.44);triangle.lineTo(.68,.19);
    triangle.quadraticCurveTo(.8,-.025,.56,-.04);triangle.closePath();
    const earMesh=new T.ExtrudeGeometry(triangle,{depth:.31,bevelEnabled:true,bevelSegments:3,steps:1,bevelThickness:.13,bevelSize:.12,curveSegments:8});
    const ears=[],legs=[];
    for(const side of [-1,1]){
      const e=joint(head,side*.090,.108,-.027);ears.push(e);
      shape(e,earMesh,side<0?ink:0x35312e,0,0,0,.064,.079,.081);
      shape(e,earMesh,pink,0,.010,.031,.042,.057,.031);
      const orbit=joint(head,side*.069,.053,.135);orbit.rotation.y=side*.36;orbit.rotation.z=side*.12;
      oval(orbit,0x39312c,0,0,0,.032,.019,.011);
      oval(orbit,0xbaad6a,0,.001,.005,.028,.016,.011,true);
      oval(orbit,0x191c17,0,.001,.016,.0042,.014,.0025,true);
      oval(orbit,0xfffae8,-.008,.007,.016,.0035,.0035,.0015);
      oval(head,ivory,side*.030,-.022,.145,.041,.030,.052);
      for(let j=0;j<4;j++){
        const line=new T.QuadraticBezierCurve3(new T.Vector3(side*.043,-.018-j*.005,.176),
          new T.Vector3(side*(.112+j*.008),-.003-j*.010,.194),
          new T.Vector3(side*(.183+j*.012),.007-j*.025,.167+j*.005));
        shape(head,new T.TubeGeometry(line,6,.00095,4,false),0xd9d4c9,0,0,0,1,1,1);
      }
      for(const front of [false,true]){
        const paw=joint(roll,side*(front?.089:.118),-.095,front?.17:-.224);
        legs.push(paw);
        if(!front)oval(paw,side<0?ivory:ink,0,.052,-.014,.083,.103,.135).rotation.x=.19;
        const reach=front?.197:.123;
        oval(paw,ivory,0,-.018,reach*.5,.042,.042,reach*.65).rotation.x=.065;
        oval(paw,ivory,0,-.035,reach,.048,.032,.060);
        oval(paw,pink,0,-.064,reach-.002,.022,.007,.027);
        for(let j=-1;j<=1;j++)oval(paw,pink,j*.017,-.059,reach+.035-.005*Math.abs(j),.008,.006,.012);
      }
    }
    oval(head,pink,0,-.009,.191,.021,.012,.013);
    const jaw=joint(head,0,-.042,.124);
    oval(jaw,0x6b4542,0,0,.029,.029,.009,.030);
    oval(jaw,ivory,0,-.009,.024,.034,.017,.037);
    const tail=joint(body,.036,.002,-.367),tip=joint(tail,.098,.005,-.139),end=joint(tip,.132,.006,.007);
    function tailSection(node,points,radius,color){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      shape(node,new T.TubeGeometry(curve,12,radius,10,false),color,0,0,0,1,1,1);
    }
    tailSection(tail,[[0,0,0],[.017,-.008,-.069],[.057,0,-.116],[.098,.005,-.139]],.031,ink);
    tailSection(tip,[[0,0,0],[.040,.002,-.013],[.097,.005,-.012],[.132,.006,.007]],.027,0x34302c);
    tailSection(end,[[0,0,0],[.050,.003,.036],[.070,.007,.087],[.065,.012,.139]],.022,ink);
    oval(end,ink,.065,.012,.139,.021,.021,.024);
    const byJoint=new Map(),fur=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.88,envMapIntensity:.19,...furMaps()});
    for(const m of meshes){
      if(m.material.clearcoat)continue;
      const list=byJoint.get(m.parent)||[];list.push(m);byJoint.set(m.parent,list);
    }
    for(const [parent,list] of byJoint){
      const positions=[],normals=[],colors=[],uv=[],indices=[],v=new T.Vector3(),n=new T.Matrix3();
      for(const m of list){
        m.updateMatrix();n.getNormalMatrix(m.matrix);
        const g=m.geometry,p=g.attributes.position,c=g.attributes.color,offset=positions.length/3;
        for(let i=0;i<p.count;i++){
          positions.push(...v.fromBufferAttribute(p,i).applyMatrix4(m.matrix).toArray());
          normals.push(...v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(n).normalize().toArray());
          uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));
          colors.push(...(c?[c.getX(i),c.getY(i),c.getZ(i)]:m.material.color.toArray()));
        }
        if(g.index){for(const i of g.index.array)indices.push(offset+i);}
        else for(let i=0;i<p.count;i++)indices.push(offset+i);
        parent.remove(m);
      }
      const g=new T.BufferGeometry();
      for(const [key,data] of [["position",positions],["normal",normals],["color",colors]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      g.setIndex(indices);
      g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      const m=new T.Mesh(g,fur);m.castShadow=m.receiveShadow=true;parent.add(m);
    }
    meshes.length=0;root.traverse(m=>{if(m.isMesh)meshes.push(m);});
    let action=-1,start=0;
    const durations=[1.25,3.55,1.99],labels=["喵~ ♪","🐾 ✨","💢 哈！"];
    function react(now){
      if(action>=0&&now-start<durations[action])return null;
      action=Math.floor(Math.random()*3);start=now;return {type:action,text:labels[action]};
    }
    function pose(now,cameraYaw=.75){
      const t=now-start;if(action>=0&&t>=durations[action])action=-1;
      const meow=action===0?Math.sin(Math.PI*t/durations[0])**2:0;
      const flip=action===1?smooth(t/.65)*(1-smooth((t-2.76)/.79)):0;
      const hiss=action===2?smooth(t/.13)*(1-smooth((t-1.63)/.36)):0;
      const breath=Math.sin(now*2.05)*.008;
      roll.rotation.z=flip*Math.PI;roll.position.y=.162+flip*.174;
      body.scale.set(1+hiss*.10,1+breath+hiss*.37,1-hiss*.07);
      body.position.y=-.017+breath*.20+hiss*.062;
      head.position.y=.119+breath*.17+meow*.048+hiss*.023-flip*.039;
      head.rotation.x=-meow*.39+hiss*.10;head.rotation.y=-.35+meow*Math.max(-.75,Math.min(.75,cameraYaw-root.rotation.y+.35));
      jaw.rotation.x=.43*meow+.23*hiss;
      ears.forEach((e,i)=>{
        const side=i?1:-1,phase=(now+i*.18)%6.8;
        const twitch=phase<.30?Math.sin(phase/.30*Math.PI*2)*.14:0;
        e.rotation.z=side*(-.24-hiss*.99+meow*.17-flip*.38+twitch);e.rotation.x=meow*.25;
      });
      tail.rotation.set(.05+hiss*1.15,.10*Math.sin(now*.8),.09+hiss*.72);tail.scale.set(1+hiss*.22,1+hiss*.32,1+hiss*.06);
      const swish=.2+.8*Math.max(0,Math.cos(now*.44));
      tip.rotation.y=swish*.23*Math.sin(now*1.3-.42);end.rotation.y=swish*.31*Math.sin(now*1.3-.8);
      legs.forEach((paw,i)=>{
        const beat=Math.max(0,Math.min(1,(t-.7)/1.55));
        const kick=Math.sin(beat*4*Math.PI+(i%2)*Math.PI)*Math.sin(beat*Math.PI);
        paw.rotation.x=flip*(.28+.62*kick);
        paw.position.y=-.095-flip*(.032+.035*kick);
      });
      root.updateMatrixWorld(true);return action>=0;
    }
    pose(0);
    // Use actual posed vertices (including tucked paws), not an axis-aligned box estimate.
    let lowest=Infinity;const foot=new T.Vector3();
    for(const m of meshes){const attr=m.geometry.attributes.position;
      for(let i=0;i<attr.count;i++)lowest=Math.min(lowest,foot.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld).y);
    }
    const restingY=root.position.y+y-.014-lowest;
    function followQuilt(lift,slope){root.position.y=restingY+lift;root.rotation.x=-Math.atan(slope);root.updateMatrixWorld(true);}
    followQuilt(0,0);
    const surfaces=[],v=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3(),c=new T.Color();
    for(const m of meshes){
      const g=m.geometry,p=g.attributes.position,base=g.attributes.color,vertices=[];
      normalMatrix.getNormalMatrix(m.matrixWorld);
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
        n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(normalMatrix).normalize();
        (base?c.fromBufferAttribute(base,i):c.copy(m.material.color)).convertLinearToSRGB();
        vertices.push({pos:v.toArray(),n:n.toArray(),base:[c.r*255,c.g*255,c.b*255]});
      }
      surfaces.push({vertices,indices:g.index?.array||Array.from({length:p.count},(_,i)=>i)});
    }
    function bake(out,offset){
      for(const m of meshes){const p=m.geometry.attributes.position;
        for(let i=0;i<p.count;i++,offset+=3)v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(out,offset);
      }
    }
    function anchor(out){return head.localToWorld(out.set(0,.31,0));}
    return {root,surfaces,bake,pose,react,anchor,followQuilt};
  }
  function sound(type){
    const button=document.getElementById("music");
    if(button.getAttribute("aria-pressed")!=="true")return;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{
      const ctx=sound.ctx??=new AC();ctx.resume().catch(()=>{});
      const t=ctx.currentTime,d=[.59,1.38,.36][type],amp=ctx.createGain(),filter=ctx.createBiquadFilter();
      const voice=type===2?ctx.createBufferSource():ctx.createOscillator();
      if(type===2){
        const buf=ctx.createBuffer(1,Math.ceil(d*ctx.sampleRate),ctx.sampleRate),data=buf.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        voice.buffer=buf;filter.type="bandpass";filter.frequency.setValueAtTime(4100,t);filter.frequency.exponentialRampToValueAtTime(2250,t+d);filter.Q.value=.78;
      }else{
        voice.type=type===0?"sawtooth":"triangle";filter.type="lowpass";
        voice.frequency.setValueAtTime(type===0?440:48,t);
        if(type===0){voice.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(7),Float32Array.of(0,1,.39,.23,.14,.07,.025)));voice.frequency.exponentialRampToValueAtTime(760,t+.21);voice.frequency.exponentialRampToValueAtTime(348,t+d);filter.frequency.setValueAtTime(1220,t);filter.frequency.exponentialRampToValueAtTime(2350,t+.18);filter.frequency.exponentialRampToValueAtTime(970,t+d);filter.Q.value=1.15;}
        else filter.frequency.value=165;
      }
      const curve=Float32Array.from({length:128},(_,i)=>{
        const u=i/127,env=Math.min(1,u*12,(1-u)*5);
        return env*(type===0?.073:type===2?.042:.14*(.55+.45*Math.sin(u*d*25*2*Math.PI)));
      });
      amp.gain.setValueCurveAtTime(curve,t,d);voice.connect(filter).connect(amp).connect(ctx.destination);
      const mute=()=>{if(button.getAttribute("aria-pressed")!=="true")amp.disconnect();};
      const watch=new MutationObserver(mute);watch.observe(button,{attributes:true,attributeFilter:["aria-pressed"]});
      voice.onended=()=>{watch.disconnect();voice.disconnect();filter.disconnect();amp.disconnect();};
      voice.start(t);voice.stop(t+d);
    }catch{/* Audio is optional on browsers with restricted playback. */}
  }
  globalThis.HaokoCat={create,sound};
  if(typeof module!=="undefined")module.exports=globalThis.HaokoCat;
})();
