(async()=>{
const $=id=>document.getElementById(id),V=THREE.Vector3,C=h=>new THREE.Color(h),R=Math.random;
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:$('g'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('enter').textContent='this garden needs WebGL: try another browser';return}
const weak=innerWidth<700||(navigator.hardwareConcurrency||4)<=4;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let pr=Math.min(devicePixelRatio,weak?1.25:1.75);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,1500);
const U={time:{value:0},mouse:{value:new V(999,0,999)},stir:{value:0},click:{value:new V(999,999,-9)},
 sunDir:{value:new V()},moonDir:{value:new V(.5,.48,-1).normalize()},sunCol:{value:C(0)},amb:{value:C(0)},fog:{value:C(0)},top:{value:C(0)},night:{value:0},px:{value:1},wind:{value:calm?.3:1}};
const mat=(vs,fs,o={})=>new THREE.ShaderMaterial(Object.assign({uniforms:U,vertexShader:vs,fragmentShader:'uniform vec3 sunDir,moonDir,sunCol,amb,fog,top;uniform float night,time;'+fs},o));
const add=(g,m)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;scene.add(x);return x};
const FOG='float f(float d){return 1.-exp(-d*d*.000022);}';
const hill=(x,z)=>z>-90?0:Math.min(1,(-z-90)/220)*(12+9*Math.sin(x*.018)+5*Math.sin(x*.047+z*.02));
const path=z=>Math.sin(z*.075)*5+Math.sin(z*.031)*4;
const onPath=(x,z)=>Math.abs(x-path(z))<1.3||Math.abs(x-path(z*.7+40)-24)<1.1;

/* sky */
add(new THREE.SphereGeometry(900,32,20),mat('varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(fog,top,pow(clamp(n.y*2.2,0.,1.),.7));
float s=max(dot(n,sunDir),0.);c+=sunCol*(pow(s,900.)*1.5+pow(s,12.)*.28)*(1.-night);
float m=dot(n,moonDir);c+=night*(vec3(1.,.97,.88)*smoothstep(.99962,.99975,m)+vec3(.35,.42,.6)*pow(max(m,0.),250.));
gl_FragColor=vec4(c,1.);}`,{side:THREE.BackSide,depthWrite:false}));

/* stars */
const sp=[];for(let i=0;i<(weak?1800:4000);i++){const a=R()*6.283,y=.03+R()*.97,r=Math.sqrt(1-y*y);sp.push(Math.cos(a)*r*800,y*800,Math.sin(a)*r*800)}
const geo=(o)=>{const g=new THREE.BufferGeometry();for(const k in o)g.setAttribute(k,new THREE.Float32BufferAttribute(o[k][0],o[k][1]));return g};
const stars=new THREE.Points(geo({position:[sp,3]}),mat('uniform float px;varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.+step(.93,fract(position.x*7.1)))*1.3;}',
'varying vec3 p;void main(){float tw=.6+.4*sin(time*1.3+p.x);gl_FragColor=vec4(vec3(1.,.97,.92),night*night*tw);}',{transparent:true,depthWrite:false}));
stars.frustumCulled=false;scene.add(stars);

/* ground and paths */
const gg=new THREE.PlaneGeometry(900,520,180,120);gg.rotateX(-Math.PI/2);gg.translate(0,0,-230);
const gp=gg.attributes.position;for(let i=0;i<gp.count;i++)gp.setY(i,hill(gp.getX(i),gp.getZ(i)));
add(gg,mat('varying vec3 w;varying float d;void main(){w=position;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
FOG+`varying vec3 w;varying float d;float P(float z){return sin(z*.075)*5.+sin(z*.031)*4.;}
void main(){float n=fract(sin(dot(floor(w.xz*9.),vec2(12.9,78.2)))*43758.5);
vec3 c=mix(vec3(.13,.23,.08),vec3(.23,.34,.12),n);
float p=min(abs(w.x-P(w.z)),abs(w.x-P(w.z*.7+40.)-24.)+.2);
c=mix(vec3(.55,.43,.29)*(.85+.25*n),c,smoothstep(.7,1.4,p));
c*=amb+sunCol*max(sunDir.y,0.)*.9;gl_FragColor=vec4(mix(c,fog,f(d)),1.);}`));

/* tulip geometry */
function tulip(hi){const P=[],part=[],I=[];
 const surf=(nu,nv,fn,k)=>{const o=P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu;P.push(...fn(u,j/nv*2-1));part.push(k,u)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,b,b+1,a+1)}};
 const bend=y=>.09*y*y;
 surf(hi?6:2,hi?5:3,(u,v)=>[bend(u)+Math.cos(v*3.14)*.022,u,Math.sin(v*3.14)*.022],0);
 const n=hi?6:3;
 for(let k=0;k<n;k++){const base=k/n*6.283,out=k%2?.86:1;
  surf(hi?7:3,hi?6:2,(u,v)=>{const a=base+v*(hi?.72:1.15)*Math.pow(Math.sin(3.14*Math.min(u*.8+.12,1)),.6);
   const r=(.19*Math.sin(u*2.35+.2)+.015)*out*(1-.08*v*v);
   return[bend(1)+Math.cos(a)*r,.98+u*.44*(1-.12*v*v)*(k%2?.93:1),Math.sin(a)*r]},1)}
 for(let k=0;k<(hi?2:1);k++){const a=k*2.6+.5;
  surf(hi?7:3,2,(u,v)=>{const o=.04+u*u*.38,w=v*.1*Math.sin(3.14*Math.min(u*.92+.05,1)),y=u*(.8-k*.15);
   return[Math.cos(a)*o-Math.sin(a)*w,y+Math.abs(v)*.03,Math.sin(a)*o+Math.cos(a)*w]},0)}
 const g=geo({position:[P,3],part:[part,2]});g.setIndex(I);g.computeVertexNormals();return g}

const cols=['#eeadb8','#a81f2c','#f6eedb','#f3d566','#b7a2d6','#f4b08a','#ee7f6c','#7d4593'].map(C);
function plant(count,z0,z1,spread){const o=[],m=[],c=[];
 while(o.length/3<count){const z=z0+R()*(z1-z0),x=(R()-.5)*(spread+Math.abs(z)*1.5);if(onPath(x,z))continue;
  o.push(x,hill(x,z),z);m.push(.75+R()*.6,R()*6.283,R()*6.283);
  let i=Math.floor((Math.sin(x*.11+Math.sin(z*.07)*2)+Math.sin(z*.09-x*.04)+2)*3.3+R()*.8)%7;if(R()<.035)i=7;
  const k=cols[i],s=.9+R()*.18;c.push(k.r*s,k.g*s,k.b*s)}
 return{offset:o,misc:m,col:c}}
function inst(base,d,m){const g=new THREE.InstancedBufferGeometry();g.index=base.index;Object.assign(g.attributes,base.attributes);
 for(const k in d)g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(d[k]),3));g.instanceCount=d.offset.length/3;return add(g,m)}
const tm=mat(`attribute vec2 part;attribute vec3 offset,misc,col;uniform float time,stir,wind;uniform vec3 mouse,click;varying vec3 vc,n,w;varying float d,pt,hh;
void main(){float c=cos(misc.y),s=sin(misc.y);mat2 r=mat2(c,s,-s,c);vec3 p=position*misc.x;p.xz=r*p.xz;n=normal;n.xz=r*n.xz;
float h=clamp(position.y,0.,1.3);float b=h*h*misc.x;
float gust=sin(offset.x*.17+offset.z*.12-time*1.5);
p.x+=b*wind*(gust*.11+max(gust,0.)*.07+sin(time*2.1+misc.z)*.035);p.z+=b*wind*cos(time*1.6+misc.z)*.03;
vec2 to=mouse.xz-offset.xz;float L=length(to),q=exp(-L*L*.3);
p.xz+=b*q*(to/max(L,1.)*.42+stir*.09*sin(time*13.+misc.z));
float age=time-click.z,cl=distance(click.xy,offset.xz);p.x+=b*exp(-cl*cl*1.6)*sin(age*11.)*exp(-age*1.8)*.45;
w=p+offset;vec4 m=viewMatrix*vec4(w,1.);d=-m.z;vc=col;pt=part.x;hh=part.y;gl_Position=projectionMatrix*m;}`,
FOG+`varying vec3 vc,n,w;varying float d,pt,hh;void main(){
vec3 N=normalize(n),E=normalize(cameraPosition-w);if(dot(N,E)<0.)N=-N;
vec3 base=pt>.5?vc*(.72+.36*hh):mix(vec3(.1,.22,.07),vec3(.32,.48,.18),hh);
if(pt>.5){base=mix(base,vec3(.95,.85,.55),(1.-smoothstep(0.,.3,hh))*.35);base*=.96+.04*sin(atan(N.z,N.x)*40.);}
float diff=max(dot(N,sunDir),0.),thru=pow(max(dot(-E,sunDir),0.),3.)*pt;
vec3 c=base*(amb+sunCol*(diff*.65+thru*.5+.08)*step(-.02,sunDir.y)+vec3(.2,.27,.45)*night*max(dot(N,moonDir),0.));
c+=vc*pt*night*.05;gl_FragColor=vec4(mix(c,fog,f(d)),1.);}`,{side:THREE.DoubleSide});
const near=plant(weak?2200:5500,11,-32,34);
/* cast shadows lengthen as the sun sinks */
const sq=new THREE.PlaneGeometry(1,1);sq.rotateX(-Math.PI/2);sq.translate(0,.02,.5);
inst(sq,near,mat('attribute vec3 offset,misc;uniform vec3 sunDir;varying vec2 q;void main(){q=uv;vec2 dir=-normalize(sunDir.xz);float len=clamp(.45/max(sunDir.y,.12),.6,3.5);vec2 p=dir*position.z*len*misc.x+vec2(-dir.y,dir.x)*position.x*.42;gl_Position=projectionMatrix*viewMatrix*vec4(offset+vec3(p.x,.02,p.y),1.);}',
'varying vec2 q;void main(){float a=(1.-smoothstep(.1,.5,length(q-.5)))*.38*(1.-night*.6);gl_FragColor=vec4(.02,.04,.06,a);}',{transparent:true,depthWrite:false,side:THREE.DoubleSide}));
inst(tulip(true),near,tm);
inst(tulip(false),plant(weak?9000:28000,-32,-110,40),tm);
const far=plant(weak?50000:160000,-108,-400,120);
for(let i=1;i<far.offset.length;i+=3)far.offset[i]+=.9;
const fp=new THREE.Points(geo({position:[far.offset,3],col:[far.col,3]}),mat('attribute vec3 col;uniform float px;varying vec3 c;varying float d;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;gl_PointSize=max(1.,px*.75/d);}',
FOG+'varying vec3 c;varying float d;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(mix(c*(amb+sunCol*.35*(1.-night)),fog,f(d)),1.);}'));
fp.frustumCulled=false;scene.add(fp);

/* drifting petals and distant birds */
const pg=new THREE.CircleGeometry(.09,8);pg.scale(1,1.5,1);
const petals=Array.from({length:45},(_,i)=>{const m=add(pg,new THREE.MeshBasicMaterial({color:cols[i%7],side:THREE.DoubleSide,transparent:true}));m.position.set(R()*30-15,R()*6,8-R()*30);return m});
const bm=new THREE.LineBasicMaterial({color:0x45454f,transparent:true});
const birds=Array.from({length:6},(_,i)=>{const l=new THREE.Line(geo({position:[[-1.2,0,0,0,0,0,1.2,0,0],3]}),bm);l.position.set(-60+i*7+R()*5,42+R()*9,-190);scene.add(l);return l});

/* fireflies */
try{await Promise.race([document.fonts.load('700 230px Caveat'),new Promise(r=>setTimeout(r,4000))])}catch(e){}
const cv=document.createElement('canvas');cv.width=1200;cv.height=320;const x2=cv.getContext('2d');
x2.font='700 230px Caveat, cursive';x2.textAlign='center';x2.textBaseline='middle';x2.fillText('for you bubu',600,160,1160);
const im=x2.getImageData(0,0,1200,320).data,pts=[];
for(let y=0;y<320;y+=5)for(let x=0;x<1200;x+=5)if(im[(y*1200+x)*4+3]>140)pts.push([(x-600)/1100+(R()-.5)*.003,(160-y)/1100+(R()-.5)*.003]);
pts.sort(()=>R()-.5);
const NT=Math.min(pts.length,weak?1000:1700),N=NT+(weak?500:1400);
const F=Array.from({length:N},(_,i)=>({h:new V(R()*46-23,.6+R()*R()*5,9-R()*55),ph:R()*6.283,t:i<NT?pts[i]:null,delay:i<NT?(pts[i][0]+.5)*10+R()*1.5:0,born:R()}));
const fpos=new Float32Array(N*3),fa=new Float32Array(N),fc=new Float32Array(N);
F.forEach((f,i)=>fc[i]=R());
const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fpos,3));fg.setAttribute('a',new THREE.BufferAttribute(fa,1));fg.setAttribute('k',new THREE.BufferAttribute(fc,1));
U.fs={value:1};
const flies=new THREE.Points(fg,mat('attribute float a,k;uniform float px,fs;varying float va,vk;void main(){va=a;vk=k;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*fs*(.22+.14*k)/-m.z;}',
'varying float va,vk;void main(){float r=length(gl_PointCoord-.5)*2.;float g=exp(-r*r*5.)*.55+smoothstep(.3,.05,r);gl_FragColor=vec4(mix(vec3(1.,.76,.3),vec3(.75,1.,.45),step(.72,vk)),g*va);}',{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
flies.frustumCulled=false;scene.add(flies);

let textW=26,textY=10;
function size(){const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.fov=w<h?70:55;cam.updateProjectionMatrix();renderer.setPixelRatio(pr);renderer.setSize(w,h);
 const t=Math.tan(cam.fov*Math.PI/360);U.px.value=h*pr/(2*t);textW=Math.min(60*t*cam.aspect*.94,28);U.fs.value=Math.max(.6,textW/28)}
addEventListener('resize',size);size();

/* light over time: afternoon, golden hour, twilight, night */
const K={top:['#7fb2dc','#8f86bd','#2c2a58','#050b22'],fog:['#d9e6e8','#f3ab86','#6d5c8c','#111b3a'],sunCol:['#fff0cc','#ffab55','#b9607a','#000000'],amb:['#8c97a0','#8d6f72','#565279','#2b3a62']};
for(const k in K)K[k]=K[k].map(C);
const elev=[.6,.13,-.06,-.25];

/* input */
const m={x:0,y:0},ray=new THREE.Raycaster(),ndc=new THREE.Vector2(9,9),hit=new V(),plane=new THREE.Plane(new V(0,1,0),-1.2);let drag=null,pan=0;
const point=e=>{m.x=e.clientX/innerWidth*2-1;m.y=1-e.clientY/innerHeight*2;ndc.set(m.x,m.y);U.stir.value=1;
 ray.setFromCamera(ndc,cam);if(ray.ray.intersectPlane(plane,hit))U.mouse.value.copy(hit);else U.mouse.value.set(999,0,999)};
const el=$('g');
el.onpointermove=e=>{point(e);if(drag!==null){pan=Math.max(-6,Math.min(6,pan-(e.clientX-drag)*.015));drag=e.clientX}};
el.onpointerdown=e=>{point(e);drag=e.clientX;U.click.value.set(U.mouse.value.x,U.mouse.value.z,U.time.value)};
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);

/* sound: synthesised wind and birds */
let ac,master,muted=false,chirpAt=3;
function sound(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.98+(R()*2-1)*.02;d[i]=l*2.5}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),og=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=500;g.gain.value=.2;o.frequency.value=.11;og.gain.value=.08;
 o.connect(og);og.connect(g.gain);s.connect(f);f.connect(g);g.connect(master);s.start();o.start();$('snd').hidden=false}
function chirp(){const t=ac.currentTime,base=2600+R()*1200;for(let i=0;i<3;i++){const o=ac.createOscillator(),g=ac.createGain(),s=t+i*.14;o.frequency.setValueAtTime(base,s);o.frequency.exponentialRampToValueAtTime(base*1.35,s+.08);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.025,s+.02);g.gain.linearRampToValueAtTime(0,s+.1);o.connect(g);g.connect(master);o.start(s);o.stop(s+.11)}}
$('snd').onclick=()=>{muted=!muted;master.gain.value=muted?0:1;$('snd').textContent=muted?'sound off':'sound on'};

let start=null,skip=0,last=performance.now(),slow=0,frames=0;
$('enter').disabled=false;$('enter').textContent='click to enter';
$('enter').onclick=()=>{start=U.time.value;$('entry').classList.add('gone');$('enter').disabled=true;sound()};
addEventListener('keydown',e=>{if(e.key==='n'&&start!==null)skip=Math.max(skip,73-(U.time.value-start))});
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},v=new V();
function frame(now){requestAnimationFrame(frame);
 const dt=Math.min((now-last)/1000,.05);slow+=now-last;last=now;
 if(++frames===90){if(slow/90>30&&pr>.8){pr=Math.max(.8,pr-.3);size();$('dof').hidden=true}frames=slow=0}
 const t=U.time.value+=dt,age=start===null?0:t-start+skip;U.stir.value*=.95;
 const p=Math.max(0,Math.min(3,(age-28)/15)),i=Math.min(2,Math.floor(p)),q=p-i;
 for(const k in K)U[k].value.copy(K[k][i]).lerp(K[k][i+1],q);
 U.sunDir.value.set(-.5,elev[i]+(elev[i+1]-elev[i])*q,-1).normalize();
 const night=U.night.value=sm(p-2);
 const gather=age-90,look=sm(gather/8);
 cam.position.x+=(pan+m.x*1.1-cam.position.x)*.025;
 cam.position.y+=(4.1+m.y*.35-cam.position.y)*.025;
 cam.position.z=10-sm(age/40)*3+Math.sin(t*.12)*.3;
 cam.lookAt(cam.position.x*.55,1.2+look*3.6,-14);
 petals.forEach((o,j)=>{o.position.x+=dt*(.8+Math.sin(t+j)*.5);o.position.y-=dt*.28;o.rotation.x+=dt*(1+j%3*.4);o.rotation.z+=dt*.7;o.material.opacity=1-night*.7;
  if(o.position.y<.3||o.position.x>18)o.position.set(R()*30-20,3+R()*4,8-R()*30)});
 bm.opacity=1-sm(p-.8);
 birds.forEach((b,j)=>{b.position.x+=dt*2.2;if(b.position.x>110)b.position.x=-110;const a=b.geometry.attributes.position,f=Math.sin(t*5+j)*.5;a.setY(0,f);a.setY(2,f);a.needsUpdate=true});
 ray.setFromCamera(ndc,cam);
 textY=10.5;
 F.forEach((f,j)=>{const ph=f.ph;
  v.set(f.h.x+Math.sin(t*.31+ph)*1.3+Math.sin(t*.9+ph*3)*.3,f.h.y+Math.sin(t*.47+ph*2)*.6,f.h.z+Math.cos(t*.27+ph)*1.3);
  let k=0;
  if(f.t){k=sm((gather-f.delay)/7);
   const away=Math.max(0,Math.sin(t*.13+ph*9)-.985)*80*k;
   v.x+=(f.t[0]*textW+Math.sin(t*1.1+ph)*.04+away*Math.cos(ph)-v.x)*k;
   v.y+=(textY+f.t[1]*textW+Math.cos(t*1.3+ph)*.04+away*Math.sin(ph)-v.y)*k+Math.sin(k*3.14)*2;
   v.z+=(-22-v.z)*k}
  const d=ray.ray.distanceSqToPoint(v);if(d<2){const s=(2-d)*.22*(1-k*.7);v.x+=Math.cos(ph+t)*s;v.y+=Math.sin(ph+t)*s}
  fpos.set([v.x,v.y,v.z],j*3);
  fa[j]=sm((age-70-f.born*14)/4)*(.72+.28*Math.sin(t*(1.5+f.born*2)+ph*5))*(f.t?1:1-look*.35)});
 fg.attributes.position.needsUpdate=fg.attributes.a.needsUpdate=true;
 if(gather>19){v.set(0,textY-textW*.13,-22).project(cam);$('line').style.top=(1-v.y)*innerHeight/2+'px';$('line').style.opacity=.85}
 if(ac&&!muted&&p<1.5&&t>chirpAt){chirp();chirpAt=t+3+R()*7}
 renderer.render(scene,cam)}
requestAnimationFrame(frame);
})().catch(e=>{console.error(e);document.getElementById('enter').textContent='the garden couldn’t load: please refresh'});
