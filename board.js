(()=>{
  const T=globalThis.THREE||(typeof require==="function"&&require("./three.min.js"));
  const TAU=Math.PI*2;
  function ink(u,v){
    const diagonal=u+.28*v;
    if(Math.hypot((u-.245)*3.4,v-.5)<.28)return [197,241,53];
    if(u<.48&&Math.abs(v-(.77+.08*Math.sin(13*u)))<.017)return [236,232,225];
    if(Math.abs(diagonal-.55)<.019||Math.abs(diagonal-.80)<.013)return [236,232,225];
    if(diagonal>.55&&diagonal<.8)return [43,89,255];
    return Math.sin(10*u+5*v)>0?[37,40,48]:[59,61,65];
  }
  function create(){
    const root=new T.Group(), wheels=[];
    const pos=[],col=[],uv=[],indices=[],wood=[199,145,95];
    const texels=new Uint8Array(128*64*4);
    for(let j=0;j<64;j++)for(let i=0;i<128;i++)texels.set([...ink(i/127,j/63),255],4*(j*128+i));
    const graphic=new T.DataTexture(texels,128,64);graphic.needsUpdate=true;graphic.magFilter=T.LinearFilter;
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
    grid(80,14,(u,v)=>{
      const grit=32+12*(.5+.5*Math.sin(441*u+171*v)*Math.cos(264*v-41*u));
      const slash=u+.12*v;
      const pigment=slash>.66&&slash<.72?[43,89,255]:
        slash>.75&&slash<.78?[197,241,53]:[grit,grit+2,grit+4];
      return [point(u,v,true),pigment];
    });
    const bottomStart=indices.length;
    grid(80,24,(u,v)=>[point(u,v,false),ink(u,v)],true);
    const bottomEnd=indices.length;
    for(const side of [0,1])grid(80,4,(u,v)=>{const p=point(u,side,false);p[1]+=.043*v;return [p,v===.5?[113,65,44]:wood];},side===0);
    for(const end of [0,1])grid(4,12,(u,v)=>{const p=point(end,v,false);p[1]+=.043*u;return [p,wood];},end===1);
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    const grip=material(0xffffff,0,.98);grip.vertexColors=true;
    const paint=material(0xffffff,.05,.37);paint.map=graphic;
    g.addGroup(0,bottomStart,0);g.addGroup(bottomStart,bottomEnd-bottomStart,1);g.addGroup(bottomEnd,indices.length-bottomEnd,0);
    root.add(new T.Mesh(g,[grip,paint]));
    function piece(geo,color,x,y,z,metal=0){
      const m=new T.Mesh(geo,material(color,metal));m.position.set(x,y,z);m.userData.rgb=[color>>16,(color>>8)&255,color&255];root.add(m);return m;
    }
    function cyl(x,y,z,r,len,color){const m=piece(new T.CylinderGeometry(r,r,len,20),color,x,y,z,.52);m.rotation.x=Math.PI/2;return m;}
    for(const x of [-.445,.445]){
      piece(new T.BoxGeometry(.16,.034,.14),0xa9b3b5,x,-.048,0,.8);
      piece(new T.CylinderGeometry(.051,.067,.091,12),0xb99d78,x,-.098,0,.5);
      cyl(x,-.13,0,.035,.43,0xb8c7cb);
      for(const sign of [-1,1]){
        const z=sign*.196,pivot=[x,-.13,z];wheels.push(pivot);
        const wheel=cyl(x,-.13,z,.086,.086,0xece8e1);wheel.userData.wheel=wheels.length-1;
        cyl(x,-.13,z+sign*.046,.035,.015,0x717e81);
        for(let j=0;j<3;j++){
          const a=TAU*j/3;const marker=cyl(x+.054*Math.cos(a),-.13+.054*Math.sin(a),z+sign*.044,.012,.006,0x448888);
          marker.userData.wheel=wheels.length-1;
        }
      }
      for(const dx of [-.052,.052])for(const z of [-.067,.067])piece(new T.CylinderGeometry(.012,.012,.012,8),0xc4cbcb,x+dx,.022,z,.75);
    }
    root.updateMatrixWorld(true);
    const local=[],norm=[],rgb=[],idx=[],wheelIds=[],printUV=[];
    const bottomVertices=new Set(indices.slice(bottomStart,bottomEnd));
    root.traverse(m=>{if(!m.isMesh)return;const geo=m.geometry,p=geo.attributes.position,n=geo.attributes.normal,c=geo.attributes.color,start=local.length/3;
      const v=new T.Vector3(),normalMatrix=new T.Matrix3().getNormalMatrix(m.matrixWorld);
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);local.push(v.x,v.y,v.z);
        v.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize();norm.push(v.x,v.y,v.z);
        rgb.push(...(c?[c.getX(i)*255,c.getY(i)*255,c.getZ(i)*255]:m.userData.rgb));wheelIds.push(m.userData.wheel??-1);
        if(geo===g&&bottomVertices.has(i))printUV.push(uv[i*2],uv[i*2+1],3);else printUV.push(0,0,0);
      }
      for(const i of geo.index?.array||Array.from({length:p.count},(_,i)=>i))idx.push(start+i);
    });
    return {root,local:new Float32Array(local),norm,rgb,idx,wheels,wheelIds,printUV:new Float32Array(printUV),texture:{width:128,height:64,data:texels}};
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
