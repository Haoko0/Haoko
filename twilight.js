/* Orthographic PBR renderer. The room and its pick map use the same world coordinates. */
globalThis.makeTwilightRoom = function(viewport, room) {
  const T=THREE, A=RoomAddons, layer=document.createElement("canvas");
  let renderer;
  try { renderer=new T.WebGLRenderer({canvas:layer,antialias:true,alpha:false}); }
  catch { return null; }
  const world=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,60);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.06;
  const probe=new T.PMREMGenerator(renderer), studio=new A.RoomEnvironment(renderer);
  const env=probe.fromScene(studio,.045);
  world.environment=env.texture; studio.dispose(); probe.dispose();
  const ambient=new T.HemisphereLight(0xe6ebff,0xbeb5a3,1.5);
  const moon=new T.DirectionalLight(0xc7d9ff,2.35);
  moon.position.set(6.1,5,-8); moon.target.position.set(-1.9,.1,.8);
  moon.castShadow=true;
  Object.assign(moon.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:.1,far:24});
  moon.shadow.camera.updateProjectionMatrix();
  moon.shadow.mapSize.setScalar(matchMedia("(pointer:coarse)").matches?1024:2048);
  moon.shadow.normalBias=.012;moon.shadow.bias=-.00025;
  const lamp=new T.PointLight(0xff993e,3.8,4), monitor=new T.PointLight(0xffffff,.95,1.48,2);
  lamp.position.set(2.49,1.48,-1.94);monitor.position.set(1.44,1.51,-1.99);
  world.add(ambient,moon,moon.target,lamp,monitor);
  let seed=731;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function texture(w,h,paint,repeat=false){
    const c=document.createElement("canvas");c.width=w;c.height=h;paint(c.getContext("2d"),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
  }
  const wood=texture(512,256,(g,w,h)=>{
    g.fillStyle="#e8d7c7";g.fillRect(0,0,w,h);
    for(let i=0;i<780;i++){
      const y=random()*h,a=random()*6.28,k=random()*3;
      g.strokeStyle=random()>.5?"rgba(91,58,45,.065)":"rgba(255,247,222,.16)";
      g.lineWidth=.3+random()*.8;g.beginPath();
      for(let x=0;x<=w;x+=4){const v=y+Math.sin(x/w*Math.PI*2+a)*k+Math.sin(x/w*Math.PI*4+a)*.9;if(x)g.lineTo(x,v);else g.moveTo(x,v);}
      g.stroke();
    }
  },true);
  const weave=texture(128,128,(g,w,h)=>{
    g.fillStyle="#e6dfd9";g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){
      const cross=(x+y)%8===0;g.fillStyle=cross?"#fffaf1":"#c7c1bb";
      g.fillRect(x,y,cross?3:1,cross?1:3);
    }
  },true);
  function horizon(colors,stars){
    return texture(512,512,(g,w,h)=>{
      const ramp=g.createLinearGradient(0,0,0,h);
      colors.forEach((c,i)=>ramp.addColorStop(i/(colors.length-1),c));
      g.fillStyle=ramp;g.fillRect(0,0,w,h);
      for(let i=0;i<stars;i++){g.globalAlpha=.18+random()*.5;g.fillStyle="#f7e1cd";g.fillRect(random()*w,random()*h*.65,1+random(),1);}
      g.globalAlpha=1;
      for(let i=0;i<6500;i++){g.fillStyle=random()>.5?"#ffffff06":"#24172b08";g.fillRect(random()*w,random()*h,1,1);}
    });
  }
  const night=horizon(["#353943","#525965","#898d91","#b3afa8"],34);
  const day=horizon(["#818dac","#a9afbf","#e8bb9b"],0);
  const pane=horizon(["#333c56","#626c84","#9a9da7","#c5b5a5"],32);
  function tuftedCheck(dark){
    return texture(640,384,(g,w,h)=>{
      g.fillStyle="#ece8e1";g.fillRect(0,0,w,h);g.fillStyle=dark;
      for(let y=0;y<6;y++)for(let x=0;x<10;x++)
        if((x+y)%2===0)g.fillRect(x*64,y*64,64,64);
      for(let i=0;i<36000;i++){
        g.fillStyle=random()>.52?"#fffaef22":"#2324291c";
        g.fillRect(random()*w,random()*h,1.0,1+random()*2);
      }
    });
  }
  const charcoalCheck=tuftedCheck("#292b30"),blueCheck=tuftedCheck("#2b59ff");
  const peg=texture(64,64,(g,w,h)=>{
    g.fillStyle="#d4d3cf";g.fillRect(0,0,w,h);
    for(const [offset,color] of [[2,"#eeece4"],[0,"#34363b"]]){
      g.fillStyle=color;g.beginPath();g.arc(32,32+offset,7,0,Math.PI*2);g.fill();
    }
  },true);
  const twill=texture(128,256,(g,w,h)=>{
    g.fillStyle="#fff";g.fillRect(0,0,w,h);
    for(const y of [176,190]){g.fillStyle="#566479";g.fillRect(0,y,w,3);}
  },true);
  const cement=texture(128,128,(g,w,h)=>{
    g.fillStyle="#f4f3ef";g.fillRect(0,0,w,h);
    for(let i=0;i<4200;i++){g.fillStyle=random()>.5?"#fff8":"#514e4a15";g.fillRect(random()*w,random()*h,1,1);}
  },true);
  const linear=Array.from({length:256},(_,v)=>T.ColorManagement.toWorkingColorSpace(new T.Color(v/255,0,0),T.SRGBColorSpace).r);
  const pos=new T.BufferAttribute(room.pos.slice(),3),norm=new T.BufferAttribute(room.normals.slice(),3);
  const tint=new T.BufferAttribute(new Float32Array(room.pos.length),3);
  const uv=new T.BufferAttribute(new Float32Array(room.groups.length*2),2);
  const batches=new Map(), prints=[], materials=new Map();
  function material(key){
    if(materials.has(key))return materials.get(key);
    const opts={vertexColors:true,roughness:.80,envMapIntensity:.24};
    if(key==="wood")Object.assign(opts,{map:wood,roughness:.82,bumpMap:wood,bumpScale:.0015});
    if(key==="cloth")Object.assign(opts,{map:weave,roughness:.88,bumpMap:weave,bumpScale:.002});
    if(key==="cement")Object.assign(opts,{map:cement,roughness:.86,bumpMap:cement,bumpScale:.002});
    if(key==="pile")Object.assign(opts,{map:charcoalCheck,roughness:.88,bumpMap:weave,bumpScale:.002});
    if(key==="duvet")Object.assign(opts,{map:twill,roughness:.86});
    if(key==="peg")Object.assign(opts,{map:peg,bumpMap:peg,bumpScale:.002});
    if(["ceramic","wheel"].includes(key))Object.assign(opts,{clearcoat:.8,clearcoatRoughness:.19,roughness:.36,envMapIntensity:.48});
    if(key==="metal")Object.assign(opts,{metalness:.52,roughness:.75,envMapIntensity:.5});
    const m=key==="screen"?new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.05,roughness:.64,metalness:0,envMapIntensity:.02}):new T.MeshPhysicalMaterial(opts);
    if(key==="screen"){
      // The panel's spill illuminates nearby objects. Its own pixels are backlit.
      m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace("#include <aomap_fragment>",
          "#include <aomap_fragment>\nreflectedLight.directDiffuse *= 0.0; reflectedLight.directSpecular *= 0.0; reflectedLight.indirectDiffuse *= 0.06; reflectedLight.indirectSpecular *= 0.06;");
      };
    }
    if(key==="sky"){m.map=pane;m.emissiveMap=pane;m.emissive.setScalar(.48);}
    materials.set(key,m);return m;
  }
  const keys=[];
  for(let i=0;i<room.groups.length;i++){
    const j=i*3,k=room.items[room.groups[i]].kind,p=room.parts[i],art=room.printUV[j+2];
    let key="matte";
    if(art===4)key="screen";
    else if(art)key="print"+art;
    else if(p===6)key="sky";
    else if(p===3)key="matte";
    else if(p===5)key="shade";
    else if(k==="doll")key="ceramic";
    else if(k==="skateboard"&&room.boardModel.wheelIds[i-room.boardOffset/3]>=0)key="wheel";
    else if(p===10)key="peg";
    else if(p===11)key="pile";
    else if(p===12)key="duvet";
    else if(k==="wall")key="cement";
    else if(p===9)key="metal";
    else if(["quilt","pillow","rug","mat"].includes(k))key="cloth";
    else if(k==="floor"||k==="window")key="wood";
    keys.push(key);
    const [x,y,z]=room.pos.subarray(j,j+3),ny=Math.abs(room.normals[j+1]),nx=Math.abs(room.normals[j]);
    if(art)uv.setXY(i,room.printUV[j],art===4?1-room.printUV[j+1]:room.printUV[j+1]);
    else if(key==="sky")uv.setXY(i,(x+.09)/3.15,(y-1.31)/1.44);
    else if(key==="peg")uv.setXY(i,z*11,y*11);
    else if(key==="pile")uv.setXY(i,(x-.68)/3.04+.5,(z-.86)/1.80+.5);
    else if(key==="duvet")uv.setXY(i,x,(z-.999)/2.32+.5);
    else {const f=key==="cloth"?4:.95;uv.setXY(i,(ny>.55||nx<.6?x:z)*f,(ny>.55?z:y)*f);}
  }
  const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3();
  function boardNormals(p){
    const rot=new T.Matrix4().makeRotationY(p.yaw)
      .multiply(new T.Matrix4().makeRotationZ(p.tilt)).multiply(new T.Matrix4().makeRotationX(p.roll));
    const axis=new T.Vector3(0,0,1),v=new T.Vector3(),model=room.boardModel;
    for(let i=0;i<model.local.length;i+=3){
      v.fromArray(model.norm,i);
      if(model.wheelIds[i/3]>=0)v.applyAxisAngle(axis,p.spin);
      v.transformDirection(rot).toArray(norm.array,room.boardOffset+i);
    }
    norm.needsUpdate=true;
  }
  boardNormals(HaokoBoard.rest);
  for(let i=0;i<room.idx.length;i+=3){
    const a=room.idx[i],b=room.idx[i+1],c=room.idx[i+2],key=keys[a],kind=room.items[room.groups[a]].kind;
    if(kind==="cat")continue;
    const bucket=key+(kind==="doll"?"-doll":kind==="skateboard"?"-board":"");
    if(!batches.has(bucket))batches.set(bucket,{key,kind,idx:[]});
    v1.fromBufferAttribute(pos,a);v2.fromBufferAttribute(pos,b).sub(v1);v3.fromBufferAttribute(pos,c).sub(v1);
    const reverse=v2.cross(v3).dot(v1.fromBufferAttribute(norm,a))<0;
    batches.get(bucket).idx.push(a,reverse?c:b,reverse?b:c);
  }
  for(const batch of batches.values()){
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",pos);geo.setAttribute("normal",norm);geo.setAttribute("color",tint);geo.setAttribute("uv",uv);geo.setIndex(batch.idx);
    batch.mesh=new T.Mesh(geo,material(batch.key));batch.mesh.frustumCulled=false;
    batch.mesh.castShadow=batch.key!=="sky";batch.mesh.receiveShadow=true;world.add(batch.mesh);
  }
  world.add(room.cat.root);
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  const computerBounds=room.items.filter(o=>o.kind==="monitor"||o.kind==="tower")
    .map(o=>new T.Box3(new T.Vector3(...o.min),new T.Vector3(...o.max)));
  function computerHit(nx,ny){
    ray.setFromCamera(pointer.set(nx*2-1,1-ny*2),camera);
    if(!computerBounds.some(box=>ray.ray.intersectsBox(box)))return -1;
    const visible=[];
    for(const batch of batches.values())if(batch.mesh.visible)visible.push(batch.mesh);
    const hit=ray.intersectObjects(visible,false)[0];
    if(!hit)return -1;
    const id=room.groups[hit.face.a],kind=room.items[id].kind;
    return kind==="monitor"||kind==="tower"?id:-1;
  }
  function catHit(nx,ny){
    ray.setFromCamera(pointer.set(nx*2-1,1-ny*2),camera);
    const hits=ray.intersectObject(room.cat.root,true);
    if(!hits.length)return false;
    const target=hits[0].distance;ray.far=target-.002;
    try{for(const batch of batches.values())if(batch.mesh.visible&&ray.intersectObject(batch.mesh,false).length)return false;}
    finally{ray.far=Infinity;}
    return true;
  }
  let shadowTime=0;
  const hdr=renderer.extensions.has("EXT_color_buffer_float")&&renderer.capabilities.isWebGL2;
  const target=hdr?new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:Math.min(2,renderer.capabilities.maxSamples)}):null;
  const bloom=hdr?new A.UnrealBloomPass(new T.Vector2(1,1),.20,.34,1.04):null;
  const output=hdr?new A.OutputPass():null;if(output)output.renderToScreen=true;
  layer.style.pointerEvents="none";layer.setAttribute("aria-hidden","true");viewport.append(layer);
  const ripple=document.createElement("div");
  ripple.style.cssText="position:absolute;border:1px solid #dec9e5;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);display:none";
  viewport.append(ripple);
  let version=-1,boardVersion=-1,lastW=0,lastH=0,wasBouncing=false,lastHeld,keysLit=false;
  function updateColors(){
    const st=room.lightState;
    for(let i=0;i<keys.length;i++){
      const j=i*3,key=keys[i];
      for(let k=0;k<3;k++){
        const delta=room.color[j+k]-room.restColor[j+k];
        const value=key.startsWith("print")||key==="sky"||key==="pile"?255:key==="shade"?room.albedo[j+k]:key==="screen"?room.color[j+k]:
          Math.round(Math.max(0,Math.min(255,room.albedo[j+k]+delta*.68)));
        tint.array[j+k]=linear[value];
      }
    }
    tint.needsUpdate=true;
    const lightsOut=!st.warm&&!st.dusk;
    world.background=(st.dusk||lightsOut)?night:day;
    materials.get("sky").emissive.setScalar(lightsOut?.12:.48);
    materials.get("sky").color.setScalar(lightsOut?.46:1);
    materials.get("pile").map=st.blueRug?blueCheck:charcoalCheck;
    ambient.intensity=lightsOut?.56:st.dusk&&!st.warm?.86:st.dusk?1.46:1.75;moon.intensity=lightsOut?.62:st.dusk&&!st.warm?1.28:2.35;moon.color.setHex(st.dusk?0xc4d7ff:0xffdfbf);
    lamp.intensity=st.warm?2.35:0;
    materials.get("shade").emissive.setRGB(...(st.warm?[.84,.102,.018]:[0,0,0]));

  }
  const cursor=new T.Mesh(new T.PlaneGeometry(.024,.035),new T.MeshBasicMaterial({color:0x728090}));
  cursor.position.set(1.66,1.60,-2.144);world.add(cursor);
  let awake=false,bootStart=0;
  function draw(view,w,h,bounce,time){
    if(lastW!==w||lastH!==h){
      lastW=w;lastH=h;const dpr=renderer.getPixelRatio();
      renderer.setSize(w/dpr,h/dpr,false);target?.setSize(w,h);bloom?.setSize(Math.ceil(w*.5),Math.ceil(h*.5));
    }
    const changed=version!==room.colorVersion;
    if(changed||keysLit){version=room.colorVersion;updateColors();keysLit=false;}
    if(bounce&&["key","keyboard"].includes(room.items[view.picked].kind)){
      const amount=Math.max(0,1-time/.65)*.82;
      for(let i=0;i<keys.length;i++)if(view.affected[room.groups[i]]){
        for(let k=0;k<3;k++){const j=i*3+k;tint.array[j]+=(1-k*.12-tint.array[j])*amount;}
      }
      tint.needsUpdate=true;keysLit=true;
    }
    if(changed||bounce||wasBouncing){pos.array.set(room.pos);pos.needsUpdate=true;}
    const boardMoved=boardVersion!==(room.boardVersion||0);
    if(boardMoved){
      boardVersion=room.boardVersion||0;
      pos.array.set(room.pos.subarray(room.boardOffset,room.boardOffset+room.boardModel.local.length),room.boardOffset);
      pos.needsUpdate=true;boardNormals(room.boardPose||HaokoBoard.rest);
    }
    renderer.shadowMap.needsUpdate=!!(changed||bounce||wasBouncing||boardMoved||lastHeld!==view.held);lastHeld=view.held;
    wasBouncing=!!bounce;
    if(bounce&&view.squish){
      const obj=room.items[view.picked],s=view.squish,[cx,,cz]=obj.center,y0=obj.min[1];
      for(let i=0;i<keys.length;i++)if(view.affected[room.groups[i]]){
        const j=i*3,x=pos.array[j]-cx,y=pos.array[j+1]-y0,z=pos.array[j+2]-cz;
        if(["island","stone"].includes(obj.kind))pos.array[j+1]+=Math.abs(s)*(obj.kind==="stone"?1.5:.67);
        else if(["flower","bush","tree","shelf"].includes(obj.kind)){
          const a=s*1.1;
          pos.array[j]=cx+x*Math.cos(a)-y*Math.sin(a);pos.array[j+1]=y0+x*Math.sin(a)+y*Math.cos(a);
        }else if(obj.kind==="quilt")pos.array[j+1]+=.9*s*Math.cos(z*2.6);
        else if(["key","keyboard"].includes(obj.kind))pos.array[j+1]-=Math.abs(s)*.17;
        else{pos.array[j]+=x*s*.4;pos.array[j+1]-=y*s;pos.array[j+2]+=z*s*.4;}
      }
    }
    ripple.style.display="none";
    if(bounce&&room.items[view.picked].kind==="water"){
      const radius=(.018+time*.17)*Math.min(viewport.clientWidth,viewport.clientHeight);
      Object.assign(ripple.style,{display:"block",left:bounce.point[0]*100+"%",top:bounce.point[1]*100+"%",width:radius*2+"px",height:radius+"px",opacity:String(1-time/.74)});
    }
    for(let i=1;i<=3;i++)if(room.prints[i]&&!prints[i]){
      const img=room.prints[i],tex=new T.DataTexture(img.data,img.width,img.height);
      tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
      const m=materials.get("print"+i);if(m){m.map=tex;m.needsUpdate=true;}prints[i]=tex;
    }
    for(const b of batches.values())if(b.kind==="doll"||b.kind==="skateboard")b.mesh.visible=room.items[view.held]?.kind!==b.kind;
    const [x,y,z,fw,fh]=view.focus,scale=Math.min(w/fw,h/fh)*view.zoom,cp=Math.cos(view.pitch);
    Object.assign(camera,{left:-w/(2*scale),right:w/(2*scale),top:h/(2*scale),bottom:-h/(2*scale)});
    camera.position.set(x+20*Math.sin(view.yaw)*cp,y+20*Math.sin(view.pitch),z+20*Math.cos(view.yaw)*cp);
    camera.lookAt(x,y,z);camera.updateProjectionMatrix();
    const stamp=performance.now();
    if(stamp-shadowTime>(room.catActive?100:700)){renderer.shadowMap.needsUpdate=true;shadowTime=stamp;}
    const screen=materials.get("screen"),st=room.lightState;
    if(screen.map!==room.screenTexture&&room.screenTexture){
      screen.map=screen.emissiveMap=room.screenTexture;screen.needsUpdate=true;
    }
    if(!st.sleep&&!awake)bootStart=stamp;
    awake=!st.sleep;
    const progress=awake?Math.min(1,(stamp-bootStart)/360):0;
    const glow=progress*progress*(3-2*progress);
    screen.color.setScalar(.002+.998*glow);screen.emissiveIntensity=1.05*glow;
    monitor.intensity=glow*(st.warm?.84:1.35);cursor.visible=awake&&!!st.cursor;
    renderer.setRenderTarget(target);renderer.render(world,camera);
    if(hdr){bloom.render(renderer,null,target,0,false);output.render(renderer,null,target);}
    return awake&&progress<1;
  }
  return {physical:true,catHit,computerHit,layer,available:()=>!renderer.getContext().isContextLost(),draw};
};

globalThis.createGlazedViewer=function(canvas,model){
  const T=THREE;
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,antialias:true});}catch{return null;}
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20);
  const geometry=new T.BufferGeometry(),colors=new Float32Array(model.base.length),c=new T.Color();
  for(let i=0;i<colors.length;i+=3)c.setRGB(model.base[i]/255,model.base[i+1]/255,model.base[i+2]/255,T.SRGBColorSpace).toArray(colors,i);
  geometry.setAttribute("position",new T.BufferAttribute(model.pos,3));
  geometry.setAttribute("normal",new T.BufferAttribute(model.normal,3));
  geometry.setAttribute("color",new T.BufferAttribute(colors,3));
  geometry.setIndex(new T.BufferAttribute(model.idx,1));geometry.computeBoundingSphere();
  const sphere=geometry.boundingSphere,center=sphere.center;
  const material=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.8,clearcoatRoughness:.2,envMapIntensity:.45});
  scene.add(new T.Mesh(geometry,material));
  const envScene=new RoomAddons.RoomEnvironment(renderer),factory=new T.PMREMGenerator(renderer);
  scene.environment=factory.fromScene(envScene,.04).texture;factory.dispose();envScene.dispose();
  scene.add(new T.HemisphereLight(0xf5e9ff,0xb5968a,1.6));
  const key=new T.DirectionalLight(0xffddba,2.2);key.position.set(-2,4,3);scene.add(key);
  scene.background=new T.Color(0xeae0da);renderer.toneMapping=T.ACESFilmicToneMapping;
  return {draw(w,h,view){
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const radius=sphere.radius/view.zoom,aspect=w/h;
    const half=radius/Math.min(1,aspect);
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    const pitch=Math.max(-1.5707,Math.min(1.5707,view.pitch)),cp=Math.cos(pitch);
    camera.position.set(Math.sin(view.yaw)*cp,Math.sin(pitch),Math.cos(view.yaw)*cp).multiplyScalar(5).add(center);
    camera.lookAt(center);camera.updateProjectionMatrix();renderer.render(scene,camera);
  }};
};
