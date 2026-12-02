globalThis.roomGraphics=(viewport,room)=>{
  const layer=document.createElement("canvas");
  const gl=layer.getContext("webgl",{alpha:false,antialias:true,powerPreference:"high-performance"});
  if(!gl||!gl.getExtension("OES_element_index_uint"))return null;
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return null;
    return s;
  }
  const vs=shader(gl.VERTEX_SHADER,"attribute vec3 p;attribute vec3 color;uniform vec2 size;varying vec3 tint;void main(){gl_Position=vec4(p.x*2./size.x-1.,1.-p.y*2./size.y,-p.z/20.,1.);tint=color;}");
  const fs=shader(gl.FRAGMENT_SHADER,"precision mediump float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}");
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
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,room.idx,gl.STATIC_DRAW);
  const size=gl.getUniformLocation(program,"size");let version=-1;
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  layer.style.pointerEvents="none";layer.setAttribute("aria-hidden","true");viewport.append(layer);
  return {layer,available:()=>!gl.isContextLost(),draw(vertices,w,h){
    if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;gl.viewport(0,0,w,h);}
    gl.uniform2f(size,w,h);gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
    if(version!==(room.colorVersion||0)){gl.bindBuffer(gl.ARRAY_BUFFER,col);gl.bufferData(gl.ARRAY_BUFFER,room.color,gl.DYNAMIC_DRAW);version=room.colorVersion||0;}
    gl.clearColor(...room.sky.map(x=>x/255),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,room.idx.length,gl.UNSIGNED_INT,0);
  }};
};
