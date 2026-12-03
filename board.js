(()=>{
  const T=globalThis.THREE||(typeof require==="function"&&require("./three.min.js"));
  const TAU=Math.PI*2;
  function create(){
    const root=new T.Group(), wheels=[];
    const pos=[],col=[],uv=[],indices=[],wood=[199,145,95];
    const material=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
    function grid(nx,ny,vertex,flip=false){
      const start=pos.length/3;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const [p,c]=vertex(i/nx,j/ny);pos.push(...p);col.push(...c.map(x=>x/255));uv.push(i/nx,j/ny);
        if(i&&j){const d=start+j*(nx+1)+i,b=d-nx-1,a=b-1,l=d-1;
          indices.push(...(flip?[a,b,d,a,d,l]:[a,d,b,a,l,d]));}
      }
    }
    function point(u,v,top){
      const x=(u-.5)*1.46,t=Math.max(0,(Math.abs(x)-.49)/.241);
      const z=(v-.5)*.40*Math.sqrt(Math.max(.012,1-t*t));
      return [x,.016+Math.pow(t,1.7)*.115+.022*(z/.2)**2-(top?0:.043),z];
    }
    grid(80,14,(u,v)=>[point(u,v,true),[227,124,165]]);
    const bottomStart=indices.length;
    grid(80,24,(u,v)=>[point(u,v,false),[127,155,123]],true);
    const bottomEnd=indices.length;
    for(const side of [0,1])grid(80,4,(u,v)=>{const p=point(u,side,false);p[1]+=.043*v;return [p,v===.5?[113,65,44]:wood];},side===0);
    for(const end of [0,1])grid(4,12,(u,v)=>{const p=point(end,v,false);p[1]+=.043*u;return [p,wood];},end===1);
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    const grip=material(0xffffff,0,.96),paint=material(0xffffff,0,.62);
    const edge=material(0xffffff);edge.vertexColors=true;
    g.addGroup(0,bottomStart,0);g.addGroup(bottomStart,bottomEnd-bottomStart,1);g.addGroup(bottomEnd,indices.length-bottomEnd,2);
    root.add(new T.Mesh(g,[grip,paint,edge]));
    function piece(geo,color,x,y,z,metal=0){
      const m=new T.Mesh(geo,material(color,metal));m.position.set(x,y,z);m.userData.rgb=[color>>16,(color>>8)&255,color&255];root.add(m);return m;
    }
    function cyl(x,y,z,r,len,color){const m=piece(new T.CylinderGeometry(r,r,len,20),color,x,y,z,.52);m.rotation.x=Math.PI/2;return m;}
    const axleY=-.105;
    // A narrow contact patch, rounded lips and a recessed bearing on both faces.
    const wheelProfile=[[.016,-.021],[.030,-.026],[.041,-.025],[.047,-.018],
      [.048,-.013],[.048,.013],[.047,.018],[.041,.025],[.030,.026],[.016,.021],[.016,-.021]];
    const wheelShape=new T.LatheGeometry(wheelProfile.map(([r,y])=>new T.Vector2(r,y)),32);
    for(const x of [-.445,.445]){
      piece(new T.BoxGeometry(.16,.034,.14),0xa9b3b5,x,-.048,0,.8);
      piece(new T.CylinderGeometry(.039,.052,.053,16),0x899093,x,-.079,0,.5);
      cyl(x,axleY,0,.022,.36,0xb8c7cb);
      for(const sign of [-1,1]){
        const z=sign*.175;wheels.push([x,axleY,z]);
        const wheel=piece(wheelShape,0xfbfaf7,x,axleY,z);
        wheel.rotation.x=Math.PI/2;wheel.userData.wheel=wheels.length-1;
        cyl(x,axleY,z+sign*.020,.016,.007,0x697176);
        cyl(x,axleY,z+sign*.024,.009,.005,0xb5b8b8);
        const mark=cyl(x+.035,axleY,z+sign*.026,.003,.0015,0x949799);
        mark.userData.wheel=wheels.length-1;
      }
      for(const dx of [-.052,.052])for(const z of [-.067,.067])piece(new T.CylinderGeometry(.012,.012,.012,8),0xc4cbcb,x+dx,.022,z,.75);
    }
    root.updateMatrixWorld(true);
    const local=[],norm=[],rgb=[],idx=[],wheelIds=[],printUV=[];
    const topVertices=new Set(indices.slice(0,bottomStart));
    const bottomVertices=new Set(indices.slice(bottomStart,bottomEnd));
    root.traverse(m=>{if(!m.isMesh)return;const geo=m.geometry,p=geo.attributes.position,n=geo.attributes.normal,c=geo.attributes.color,start=local.length/3;
      const v=new T.Vector3(),normalMatrix=new T.Matrix3().getNormalMatrix(m.matrixWorld);
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);local.push(v.x,v.y,v.z);
        v.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize();norm.push(v.x,v.y,v.z);
        rgb.push(...(c?[c.getX(i)*255,c.getY(i)*255,c.getZ(i)*255]:m.userData.rgb));wheelIds.push(m.userData.wheel??-1);
        if(geo===g&&(topVertices.has(i)||bottomVertices.has(i))){
          const top=topVertices.has(i),across=uv[2*i+1];
          const u=((top?0:384)+.5+383*(top?across:1-across))/768;
          const v=(.5+1279*(1-uv[2*i]))/1280;
          printUV.push(u,v,3);g.attributes.uv.setXY(i,u,v);
        }else printUV.push(0,0,0);
      }
      for(const i of geo.index?.array||Array.from({length:p.count},(_,i)=>i))idx.push(start+i);
    });
    const artReady=globalThis.deckArtwork?new Promise((resolve,reject)=>{
      const image=new Image();
      image.onerror=()=>reject(new Error("滑板图案加载失败"));
      image.onload=()=>{
        const sheet=document.createElement("canvas");sheet.width=image.width;sheet.height=image.height;
        const ctx=sheet.getContext("2d");ctx.drawImage(image,0,0);
        const pixels=ctx.getImageData(0,0,image.width,image.height);
        const texture=new T.CanvasTexture(sheet);texture.flipY=false;texture.colorSpace=T.SRGBColorSpace;
        grip.map=paint.map=texture;grip.needsUpdate=paint.needsUpdate=true;
        resolve(pixels);
      };image.src=globalThis.deckArtwork;
    }):null;
    return {root,artReady,local:new Float32Array(local),norm,rgb,idx,wheels,wheelIds,printUV:new Float32Array(printUV)};
  }
  const rest={x:.46,y:.72,z:-1.22,tilt:1.13,roll:1.0,yaw:.33,spin:0};
  function pose(model,p,out,offset=0){
    const ct=Math.cos(p.tilt),st=Math.sin(p.tilt),cr=Math.cos(p.roll),sr=Math.sin(p.roll),
      cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),cw=Math.cos(p.spin),sw=Math.sin(p.spin);
    for(let i=0;i<model.local.length;i+=3){
      let x=model.local[i],y=model.local[i+1],z=model.local[i+2];
      const w=model.wheels[model.wheelIds[i/3]];
      if(w){const dx=x-w[0],dy=y-w[1];x=w[0]+dx*cw-dy*sw;y=w[1]+dx*sw+dy*cw;}
      const h=y*cr-z*sr,d=y*sr+z*cr,b=x*ct-h*st;
      out[offset+i]=p.x+b*cy+d*sy;out[offset+i+1]=p.y+x*st+h*ct;out[offset+i+2]=p.z-b*sy+d*cy;
    }
  }
  globalThis.HaokoBoard={create,pose,rest};
  if(typeof module!=="undefined")module.exports=globalThis.HaokoBoard;
})();
