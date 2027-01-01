// Same geometry, shaders and camera for Babylon.js and stand-alone WebGL.
const vs=`
precision highp float;
attribute vec3 position;
attribute vec3 tint;
attribute vec2 uv;
uniform vec4 eye;
uniform vec4 lens;
uniform vec4 place;
uniform vec4 playShift;
varying vec3 paint;
varying vec2 letter;
varying vec3 location;
varying vec3 delta;
void main(){
 vec3 w=vec3(cos(place.w)*position.x+sin(place.w)*position.z,position.y,-sin(place.w)*position.x+cos(place.w)*position.z)+place.xyz;
 location=w;
 vec3 v=w-eye.xyz;
 delta=v;
 float d=v.x*sin(eye.w)+v.z*cos(eye.w);
 float f=d*cos(lens.x)+v.y*sin(lens.x);
 float y=-d*sin(lens.x)+v.y*cos(lens.x);
 gl_Position=vec4((v.x*cos(eye.w)-v.z*sin(eye.w))*lens.y/lens.z,y*lens.y,(1.+.118/(lens.w+220.))*f-.118,f);
 gl_Position.xy+=playShift.xy*f;
 // The sky must stay behind distant landmarks beyond the old sky cube.
 if(tint.r>2.)gl_Position.z=.999999*f;
 paint=tint;letter=uv;
}`
// Perspective depth loses millimetre offsets by Main & Stone. Keep the
// original clip planes and interpolation, but store log2(view metres) per
// fragment. gl_FragCoord.w is interpolated reciprocal view depth. Computing
// the log at vertices instead would bend depth across long walls and roads.
// 16 octaves from 2^-4.25 to 2^11.75 cover the .059–2220 m frustum with
// room for the sky. The mapping stays fixed as draw distance changes.
function cityDepth(webgl2,extension){
 if(webgl2)return '#define CITY_DEPTH gl_FragDepth\n'
 return extension?'#extension GL_EXT_frag_depth : enable\n#define CITY_DEPTH gl_FragDepthEXT\n':''
}
const fs=`
precision highp float;
varying vec3 paint;
varying vec2 letter;
varying vec3 location;
varying vec3 delta;
uniform vec4 lens;
uniform sampler2D page;
uniform vec4 sun;
uniform vec4 reveal;
uniform vec4 rideAxis;
uniform float wallAlpha;
float elmPool(vec2 p,vec2 center,vec2 reach){
 vec2 r=(p-center)/reach;
 return 1.-smoothstep(.0,1.,dot(r,r));
}
float hash2(vec2 x){return fract(sin(dot(x,vec2(17.213,71.619)))*4401.395);}
// Screen-door alpha coverage is order-independent, so objects between the
// camera and the avatar remain visible without writing depth over every pixel.
// All layers share the same stable 4x4 Bayer threshold. About 75% of pixels
// remain open at the centre of the reveal; no fading beyond the player.
${cityLighting}
float coverageThreshold(vec2 pix){
 vec2 p=mod(floor(pix),4.);
 vec2 lo=mod(p,2.),hi=floor(p/2.);
 float a=2.*lo.x+3.*lo.y-4.*lo.x*lo.y;
 float b=2.*hi.x+3.*hi.y-4.*hi.x*hi.y;
 return (4.*a+b+.5)/16.;
}
void main(){
 vec3 n=vec3(0.,1.,0.);
 #ifdef CITY_NORMALS
 vec3 face=cross(dFdx(location),dFdy(location));
 if(dot(face,face)>1.e-18)n=normalize(face);
 if(dot(n,delta)>0.)n=-n;
 #else
 if(location.y>.19)n=normalize(vec3(-delta.x,.001,-delta.z));
 #endif
 // While riding, open a sightline through foreground scenery only.
 // The occupied body is submitted separately with its own face opacity.
 if(reveal.w>1.5 && location.y>reveal.w-2.+.08){
  // Closest point on the protected segment to this view ray. A plan
  // view alone used to erase whole strips of wires, signs and canopy.
  vec3 rayDir=normalize(delta);
  vec3 centre=vec3(reveal.x,rideAxis.w,reveal.y)-(location-delta);
  vec3 axis=rideAxis.xyz;
  vec3 across=axis-rayDir*dot(axis,rayDir);
  float h=clamp(-dot(centre,across)/max(.00001,dot(across,across)),-1.,1.);
  vec3 target=centre+axis*h;
  float depth=dot(rayDir,target);
  if(depth>length(delta)+.025){
   float miss=length(target-depth*rayDir);
   float inner=rideAxis.y==0. ? min(2.1,.82*reveal.z) : .82*reveal.z;
   float opacity=smoothstep(inner,reveal.z,miss);
   if(coverageThreshold(gl_FragCoord.xy)>opacity)discard;
  }
 }else if(reveal.w>.5 && reveal.w<1.5 && location.y>.17){
  vec2 eyeXZ=(location-delta).xz;
  vec2 line=reveal.xy-eyeXZ;
  float l2=dot(line,line);
  if(l2>.01){
   vec2 relative=location.xz-eyeXZ;
   float u=dot(relative,line)/l2;
   if(u>=-.04 && u<1.){
    float separation=length(relative-clamp(u,0.,1.)*line);
    float width=mix(.46,.90,clamp(u,0.,1.));
    float fade=(1.-smoothstep(width-.23,width,separation))*reveal.z;
    // Never discard the whole prop. Use smooth edge coverage and stable depth.
    if(coverageThreshold(gl_FragCoord.xy)<.80*fade)discard;
   }
  }
 }
 vec3 ray=normalize(delta);
 float d=length(delta);
 float groundRange=length(delta.xz);
 if(paint.r<=2. && groundRange>lens.w)discard;
 float day=sun.x;
 float warm=sun.y;
 float glow=pow(max(dot(ray,solarDir.xyz),0.),9.);
 float up=smoothstep(-.02,.66,ray.y);
 vec3 horizon=mix(vec3(.082,.125,.197),mix(vec3(1.,.9,.727),vec3(1.,.76,.52),warm),day);
 vec3 zenith=mix(vec3(.015,.037,.09),mix(vec3(.22,.535,.697),vec3(.247,.476,.639),warm),day);
 vec3 air=mix(horizon,zenith,up)+day*glow*vec3(.24,.173,.092);
 if(paint.r>2.)air=skyColor(air,ray,glow);
 // Project the Pegasus neon onto nearby rooftop equipment only.
 vec3 neon=vec3(${coord(0,728.4,38.9).toFixed(3)},123.444,${coord(1,38.9,728.4).toFixed(3)})-location;
 vec3 col=paint;
 float windowPane=0.;
 vec2 room=vec2(.5);
 if(letter.x>=0.)col=texture2D(page,letter).rgb;
 // Texture coordinates on the two street grids.
 vec2 wall=vec2(location.x+location.z,location.y);
 if(letter.x< -8.){
  // Procedural bay instances use the same grid at every detail distance.
  vec2 grid=vec2(-10.-letter.x,mod(letter.y,100.));
  float kind=floor(letter.y/100.);
  vec2 local=abs(fract(grid)-.5);
  vec2 span=vec2(kind==1.?.241:kind==3.?.406:.332,kind==3.?.382:.338);
  vec2 edge=local-span;
  float rim=max(edge.x,edge.y);
  if(rim>.055)discard;
  float k=hash2(floor(grid)+floor(location.xz*.017));
  float fade=1.-smoothstep(29.,112.,d);
  if(rim>0.)col*=rim<.027?.59:1.094;
  else{
    windowPane=1.;room=fract(grid);
    float v=fract(grid.y);
    col=mix(vec3(.165,.217,.246),vec3(.33,.389,.41),k*.77+v*.16);
    col*=.89+.11*step(.065,span.x-local.x)*step(.08,span.y-local.y);
    if(k>.69&&v>.95-k*.354)col=mix(col,vec3(.69,.576,.434),.76);
    else if(k>.46)col+=vec3(.79,.504,.216)*(1.-day);
    float vertical=kind==3.?abs(fract(grid.x*4.)-.5):kind==2.?min(local.x,abs(local.x-.18)):local.x;
    if(vertical<(kind==3.?.058:.017)||abs(v-.568)<.016||kind==3.&&abs(v-.32)<.02)col=mix(col,paint*1.16,fade);
    if(v<.187)col*=.71;
  }
 }else if(letter.x< -4.5){
  // Metal and cut stone receive their response in surfaceLight.
 }else if(letter.x< -3.5){
  vec2 cob=location.xz*vec2(3.88,7.78);
  cob.x+=.5*mod(floor(cob.y),2.);
  vec2 seam=abs(fract(cob)-.5);
  float detail=1.-smoothstep(4.,18.,d);
  col*=1.+detail*(.077*(hash2(floor(cob))-.5)-.117*smoothstep(.429,.483,max(seam.x,seam.y)));
 }else if(letter.x< -2.5){
  windowPane=1.;room=fract(wall/vec2(2.5,3.24));
  col*=.72+.32*smoothstep(.1,.56,fract(location.y/3.24+.068));
  col+=vec3(.052,.068,.084)*smoothstep(.87,.91,fract(wall.x*.6+wall.y*.77));
 }else if(letter.x< -1.5){
  vec2 bricks=wall*vec2(4.03,11.3);
  bricks.x+=.5*mod(floor(bricks.y),2.);
  vec2 edges=abs(fract(bricks)-.5);
  float fade=1.-smoothstep(8.,26.,d);
  float mortar=smoothstep(.42,.49,max(edges.x,edges.y));
  col*=.943+.12*hash2(floor(bricks))*fade;
  col=mix(col,vec3(.81,.707,.599),.52*mortar*fade);
 }
 vec3 light=mix(vec3(.242,.323,.49),vec3(1.09,1.033,.934),day);
 light+=warm*day*vec3(.061,-.02,-.08);
 float lamps=letter.y< -7.?0.:smoothstep(.784,.95,col.r)*smoothstep(.73,.91,col.g);
 // Perspective interpolation can move a constant material tag a few ulps.
 if(abs(letter.x+6.)<.01||abs(letter.x+5.)<.01||windowPane>.5)lamps=0.;
 vec3 res=col*light;
 if(paint.r<2.&&letter.y>=-9.)res=surfaceLight(col,n,ray,d,air,windowPane,room);
 vec2 cell=abs(mod(vec2(${shadeAxis(0)},${shadeAxis(1)})+44.,88.)-44.);
 // Curb shadows belong to the surveyed Downtown grid alone.
 if(location.x< -96.||location.x>1390.||location.z< -339.||location.z>270.)cell=vec2(0.);
 if(location.y<.177){
  float tile=fract((location.x+location.z*.81)*.085);
  res*=1.-.10*smoothstep(10.3,12.,min(cell.x,cell.y));
  res+=.018*tile;
 } else {
  res+=lamps*(1.-day)*vec3(.76,.47,.123);
  if(location.y>105.&&paint.r<2.)res+=vec3(.59,.028,.007)*(1.-day)*exp(-dot(neon,neon)*.012);
  if((location.y>4.8||letter.y>=2.) && letter.x< -2.5 && letter.x> -3.5){
    // A window with explicit occupancy keeps its arch and lower panes in sync.
    bool lit=letter.y>=0. ? letter.y>.5 : fract(sin(dot(floor(location*.313),vec3(3.,13.,37.)))*939.15)>.62;
    if(lit)res+=vec3(.76,.45,.112)*(1.-day)*(letter.y==3.?.54:letter.y==4.?1.22:1.);
  }
 }
 float m=min(cell.x,cell.y);
 if(location.y<.177 && m>7.7 && m<12.)res*=1.-.28*smoothstep(10.4,11.61,m)*day;
 if(location.y>.2 && location.y<3.04 && m>11.7 && m<12.07)res*=.74+.18*(1.-smoothstep(1.9,2.99,location.y));
 if(location.x>12. && location.x<24.75 && location.z>12. && location.z<23.92 && location.y<4.25){
  float pool=length(mod(location.xz-vec2(.4,.3),vec2(4.,3.82))-vec2(2.,1.91));
  res=mix(res,col*vec3(1.093,.977,.819)*(.985-.17*smoothstep(.6,2.54,pool)),.87);
 }
 if(day<.94){
  if(location.y>150.44 && abs(location.x-978.6)<.32 && abs(location.z-44.65)<.32)res=mix(res,vec3(1.,.12,.035),1.-day);
  // Interior pools behind the recessed storefront windows, and a lit clock dial.
  if(location.x>956. && location.x<995. && location.z>11. && location.z<73. && location.y<3.788){
   res=mix(res,col*vec3(1.11,.926,.692),.86*(1.-day));
  }
  if(location.x>971. && location.x<986. && location.z>37. && location.z<52. && location.y>107.4 && location.y<116.9 && paint.r>.955 && paint.g>.85 && paint.b<.81){
   res=mix(res,vec3(1.,.787,.452),.95*(1.-day));
  }
  if(letter.x>=0. && col.r>.75 && col.g>.6)res+=vec3(.53,.32,.089)*(1.-day);
 }
 float mist=weather.y*(.0014*warm+.003*weather.x);
 // Extend the atmospheric falloff with the view, retaining depth on long streets.
 float airDistance=d*min(1.,235./lens.w);
 float haze=1.-exp(-(.0023+mist)*max(airDistance-6.,0.)-.000018*airDistance*airDistance);
 res=mix(res,air,haze*(1.-.69*smoothstep(16.,88.,location.y)));
 // Incandescent bill faces and lamps. Warm spill fades at the canopy ends.
 // Interpolated UV tags can differ by an ulp on long, oblique quads.
 if(abs(letter.x+7.25)<.01)res=mix(res,col*vec3(1.24,1.13,.94),1.-day);
 // Warm pools under the three marquees, the wedge and the larger
 // projecting signs. Restrict spill to the street and lower storefronts.
 if(day<1. && location.y<7. && location.z>151. && location.z<195. && location.x>776. && location.x<1206.){
  vec2 p=location.xz;
  float light=max(elmPool(p,vec2(790.5,180.),vec2(9.,6.)),elmPool(p,vec2(804.6,180.),vec2(9.,6.)));
  light=max(light,elmPool(p,vec2(914.,179.),vec2(10.,7.)));
  light=max(light,elmPool(p,vec2(982.,188.),vec2(9.,10.)));
  light=max(light,elmPool(p,vec2(1022.,182.),vec2(15.,6.)));
  light=max(light,elmPool(p,vec2(1127.,158.),vec2(9.,6.)));
  light=max(light,elmPool(p,vec2(1182.,158.),vec2(19.,6.)));
  res+=col*vec3(.79,.48,.27)*light*(1.-day)*(1.-smoothstep(3.,7.,location.y));
 }
 if(location.x>1173. && location.x<1199. && location.z>176. && location.z<184. && location.y<5.4){
  float pool=(1.-smoothstep(9.,12.,abs(location.x-1185.72)))*(1.-smoothstep(1.55,4.,abs(location.z-180.49)));
  res+=col*vec3(.65,.42,.19)*pool*(1.-day);
 }
 if(paint.r>2.)res=air;
 if(paint.r>2. || location.y>92.){
   vec3 toSign=neon+delta;
   float off=length(ray*length(toSign)-toSign);
   res+=vec3(.345,.024,.006)*(1.-day)*exp(-off*.188)*smoothstep(5.,19.,d);
 }
 if(letter.y< -9.)res=mix(col*vec3(1.35,1.25,1.2),air,haze*.079);

 if(paint.r<=2.)res=mix(res,air,smoothstep(.91*lens.w,lens.w,groundRange));
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
#ifdef CITY_DEPTH
 CITY_DEPTH=paint.r>2. ? .999999 : (4.25-log2(gl_FragCoord.w))*.0625;
#endif
 gl_FragColor=vec4(res+noise*.019,wallAlpha);
}`
let cvs=document.getElementById('view') as HTMLCanvasElement
function direct(field,sheet){
 const gl=cvs.getContext('webgl',{antialias:true,alpha:false,stencil:true,preserveDrawingBuffer:true})!
 if(!gl)throw Error('WebGL is unavailable. Enable hardware acceleration or use a WebGL browser.')
 const normals=!!gl.getExtension('OES_standard_derivatives')
 rendererReady(gl.getParameter(gl.MAX_TEXTURE_SIZE),false)
 const depth=cityDepth(false,gl.getExtension('EXT_frag_depth'))
 const fragment=depth+(normals?'#extension GL_OES_standard_derivatives : enable\n#define CITY_NORMALS\n':'')+fs
 const ext=gl.getExtension('ANGLE_instanced_arrays')
 const program=gl.createProgram()
 for(let [t,source] of [[gl.VERTEX_SHADER,ext?walkVertex(vs):vs],[gl.FRAGMENT_SHADER,fragment]] as any){
  let shader=gl.createShader(t);gl.shaderSource(shader,source);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.enable(gl.DEPTH_TEST)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
 gl.generateMipmap(gl.TEXTURE_2D)
 const uniform=name=>gl.getUniformLocation(program,name)
 let shift=uniform('playShift'),eu=uniform('eye'),lu=uniform('lens'),su=lightKeys.map(k=>uniform(k)),pu=uniform('place'),ru=uniform('reveal'),au=uniform('rideAxis')
 const opacity=uniform('wallAlpha'),translucent=[]
 for(const [i,name,w,h,bytes] of [[1,'cityField',2048,1024,field],[2,'materials',256,256,sheet]] as any){
   gl.activeTexture(gl.TEXTURE0+i)
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i===1?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR)
   if(i===2)gl.generateMipmap(gl.TEXTURE_2D)
   gl.uniform1i(uniform(name),i)
 }
 gl.activeTexture(gl.TEXTURE0)
 gl.uniform1f(opacity,1)
 let reveal=[0,0,0,0],noReveal=[0,0,0,0]
 return {
  pedestrians:ext?pedestrianStream(gl,ext,program,pu,ru):null,
  resize(w,h){cvs.width=w;cvs.height=h;gl.viewport(0,0,w,h)},
  start(e,l,s,o){reveal=o;gl.uniform4fv(shift,playShift);gl.uniform4fv(au,rideFrame?.axis??noReveal);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4fv(eu,e);gl.uniform4fv(lu,l);lightKeys.forEach((k,i)=>gl.uniform4fv(su[i],s[k]))},
  create(b,fadeable=false){
   // Cutaway panels add draw calls. Share one static buffer for tint and UV
   // data while keeping positions independently updatable for animated meshes.
   const positions=gl.createBuffer(),surface=gl.createBuffer()
   const pos=gl.getAttribLocation(program,'position'),tint=gl.getAttribLocation(program,'tint'),uv=gl.getAttribLocation(program,'uv')
   const paint=new Float32Array(b.c.length+b.uv.length)
   paint.set(b.c);paint.set(b.uv,b.c.length)
   const uvOffset=b.c.length*Float32Array.BYTES_PER_ELEMENT
   gl.bindBuffer(gl.ARRAY_BUFFER,positions)
   gl.bufferData(gl.ARRAY_BUFFER,b.p instanceof Float32Array?b.p:new Float32Array(b.p),b.dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
   gl.bindBuffer(gl.ARRAY_BUFFER,surface)
   gl.bufferData(gl.ARRAY_BUFFER,paint,gl.STATIC_DRAW)
   for(const a of [pos,tint,uv])gl.enableVertexAttribArray(a)
   const n=b.p.length/3
   const animated=b.dynamic?b:null
   const draw=(p,eligible)=>{
    gl.uniform4fv(pu,p);gl.uniform4fv(ru,eligible?reveal:noReveal)
    gl.bindBuffer(gl.ARRAY_BUFFER,positions)
    if(animated?.dirty){gl.bufferSubData(gl.ARRAY_BUFFER,0,animated.p);animated.dirty=false}
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.ARRAY_BUFFER,surface)
    gl.vertexAttribPointer(tint,3,gl.FLOAT,false,0,0)
    gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,uvOffset)
    gl.drawArrays(gl.TRIANGLES,0,n)
   }
   const submit=(p,eligible=fadeable,alpha=1)=>{
    if(alpha===1)draw(p,eligible)
    else if(alpha>0)translucent.push({draw,p,alpha})
   }
   submit.dispose=()=>{gl.deleteBuffer(positions);gl.deleteBuffer(surface)}
   return submit
  },
  end(){
   if(!translucent.length)return
   // Resolve the nearest facade surface first so trim, signs, window cases and
   // back faces fade as a single layer over the already-drawn room and player.
   gl.colorMask(false,false,false,false)
   for(const part of translucent)part.draw(part.p,false)
   gl.colorMask(true,true,true,true)
   gl.depthFunc(gl.EQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
   for(const part of translucent){gl.uniform1f(opacity,part.alpha);part.draw(part.p,false)}
   gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);gl.uniform1f(opacity,1)
   translucent.length=0
  }
 }
}
function babylon(B,field,sheet){
 const engine=new B.Engine(cvs,true,{preserveDrawingBuffer:true,stencil:true})
 const scene=new B.Scene(engine)
 rendererReady(engine.getCaps().maxTextureSize,engine.webGLVersion>=2)
 const depth=cityDepth(engine.webGLVersion>=2,engine.getCaps().fragmentDepthSupported)
 const fragment=depth+(richPath?'#define CITY_NORMALS\n#define CITY_RICH\n':'')+fs
 const city=B.RawTexture.CreateRGBATexture(field,2048,1024,scene,false,false,B.Texture.BILINEAR_SAMPLINGMODE)
 const material=B.RawTexture.CreateRGBATexture(sheet,256,256,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE)
 material.wrapU=material.wrapV=B.Texture.WRAP_ADDRESSMODE
 scene.activeCamera=new B.FreeCamera('Rider',new B.Vector3(0,1,0),scene)
 const opts={attributes:['position','tint','uv'],uniforms:['eye','lens','playShift',...lightKeys,'place','reveal','rideAxis','wallAlpha'],samplers:['page','cityField','materials']}
 let tex=new B.DynamicTexture('Storefront signs',atlas,scene,true,B.Texture.TRILINEAR_SAMPLINGMODE)
 tex.update(false)
 let eye,lens,sun,reveal
 const noReveal=[0,0,0,0]
 const list=[]
 return {
  resize(w,h){engine.setSize(w,h)},
  start(e,l,s,o){eye=e;lens=l;sun=s;reveal=o;for(let record of list)record.n=0},
  create(b,fadeable=false){
   let record={n:0,pool:[]};list.push(record)
   let base=new B.Mesh('District',scene);base.setEnabled(false)
   base.setVerticesData('position',b.p,!!b.dynamic,3);base.setVerticesData('tint',b.c,false,3);base.setVerticesData('uv',b.uv,false,2)
   const animated=b.dynamic?b:null
   const indices=b.p.length/3>65535?new Uint32Array(b.p.length/3):new Uint16Array(b.p.length/3)
   for(let i=0;i<indices.length;i++)indices[i]=i
   base.setIndices(indices)
   const submit=(p,eligible=fadeable,alpha=1)=>{
    let i=record.n++
    if(animated?.dirty){base.updateVerticesData('position',animated.p,false,false);animated.dirty=false}
    if(!record.pool[i]){
     let mesh=i?base.clone('Instance'):base
     let mat=new B.ShaderMaterial('Ink',scene,{vertexSource:vs,fragmentSource:fragment},opts)
     mesh.material=mat;mat.backFaceCulling=false
     mat.setTexture('cityField',city);mat.setTexture('materials',material)
     mat.setTexture('page',tex);mesh.alwaysSelectAsActiveMesh=true;mesh.isPickable=false
     record.pool.push(mesh)
    }
    let m=record.pool[i];m.setEnabled(true)
    m.material.alpha=alpha
    m.material.needDepthPrePass=alpha<1
    m.material.setFloat('wallAlpha',alpha)
    for(let [k,v] of [['eye',eye],...Object.entries(sun),['lens',lens],['playShift',playShift],['place',p],['reveal',eligible?reveal:noReveal],['rideAxis',rideFrame?.axis??noReveal]] as any)m.material.setVector4(k,B.Vector4.FromArray(v))
   }
   submit.dispose=()=>{
     list.splice(list.indexOf(record),1)
     if(!record.pool.length)base.dispose()
     for(const m of record.pool){m.material.dispose();m.dispose()}
   }
   return submit
  },
  end(){
    for(let rec of list)for(let i=rec.n;i<rec.pool.length;i++)rec.pool[i].setEnabled(false)
    engine.beginFrame();scene.render();engine.endFrame()
  }
 }
}
// Keep rough silhouettes in the district. Swap in full façades on approach.
// Hysteresis avoids reloading a mesh on each frame at the threshold.
let detailedCount=0
function drawArchitecture(parts,pos,opacity){
 for(const part of parts){
  const alpha=opacity[part.name]
  if(alpha>0)part.submit(pos,!!rideFrame,alpha)
 }
}
function createBlock(r,batch){
 const draw=r.create(projectBatch(batch))
 if(!batch.cutaways){
  const submit=pos=>draw(pos,!!rideFrame)
  submit.dispose=draw.dispose;return submit
 }
 const extra=Object.entries(batch.cutaways).map(([name,b])=>({name,submit:r.create(projectBatch(b))}))
 const submit=(pos,opacity)=>{
  draw(pos,!!rideFrame)
  drawArchitecture(extra,pos,opacity)
 }
 submit.dispose=()=>{draw.dispose();for(const part of extra)part.submit.dispose()}
 return submit
}
function makeBlockCache(r,coarse){
 const full=new Map()
 const pos=[0,0,0,0]
 // Reserve sign UVs at startup, but only upload districts in sight.
 // Compact the CPU copy for reuse after the camera returns.
 const base=new Map()
 for(const b of coarse)for(const key of ['p','c','uv'])b[key]=Float32Array.from(b[key])
 // Use surveyed bounds for visibility. Grid units vary from block to block.
 const bounds=coarse.map(b=>{
  const p=projectBatch(b).p
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(let i=0;i<p.length;i+=3){
   x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i])
   z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2])
  }
  return {x0,x1,z0,z1}
 })
 const queue=new Map(),chunks=districtChunks(bounds)
 const update=(eye,opacity,benchmark=false)=>{
  const limit=districtView()
  const candidates=chunks(eye,limit+32),ranges=new Map()
  for(const j of new Set([...candidates,...base.keys(),...full.keys(),...queue.keys()])){
   const b=bounds[j]
   ranges.set(j,Math.hypot(Math.max(0,b.x0-eye.x,eye.x-b.x1),Math.max(0,b.z0-eye.z,eye.z-b.z1)))
  }
  const want=[],quality=grade()
  for(const [j,d] of ranges){
    if(!coarse[j].p.length)continue // Entire cell owned by separate landmark draws.
    if(d>limit+32&&base.has(j)){base.get(j).dispose();base.delete(j)}
    if(d>quality.near+(benchmark?0:23)&&full.has(j)){full.get(j).dispose();full.delete(j)}
    if(d>quality.near+11)queue.delete(j)
    if(d<quality.near&&!full.has(j))want.push({j,d})
  }
  // Advance one nearby block at a time. Finish visible close-ups immediately
  // on a map jump. On a moving ride each store is built well ahead of arrival.
  want.sort((a,b)=>a.d-b.d)
  let budget=benchmark?Infinity:3
  for(let {j,d} of want){
    if(d>16&&budget<=0)break
    if(!queue.has(j))queue.set(j,blockParts(blocks[j],true))
    while(d<=16||budget>0){
      let part=queue.get(j).next();budget--
      if(part.done){
        full.set(j,createBlock(r,part.value));queue.delete(j);break
      }
    }
  }
  for(const [j,d] of ranges){
    if(!coarse[j].p.length)continue // Entire cell owned by separate landmark draws.
    if(d>limit)continue
    if(!full.has(j)&&!base.has(j))base.set(j,r.create(projectBatch(coarse[j])))
    if(full.has(j))full.get(j)(pos,opacity)
    else base.get(j)(pos,!!rideFrame)
  }
  detailedCount=full.size
 }
 update.loaded=()=>full.size
 return update
}
// Street furniture, passing traffic, riders and roof equipment stay whole
// in exterior views. Only architecture can obscure the entire vehicle.
function seatedView(){return rideFrame?.t===1}
function graphics(useBabylon){
 seed=1947
 const sky=new Batch()
 sky.block(0,0,0,396,396,396,'ffffff')
 sky.c.fill(4)
 const merc=mercMovement()
 const storeWalls={front:new Batch(),awning:new Batch(),west:new Batch(),back:new Batch(),east:new Batch(),upper:new Batch()}
 const furniture=new Batch(),overhead=new Batch()
 const models=[sky,town(furniture,storeWalls,overhead),buildTram(),doorPanel(),...[0,1,2,3,4].map(sedan),sodaGlass(),akard(),pegasus(),terminal(),railcar(true),railcar(false),coachDoor(),merc.b]
 for(let k of [1,10,12,16])projectBatch(models[k])
 const sw=metres({x:-500,z:-680}),ne=metres({x:1480,z:620})
 models[1].set()
 groundTile(models[1],(sw.x+ne.x)/2,(sw.z+ne.z)/2,ne.x-sw.x,ne.z-sw.z,-.002,'7a7974')
 const structures=relief.active?reliefMesh(relief):null
 projectBatch(furniture)
 const body=fleetMeshes()
 if(MILESTONE>=4)for(let kind of ['train','coach','interurban','lorry','handcart']){
   const b=new Batch();drawRegional(b,kind)
   body.define(kind,()=>b)
 }
 for(let key of [5,6,7])body.define('auto'+key,()=>roadModel(key))
 const drawCast=population(),castBatches=new Map()
 function submit(b,place,fadeable=false){
   // Actor buffers can be reused for different roles; reveal is per submission.
   if(!castBatches.has(b))castBatches.set(b,r.create(b))
   let q=place[4]===1?place.slice(0,4):placement(place)
   if(place[1]===1.355&&place[4]!==1){
    let pt=inCarM({x:place[0],z:place[2],yaw:place[3]},train)
    q=[pt.x,place[1],pt.z,pt.yaw]
   }
   castBatches.get(b)(q,fadeable&&!seatedView())
 }
 // Reserve every close-up sign before uploading the fixed texture.
 for(let k=0;k<16;k++)if(k%3===2)shop(new Batch(),0,12.77,8,k,true,'TAILOR')
 corridorSigns()
 const coarse=blocks.map(b=>districtBlock(b,false))
 const siteLow=streamedSites.map(site=>finishAdolphus(site.build(0)))
 const wilsonLow=finishAdolphus(buildWilson(0)),majesticLow=finishAdolphus(buildMajestic(0)),unionLow=finishAdolphus(buildUnion(0)),mercLow=finishAdolphus(buildMerc(0)),hotelLow=finishAdolphus(buildAdolphus(0)),magnoliaLow=finishAdolphus(buildMagnolia(0)),lifeLow=finishAdolphus(buildLife(0)),gulfLow=finishAdolphus(buildGulf(0)),kirbyLow=finishAdolphus(buildKirby(0)),courtLow=finishAdolphus(buildCourthouse(0)),cityLow=finishAdolphus(buildMunicipal(0))
 rideRoof=rideRoofMap([...coarse,...siteLow,wilsonLow,majesticLow,unionLow,mercLow,hotelLow,magnoliaLow,lifeLow,gulfLow,kirbyLow,courtLow,cityLow,models[1],models[10],models[12],...Object.values(storeWalls)])
 const field=urbanField([...coarse,...siteLow,wilsonLow,majesticLow,unionLow,mercLow,hotelLow,magnoliaLow,lifeLow,gulfLow,kirbyLow,courtLow,cityLow]),sheet=materialSheet()
 const r=visibleRenderer(useBabylon?babylon((window as any).BABYLON,field,sheet):direct(field,sheet))
 const draws=models.map((b,i)=>r.create(b,[2,3,4,5,6,7,8,13,14,15].includes(i)))
 const valley=relief.valley
 let drawReach
 const drawRelief=structures?r.create(structures):null
 const drawFurniture=r.create(furniture,true),drawRails=r.create(projectBatch(overhead))
 const fades=storeWallFades()
 const storeDraws=Object.entries(storeWalls).map(([name,b])=>({name,submit:r.create(projectBatch(b))}))
 const drawElm=r.create(elmFrontages())
 const drawSites=streamedSites.map((site,i)=>landmarkRenderer(r,siteLow[i],site.build,site.bounds))
 const drawWilson=landmarkRenderer(r,wilsonLow,buildWilson),drawMajestic=landmarkRenderer(r,majesticLow,buildMajestic),drawUnion=landmarkRenderer(r,unionLow,buildUnion),drawMerc=landmarkRenderer(r,mercLow,buildMerc)
 const vehicles=new Map(),occupied=riderDraws(r)
 let frameNo=0
 const used=new Map()
 function moving(k,v){
   used.set(k,frameNo)
   const q=poseM(v),place=relief.active?vehiclePlacement(v,q,body.get(k)):[q.x,0,q.z,q.yaw]
   if(rideFrame&&v===riding){
    occupied.draw(body.get(k),place);return
   }
   if(!vehicles.has(k))vehicles.set(k,r.create(body.get(k),true))
   vehicles.get(k)(place,!seatedView())
 }
 const wires=new Map(),signals=new Map()
 const drawCorridor=streamCorridor(r),drawNeighborhoods=streamNeighborhoods(r)
 const neighborhoods=makeBlockCache(r,coarse),drawHotel=landmarkRenderer(r,hotelLow),drawMagnolia=landmarkRenderer(r,magnoliaLow,buildMagnolia),drawLife=landmarkRenderer(r,lifeLow,buildLife),drawGulf=landmarkRenderer(r,gulfLow,buildGulf),drawKirby=landmarkRenderer(r,kirbyLow,buildKirby),drawCourt=landmarkRenderer(r,courtLow,buildCourthouse),drawCity=landmarkRenderer(r,cityLow,buildMunicipal)
 function resize(){
   const [w,h]=renderSize(innerWidth,innerHeight,window.devicePixelRatio)
   if(cvs.width!==w||cvs.height!==h)r.resize(w,h)
 }
 resizeScene=resize;resize()
 return (t,cam,train,persons,cars,benchmark=false)=>{
   frameNo++
   if(frameNo%60===0)for(const [key,seen] of used)if(frameNo-seen>180){
    vehicles.get(key)?.dispose()
    vehicles.delete(key);used.delete(key);body.drop(key)
   }
   const lightingState=lighting(t,cam,train,cars,benchmark)
   let eye=projectedCamera(cam,train),tr=poseM(train)
   framePlayfield(benchmark)
   const visibleZoom=cam.zoom*(1-playShift[1])
   r.start([eye.x,cam.y,eye.z,eye.yaw],[cam.pitch,visibleZoom,innerWidth/innerHeight,districtView()],lightingState,benchmark?[0,0,0,0]:cameraReveal())
   if(!rideFrame&&!benchmark)occupied.release()
   draws[0]([eye.x,cam.y,eye.z,0]);draws[1]([0,0,0,0],!!rideFrame);drawFurniture([0,0,0,0],!seatedView());drawRails([0,0,0,0])
   const opacity=benchmark?solidWalls:fades(storeCutaway(cam))
   drawArchitecture(storeDraws,[0,0,0,0],opacity)
   if(!benchmark){drawNeighborhoods(eye);drawCorridor(eye);drawRelief?.([0,0,0,0])
    if(valley?.near(eye,districtView()+220)){
     drawReach??=r.create(drawValley(new Batch(),valley))
     drawReach([0,0,0,0])
    }
   }
   neighborhoods(eye,opacity,benchmark)
   drawMagnolia(eye,benchmark)
   drawKirby(eye,benchmark)
   drawCourt(eye,benchmark)
   drawCity(eye,benchmark)
   if(Math.hypot(eye.x-990,eye.z-170)<districtView()+225)drawElm([0,0,0,0])
   for(const [i,draw] of drawSites.entries())draw(eye,benchmark,streamedSites[i].name==='Skillern'?opacity.adjoining:1)
   drawWilson(eye,benchmark)
   drawMajestic(eye,benchmark)
   drawGulf(eye,benchmark)
   drawUnion(eye,benchmark)
   if(drawMerc(eye,benchmark)){merc.seek(t);draws[16]([0,0,0,0])}
   drawLife(eye,benchmark)
   if(benchmark){
     drawHotel(eye,true)
     draws[10]([0,0,0,0]);draws[11](placement(mount(t)))
     r.end();return
   }
   drawHotel(eye)
   const pcc=rideFrame?.v.key==='pcc'
   if(!crowdActive){
   const tramPlace=vehiclePlacement(train,tr,models[2])
   if(pcc)occupied.draw(models[2],tramPlace)
   else draws[2](tramPlace,!seatedView())
   for(let s of [-1,1])for(let e of [-1,1])for(let j of [-1,1]){
     let p=world(tr,s*1.204,5.697*e+j*(.286+(s===1?train.door:0)*.538))
     draws[3]([p.x,tramPlace[1],p.z,tr.yaw],!pcc&&!seatedView(),pcc?cabinOpacity(s>0?'right':'left'):1)
   }
   }
   for(let p of cars)if(dist(cam,p)<128){if(p.key>4)moving('auto'+p.key,p);else draws[4+p.key](vehiclePlacement(p,poseM(p),models[4+p.key]),!seatedView())}
   if(Math.hypot(eye.x-792,eye.z-44)<districtView()+140){
    draws[10]([0,0,0,0]);draws[11](placement(mount(t)))
   }
   if(cam.x<106){
    draws[12]([0,0,0,0],!!rideFrame)
    for(const [i,p] of consist(t).entries()){
      const coach=i===1&&rideFrame?.v.key==='coach'
      const coachPlace=vehiclePlacement(p,p,models[i?14:13])
      if(coach)occupied.draw(models[14],coachPlace)
      else draws[i?14:13](coachPlace,!seatedView())
      if(i){let q=doorPose(p,t);draws[15]([q.x,coachPlace[1],q.z,q.yaw],!coach&&!seatedView(),coach?cabinOpacity("right"):1)}
    }
   }
   const nearby=services.filter(v=>dist(v,cam)<188)
   for(let v of nearby){
    if(!v.mainline){moving(v.route*2+Number(v.open),v);continue}
    moving('coach'+operatingLine(v.route).name+Number(v.open),v)
    for(const unit of powerUnits(v))moving(unit.part,unit)
   }
   for(let a of regional)if(a.kind!=='person'&&dist(a,cam)<155){
     if(a.kind==='taxi')draws[7](vehiclePlacement(a,poseM(a),models[7]),!seatedView())
     else moving(a.kind,a)
   }
   if(typeof drawSignalPhase==='function'){
    const aspect=motorAspect(t,true)*3+motorAspect(t,false)
    if(!signals.has(aspect)){
      const heads=new Batch();drawSignalPhase(heads,t,null)
      signals.set(aspect,r.create(projectBatch(heads),true))
    }
    signals.get(aspect)([0,0,0,0],!seatedView())
   }
   const g=new Batch();if(!crowdActive)drawLocalPoles(g,nearby,train)
   const id=g.p.length
   if(id){
     if(!wires.has(id)){
      const b={...g,p:new Float32Array(g.p),dynamic:true,dirty:false}
      wires.set(id,[b,r.create(b,true)])
     }
     const [b,f]=wires.get(id);b.p.set(g.p);b.dirty=true;f([0,0,0,0],!seatedView())
   }
   drawCast(t,playShift[1]?{...cam,zoom:visibleZoom}:cam,train,persons,submit,r.pedestrians,eye)
   r.pedestrians?.flush()
   if(served)draws[9](placement([18.062,1.196,19.315,0]))
   r.end()
 }
}
