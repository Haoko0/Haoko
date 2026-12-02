// Parametric study of the painted ceramic keepsake. Front is +Z, the base is Y=0.
(() => {
  "use strict";
  const pi=Math.PI, tau=2*pi;
  const unit=v=>{const d=Math.hypot(...v)||1;return v.map(n=>n/d);};
  const signedPower=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k);
  const palette={pink:[237,148,175],foot:[239,141,168],purple:[144,75,144],gold:[224,151,64],
    lime:[190,224,57],white:[238,232,218],blue:[156,211,220],ink:[42,34,43]};

  function create(detailed=true) {
    const positions=[],normals=[],pigments=[],indices=[];
    function patch(nu,nv,point,paint,reverse=false) {
      const start=positions.length/3;
      if(!detailed){nu=Math.max(4,Math.ceil(nu*.48));nv=Math.max(2,Math.ceil(nv*.48));}
      for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
        const u=i/nu,v=j/nv,p=point(u,v),e=.00004;
        const du0=point(Math.max(0,u-e),v),du1=point(Math.min(1,u+e),v);
        const dv0=point(u,Math.max(0,v-e)),dv1=point(u,Math.min(1,v+e));
        const du=du1.map((n,k)=>n-du0[k]),dv=dv1.map((n,k)=>n-dv0[k]);
        let normal=unit([du[1]*dv[2]-du[2]*dv[1],du[2]*dv[0]-du[0]*dv[2],du[0]*dv[1]-du[1]*dv[0]]);
        if(reverse) normal=normal.map(n=>-n);
        const col=typeof paint==="function"?paint(u,v,p):paint;
        const grain=Math.sin(91*p[0]+10*p[1])*Math.sin(83*p[1]+13*p[2])*.85
          +1.05*Math.sin(24*p[2]-11*p[1]+4*p[0]);
        positions.push(...p);normals.push(...normal);
        pigments.push(...col.map(n=>Math.min(255,Math.max(0,n+grain))));
        if(i&&j){
          const d=start+j*(nu+1)+i,l=d-1,b=d-nu-1,a=b-1;
          if(reverse) indices.push(a,d,b,a,l,d); else indices.push(a,b,d,a,d,l);
        }
      }
    }
    function rounded(c,r,col,shape=1,transform=p=>p,nu=50,nv=34) {
      patch(nu,nv,(u,v)=>{
        const a=tau*u,b=pi*(v-.5)*.99999,h=signedPower(Math.cos(b),shape);
        const p=[r[0]*h*signedPower(Math.sin(a),shape),r[1]*signedPower(Math.sin(b),shape),
          r[2]*h*signedPower(Math.cos(a),shape)];
        return transform(p).map((n,k)=>c[k]+n);
      },col);
    }
    // Turned clay foot, including the inset underside and the circular centre recess.
    const profile=[[.0001,.102],[.133,.102],[.155,.095],[.17,.042],[.188,.027],
      [.215,.032],[.229,.050],[.75,.053],[.782,.010],[.819,0],[.853,.012],
      [.90,.047],[.958,.11],[.994,.22],[1,.34],[.975,.47],[.914,.568],
      [.80,.635],[.60,.662],[.22,.672],[.0001,.672]];
    function rimRadius(r,y,a){
      return r*(1+Math.min(1,r**4)*(.010+.022*Math.exp(-((y-.13)**2)/.022))*Math.cos(8*a+.32));
    }
    for(let k=0;k<profile.length-1;k++){
      const [r0,y0]=profile[k],[r1,y1]=profile[k+1];
      const start=positions.length/3;
      patch(112,4,(u,v)=>{
        const a=tau*u,y=y0+(y1-y0)*v,r=rimRadius(r0+(r1-r0)*v,y,a);
        return [r*Math.sin(a),y,r*.91*Math.cos(a)];
      },(u,v,p)=>{
        if(k<=10) return palette.white;
        return palette.lime;
      });
      // Blend the lathe-profile tangents across rings so the base has a ceramic curve.
      const columns=(detailed?112:54)+1,rows=detailed?4:2;
      for(let j=0;j<=rows;j++) for(let i=0;i<columns;i++){
        const a=tau*i/(columns-1),v=j/rows;
        const prev=profile[Math.max(0,k-1)],next=profile[Math.min(profile.length-1,k+2)];
        const dr=(r1-prev[0])*(1-v)+(next[0]-r0)*v;
        const dy=(y1-prev[1])*(1-v)+(next[1]-y0)*v;
        const n=unit([dy*Math.sin(a),-dr,dy*Math.cos(a)/.91]);
        const index=(start+j*columns+i)*3;
        normals[index]=n[0]; normals[index+1]=n[1]; normals[index+2]=n[2];
      }
    }
    function baseSurface(a,y,offset=0) {
      let i=11;while(i<17 && profile[i+1][1]<y)i++;
      const [r0,y0]=profile[i],[r1,y1]=profile[i+1];
      const r=rimRadius(r0+(r1-r0)*(y-y0)/(y1-y0),y,a)+offset;
      return [r*Math.sin(a),y,r*.91*Math.cos(a)];
    }
    function badge(surface,cx,cy,rx,ry,paint,shape=()=>1,raise=.004) {
      patch(44,5,(u,v)=>{
        const a=tau*u,r=(1-.9999*v)*shape(a);
        return surface(cx+rx*r*Math.cos(a),cy+ry*r*Math.sin(a),raise+.002*v);
      },paint);
    }
    for(let i=0;i<8;i++){
      const middle=(tau*i-.32)/8;
      patch(28,8,(u,v)=>{
        const a=middle+(u-.5)*.43,y=.049+v*(.016+.16*Math.sin(pi*u)**.65);
        return baseSurface(a,y,.006);
      },(u,v)=>v>.90?[143,181,183]:palette.blue);
    }
    for(let i=0;i<13;i++){
      const a=.31+i*tau/13,y=.34+.089*Math.sin(i*2.6);
      if(i%3===1) badge(baseSurface,a,y,.064,.068,[239,195,53],t=>.72+.26*Math.cos(5*t-1.55),.009);
      else {
        const lean=.037*Math.sin(i*1.84+.4);
        badge((angle,yy,d)=>baseSurface(angle+lean*(yy-y)/.069,yy,d),a,y,.018,.071,
          [231,144,44],t=>1+.07*Math.cos(3*t),.006);
      }
    }
    const head=[0,1.325,.015],rx=.795,ry=.801,rz=.722;
    rounded(head,[rx,ry,rz],palette.pink,1,p=>p,80,54);
    const face=(x,y,offset)=>[x,y,head[2]+rz*Math.sqrt(Math.max(.003,1-(x/rx)**2-((y-head[1])/ry)**2))+offset];
    for(const side of [-1,1]) {
      rounded([side*.727,1.23,.003],[.216,.268,.245],palette.pink,1,
        ([x,y,z])=>[x+side*y*.18,y,z]);
      rounded([side*.536,.695,.387],[.272,.175,.351],palette.foot,.82,
        ([x,y,z])=>[x+side*z*.32,y-side*x*.18,z]);
      const x=side*.256,y=1.392+(side<0?.012:-.011);
      const onFace=(xx,yy,d)=>face(xx-side*(yy-y)*.06,yy,d);
      const brush=a=>1+.014*Math.sin(5*a+.9*side)+.009*Math.cos(9*a);
      badge(onFace,x,y,.138,.337,palette.ink,brush,.006);
      badge(onFace,x+.004,y+.128,.108,.179,[242,239,222],brush,.014);
      badge(onFace,x+.002,y-.182,.092,.070,[33,123,178],
        a=>1+.09*Math.sin(a),.014);
      badge(face,side*.547,1.182,.079,.026,[231,142,164],()=>1,.003);
    }
    patch(38,4,(u,v)=>{
      const t=u*2-1,y=1.023+.049*t*t+(v-.5)*(.014+.009*Math.sin(pi*u));
      return face(.148*t,y,.010);
    },palette.ink);
    // Small painted flourishes visible on the top and sides in the reference views.
    const scalp=(x,z,offset)=>[x,head[1]+ry*Math.sqrt(Math.max(.003,1-(x/rx)**2-((z-head[2])/rz)**2))+offset,z];
    badge((x,z,d)=>scalp(x,-z,d),-.494,.125,.062,.055,[246,189,61],a=>.74+.27*Math.cos(5*a),.004);
    patch(23,3,(u,v)=>scalp(.49+.070*u,-.126+.018*Math.sin(u*tau*1.5)+(v-.5)*.022,.005),[55,142,132],true);
    // Pinched, fluted loops widen away from the knot; the two tails hang down the back.
    for(const side of [-1,1]){
      rounded([side*.431,2.029,-.346],[.394,.318,.212],palette.purple,.64,([x,y,z])=>{
        const outward=(side*x/.394+1)*.5;
        const flare=.43+.69*outward;
        const folds=.057*(1-outward*.77)*Math.cos(y/.318*7);
        return [x,y*flare+.069*(outward-.5),z*(.69+.31*outward)+folds-.055*outward];
      },68,40);
      rounded([side*.251,1.55,-.584],[.179,.403,.102],[133,69,135],.72,([x,y,z])=>
        [x-side*y*.31,y,z+.115*y/.403+.029*Math.cos(x/.179*5)],50,32);
    }
    rounded([0,2.07,-.352],[.137,.171,.219],palette.gold,.53);
    // The pale-edged horizontal slot sits on the back of the bow.
    rounded([0,1.982,-.582],[.252,.042,.025],[204,174,158],.51);
    rounded([0,1.985,-.608],[.217,.022,.012],[84,64,74],.54);
    const pos=new Float32Array(positions),normal=new Float32Array(normals),base=new Uint8Array(pigments);
    return {pos,normal,base,idx:new Uint32Array(indices),color:base.slice(),
      groups:new Uint8Array(pos.length/3),sky:[250,243,236]};
  }
  function light(mesh,yaw,pitch) {
    const eye=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
    const key=unit([-.45*Math.cos(yaw)-.82*Math.sin(yaw)*Math.sin(pitch)+.70*eye[0],
      .82*Math.cos(pitch)+.70*eye[1],.45*Math.sin(yaw)-.82*Math.cos(yaw)*Math.sin(pitch)+.70*eye[2]]);
    const half=unit(key.map((k,i)=>k+eye[i]));
    for(let i=0;i<mesh.normal.length;i+=3){
      const x=mesh.normal[i],y=mesh.normal[i+1],z=mesh.normal[i+2];
      const diffuse=Math.max(0,x*key[0]+y*key[1]+z*key[2]);
      const gloss=23*Math.max(0,x*half[0]+y*half[1]+z*half[2])**26;
      const brightness=.76+.27*diffuse+.052*y;
      for(let k=0;k<3;k++)mesh.color[i+k]=Math.min(255,mesh.base[i+k]*brightness+gloss);
    }
  }
  const ceramic={create,light};
  if(typeof module!=="undefined"&&module.exports) module.exports=ceramic;
  else globalThis.HaokoCeramic=ceramic;
})();
