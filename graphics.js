globalThis.roomGraphics=(viewport,room)=>{
  const layer=document.createElement("canvas");
  const gl=layer.getContext("webgl",{alpha:false,antialias:true,powerPreference:"high-performance"});
  if(!gl||!gl.getExtension("OES_element_index_uint"))return null;
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return null;
    return s;
  }
  const vs=shader(gl.VERTEX_SHADER,"attribute vec3 p,color,printUV;uniform vec2 size;varying mediump vec3 tint,art;void main(){gl_Position=vec4(p.x*2./size.x-1.,1.-p.y*2./size.y,-p.z/20.,1.);tint=color;art=printUV;}");
  const fs=shader(gl.FRAGMENT_SHADER,"precision mediump float;varying vec3 tint,art;uniform sampler2D grip,photo,deck,display;uniform vec4 loaded;uniform float light;void main(){vec3 c=tint;if(art.z>.5&&art.z<1.5&&loaded.x>.5)c=texture2D(grip,art.xy).rgb*light;else if(art.z>1.5&&art.z<2.5&&loaded.y>.5)c=texture2D(photo,art.xy).rgb*light;if(art.z>3.5&&loaded.w>.5)c=texture2D(display,art.xy).rgb;else if(art.z>2.5&&art.z<3.5&&loaded.z>.5)c=texture2D(deck,art.xy).rgb*light;gl_FragColor=vec4(c,1.);}");
  if(!vs||!fs)return null;
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);
  function attribute(name,type,normalized){
    const buf=gl.createBuffer(),loc=gl.getAttribLocation(program,name);
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,type,normalized,0,0);
    return buf;
  }
  const pos=attribute("p",gl.FLOAT,false),col=attribute("color",gl.UNSIGNED_BYTE,true);
  attribute("printUV",gl.FLOAT,false);gl.bufferData(gl.ARRAY_BUFFER,room.printUV,gl.STATIC_DRAW);
  const present=[0,0,0,0],bound=[],textures=["grip","photo","deck","display"].map((name,i)=>{
    gl.activeTexture(gl.TEXTURE0+i);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    gl.uniform1i(gl.getUniformLocation(program,name),i);return t;
  });
  const loaded=gl.getUniformLocation(program,"loaded"),light=gl.getUniformLocation(program,"light");
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,room.idx,gl.STATIC_DRAW);
  const size=gl.getUniformLocation(program,"size");let version=-1;
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  layer.style.pointerEvents="none";layer.setAttribute("aria-hidden","true");viewport.append(layer);
  return {layer,available:()=>!gl.isContextLost(),draw(vertices,w,h){
    if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;gl.viewport(0,0,w,h);}
    gl.uniform2f(size,w,h);gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
    textures.forEach((t,i)=>{if(bound[i]!==room.prints[i+1]&&room.prints[i+1]){
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
      const img=room.prints[i+1];gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,img.width,img.height,0,gl.RGBA,gl.UNSIGNED_BYTE,img.data);present[i]=1;bound[i]=img;
    }});
    present[3]=bound[3]&&!room.lightState?.sleep?1:0;gl.uniform4fv(loaded,present);gl.uniform1f(light,room.sky[0]===229?1:.78);
    if(version!==(room.colorVersion||0)){gl.bindBuffer(gl.ARRAY_BUFFER,col);gl.bufferData(gl.ARRAY_BUFFER,room.color,gl.DYNAMIC_DRAW);version=room.colorVersion||0;}
    gl.clearColor(...room.sky.map(x=>x/255),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,room.idx.length,gl.UNSIGNED_INT,0);
  }};
};
