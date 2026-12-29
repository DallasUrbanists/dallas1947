// Surface and sky functions shared by the embedded and Babylon paths.
// Keep static loop bounds for WebGL 1. Never march rays on the sky.
const cityLighting=`
uniform sampler2D cityField;
uniform sampler2D materials;
uniform vec4 solarDir;
uniform vec4 weather;
uniform vec4 carA;
uniform vec4 carB;
uniform vec4 carC;
vec2 plan(vec2 p){return (p+vec2(256.,512.))/vec2(2048.,1024.);}
float occlusion(vec3 p,vec3 normal,float distanceToEye){
 if(sun.z<1. || solarDir.y<=0. || abs(p.z)>512. || p.x>1792.)return 0.;
 vec3 dir=solarDir.xyz;
 float steps=distanceToEye>110.?min(6.,sun.z):sun.z;
 float covered=0.;
 // Height-field tracing cannot represent spaces under overhangs.
 vec3 start=p+normal*1.12;
 for(int i=0;i<18;i++){
  if(float(i)>=steps)break;
  float f=(float(i)+.6)/steps;
  float travel=1.2+f*f*(steps>10.?175.:steps>6.?108.:68.);
  vec3 q=start+dir*travel;
  float roof=texture2D(cityField,plan(q.xz)).r*255.;
  float hit=smoothstep(.65,2.8,roof-q.y);
  #ifdef CITY_RICH
  // Babylon WebGL 2: filter the solar horizon in the receiver plane.
  if(weather.z>.5&&hit>0.&&distanceToEye<75.){
   vec2 offset=vec2(-dir.z,dir.x)*(.32+travel*.009);
   float a=texture2D(cityField,plan(q.xz+offset)).r*255.;
   float b=texture2D(cityField,plan(q.xz-offset)).r*255.;
   hit=.5*hit+.25*(smoothstep(.65,2.8,a-q.y)+smoothstep(.65,2.8,b-q.y));
  }
  #endif
  covered=max(covered,hit);
  if(covered>.99)break;
 }
 return covered*smoothstep(0.,.08,dir.y);
}
float skyNoise(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash2(a),hash2(a+vec2(1.,0.)),b.x),
            mix(hash2(a+vec2(0.,1.)),hash2(a+1.),b.x),b.y);
}
vec3 skyColor(vec3 air,vec3 ray,float glow){
 float d=sun.x;
 float facing=max(dot(ray,solarDir.xyz),0.);
 vec3 disc=vec3(1.,.85,.56)*smoothstep(.99993,.999985,facing);
 air+=d*(disc+pow(facing,120.)*vec3(.42,.31,.16))*smoothstep(-.04,.03,ray.y);
 if(weather.y>.5&&ray.y>.015){
  vec2 p=ray.xz*1.9/(.14+ray.y)+vec2(solarDir.w*.83,0.);
  float n=skyNoise(p)*.63+skyNoise(p*2.8)*.26+skyNoise(p*7.)*.11;
  float density=smoothstep(.51-.24*weather.x,.82,n)*smoothstep(.02,.26,ray.y);
  vec3 vapor=mix(vec3(.064,.09,.14),vec3(.93,.94,.95)-.27*weather.x,d);
  air=mix(air,vapor+glow*.13*d,density*.78);
 }
 return air;
}
vec3 roadLight(vec4 car,vec2 p){
 vec2 v=p-car.xy;
 float l=length(car.zw),w=l>3.?1.22:.91;
 vec2 f=car.zw/max(.01,l);
 float along=dot(v,f),across=dot(v,vec2(-f.y,f.x));
 vec2 shift=solarDir.xz*(.7/max(.32,solarDir.y));
 vec2 q=v+shift;
 float box=max(abs(dot(q,f))-l,abs(dot(q,vec2(-f.y,f.x)))-w);
 float contact=1.-smoothstep(-.22,.38,max(abs(along)-l,abs(across)-w));
 float shade=max(.32*contact,.33*sun.x*(1.-smoothstep(-.22,.52,box)));
 float ahead=along-l;
 float beam=(1.-smoothstep(.28,.61+.22*max(0.,ahead),abs(abs(across)-.63)));
 beam*=smoothstep(-.1,.8,ahead)*(1.-smoothstep(1.,16.,ahead));
 return vec3(1.,.81,.49)*beam*(1.-sun.x)*.65-vec3(shade*step(.5,sun.z));
}
vec3 surfaceLight(vec3 col,vec3 n,vec3 ray,float d,vec3 air,float windowPane,vec2 room){
 float day=sun.x;
 vec3 L=solarDir.xyz;
 float shadow=dot(n,L)>0.?occlusion(location,n,d):0.;
 vec4 field=texture2D(cityField,plan(location.xz));
 float ao=1.-.24*field.g*(1.-smoothstep(.1,12.,location.y));
 bool ground=location.y<.19&&n.y>.6;
 bool brick=letter.x< -1.5&&letter.x> -2.5;
 bool bronze=letter.x< -4.5&&letter.x> -5.5;
 float rough=bronze?.32:.79;
 float metal=bronze?.87:0.;
 float wet=ground?weather.x:0.;
 if(sun.w>1.5&&d<48.&&letter.x<0.&&windowPane<.5&&(brick||ground||letter.x< -5.5)){
  vec3 tangent=abs(n.y)>.9?vec3(1.,0.,0.):normalize(vec3(-n.z,0.,n.x));
  vec3 bitangent=cross(n,tangent);
  vec2 uv=ground?location.xz:vec2(dot(location,tangent),location.y);
  vec2 tex=fract(uv*(brick?vec2(1.0075,1.4125):vec2(.52,1.04)));
  vec4 map=texture2D(materials,vec2(tex.x,(brick?0.:.5)+.004+.492*tex.y));
  float nearWeight=1.-smoothstep(9.,sun.w>2.5?48.:28.,d);
  n=normalize(n+((map.x-.5)*tangent+(map.y-.5)*bitangent)*nearWeight);
  col*=1.+(map.a-.5)*.67*nearWeight;
  rough=mix(rough,map.b,nearWeight);
 }
 if(wet>.5){
  rough=.24;col*=.72;
  col=mix(col,air,.24*pow(1.-clamp(dot(n,-ray),0.,1.),3.));
 }
 float nl=max(0.,dot(n,L)),nv=clamp(dot(n,-ray),.001,1.);
 vec3 bounce=mix(vec3(.048,.085,.17),vec3(.48,.54,.65)+.12*n.y,day)*ao;
 vec3 direct=mix(vec3(1.04,1.,.91),vec3(1.23,.72,.39),sun.y)*smoothstep(-.025,.12,L.y);
 direct*=(1.-shadow)*(1.-.48*weather.x);
 // Cheap diffuse response for Low, disabled detail and distant surfaces.
 vec3 result=col*sqrt(max(vec3(0.),bounce+direct*nl));
 if(sun.w>1.5&&d<95.){
 vec3 h=normalize(L-ray+vec3(.00001));
 float nh=max(0.,dot(n,h)),vh=clamp(dot(-ray,h),0.,1.);
 float a2=pow(max(.2,rough),4.);
 float den=nh*nh*(a2-1.)+1.;
 float distribution=a2/(3.14159*den*den);
 float k=(rough+1.)*(rough+1.)*.125;
 vec3 f0=mix(vec3(.04),col*col,metal);
 vec3 fresnel=f0+(1.-f0)*pow(1.-vh,5.);
 vec3 specular=distribution*fresnel/(4.*mix(nv,1.,k)*mix(nl,1.,k)+.001);
 // The sun half-vector is undefined when looking into the light. Its
 // Fresnel term must not extinguish diffuse sky light on shaded walls.
 vec3 albedo=col*col*(1.-metal);
 vec3 diffuse=albedo*(1.-fresnel);
 // Approximate one warm bounce at shaded bases, using the baked
 // obstruction factor to bound the contribution of facing masonry.
 bounce+=vec3(.095,.059,.029)*day*field.g*shadow*(1.-smoothstep(1.,16.,location.y));
 vec3 lit=sqrt(max(vec3(0.),(albedo*(1.-f0)+metal*f0*.7)*bounce+(diffuse+specular)*direct*nl));
 result=mix(lit,result,smoothstep(70.,95.,d));
 }
 if(windowPane>.5&&sun.w>.5){
  vec3 reflected=reflect(ray,n);
  vec3 sky=mix(vec3(.15,.2,.24),air,smoothstep(-.25,.65,reflected.y));
  if(sun.w>1.5&&d<95.){
   // Trace a short reflected skyline against the district height texture.
   for(int i=1;i<=4;i++){
    vec3 p=location+reflected*(float(i)*13.);
    if(texture2D(cityField,plan(p.xz)).r*255.>p.y+1.){
     sky=mix(vec3(.09,.11,.14),vec3(.51,.44,.38),day);break;
    }
   }
   vec2 slope=vec2(dot(ray,vec3(-n.z,0.,n.x)),ray.y)/max(.27,nv);
   vec2 back=room+slope*.23;
   float rear=step(max(abs(back.x-.5),abs(back.y-.5)),.5);
   float curtain=smoothstep(.29,.37,abs(room.x-.5));
   result*=.68+.32*rear;
   result=mix(result,vec3(.69,.58,.43)*(.38+.62*day),.53*curtain);
   result+=vec3(.74,.49,.23)*(1.-day)*rear*step(.6,hash2(floor(location.xz*.121)+floor(location.y/3.2)));
  }
  result=mix(result,sky,.18+.62*pow(1.-nv,3.));
 }
 if(ground){
  if(sun.z>.5)result*=1.-field.a*.37;
  if(carA.x> -4000.){
   vec3 light=roadLight(carA,location.xz)+roadLight(carB,location.xz)+roadLight(carC,location.xz);
   result+=max(light,vec3(0.))+min(light,vec3(0.))*result;
  }
 }
 result+=vec3(.46,.28,.105)*field.b*(1.-day)*(1.-smoothstep(3.,8.,location.y));
 return result;
}
`

