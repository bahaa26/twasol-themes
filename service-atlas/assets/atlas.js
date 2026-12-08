// Flat-shaded orthographic scene. Geometry, lighting and hit targets share world coordinates.
(() => {
  const stage = document.querySelector('.stage');
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pins = [...stage.querySelectorAll('.pin')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stations = [
    { key: 'web', x: -1.85, z: -1.65 },
    { key: 'marketing', x: 1.85, z: -1.65 },
    { key: 'voice', x: -1.85, z: 1.65 },
    { key: 'hardware', x: 1.85, z: 1.65 }
  ];
  let yaw = 0.52, targetYaw = yaw, selected = 'web', width, height, scale, frame;
  let origin = [0,0,0], group = '', hits = [], faces = [];
  const colors = new Map();
  const tau = Math.PI * 2;
  function color(hex, light) {
    if (!colors.has(hex)) colors.set(hex, [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)));
    return 'rgb('+colors.get(hex).map(v => Math.min(255,Math.round(v*light))).join(',')+')';
  }
  function face(points, material, light=1) {
    faces.push({ points: points.map(([x,y,z])=>[x+origin[0],y+origin[1],z+origin[2]]), fill:color(material,light), group });
  }
  // Extrude a clipped rectangular footprint. Front and side faces catch different amounts of light.
  function slab(x,y,z,w,h,d,material,bevel=.035) {
    const a=w/2,b=d/2,c=Math.min(bevel,a/2,b/2);
    const ring=[[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
    const base=ring.map(([u,v])=>[x+u,y,z+v]), top=base.map(([u,v,s])=>[u,v+h,s]);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      face([base[i],base[j],top[j],top[i]],material,[.52,.63,.72,.78,.85,.72,.60,.55][i]);
    }
    face(top,material,1.13);
  }
  const red='#e33033', redLight='#ff4849', steel='#aeb9c0', ash='#596069', black='#20242a', dark='#303740';
  function plate(s) {
    slab(0,-.05,0,3.28,.17,2.82,'#404852',.19);
    slab(0,.12,0,3.27,.045,2.82,s.key===selected?'#ff5149':'#92979a',.17);
    slab(0,.165,0,3.24,.10,2.79,'#3f454d',.17);
    for(const x of [-1.42,1.42]) for(const z of [-1.13,1.13]) slab(x,.27,z,.08,.013,.08,steel,.02);
    slab(0,.07,1.412,.85,.04,.014,s.key===selected?redLight:'#838991',0);
  }
  function monitor() {
    slab(0,.28,.10,1.13,.09,.72,steel,.07);
    slab(0,.36,-.02,.29,.42,.20,ash);
    slab(0,.69,-.02,2.32,1.42,.15,steel,.07);
    slab(0,.74,.072,2.24,1.32,.03,black);
    let screen=.102;
    const rect=(x,y,w,h,c)=>{screen+=.002;face([[x,y,screen],[x+w,y,screen],[x+w,y+h,screen],[x,y+h,screen]],c);};
    rect(-1.04,.85,2.08,1.12,'#d2d2c8');
    rect(-.97,1.78,1.93,.10,'#252931');
    rect(-.94,1.04,.77,.63,'#e74b43');
    rect(-.04,1.54,.83,.08,'#323840');
    rect(-.04,1.37,.63,.05,'#74777a');
    rect(-.04,1.19,.42,.09,'#de3b39');
    slab(0,.28,.83,1.33,.055,.39,ash);
    for(let row=0;row<3;row++) for(let i=0;i<11;i++) slab(-.56+i*.112,.339,.71+row*.095,.085,.018,.055,steel,.004);
  }
  function phone() {
    slab(0,.28,0,2.27,.23,1.63,'#95242c',.17);
    slab(0,.51,-.03,2.22,.27,1.56,red,.16);
    slab(.34,.79,-.37,.92,.055,.47,'#252f38');
    slab(.34,.846,-.37,.77,.01,.31,'#a1b8b9');
    for(let row=0;row<3;row++) for(let col=0;col<3;col++) slab(.02+col*.30,.79,.03+row*.23,.21,.062,.14,'#e0d6ca',.032);
    slab(-.69,.81,-.01,.39,.21,1.38,'#bf2228',.12);
    for(const z of [-.58,.58]) slab(-.68,.78,z,.63,.29,.49,redLight,.15);
    slab(-.69,1.00,-.01,.42,.13,1.25,red,.11);
  }
  function server() {
    for(const [x,z,h] of [[-.47,.14,1.69],[.46,-.16,1.99]]){
      slab(x,.28,z,.82,h,1.34,'#889099',.055);
      slab(x,.31,z+.68,.75,h-.07,.065,black,.035);
      const slots=Math.floor((h-.22)/.22);
      for(let i=0;i<slots;i++){
        const y=.46+i*.22;
        slab(x,y,z+.723,.69,.165,.045,dark,.012);
        slab(x-.23,y+.04,z+.75,.055,.076,.018,i%3===0?redLight:'#c7d4d9',.005);
        for(let j=0;j<4;j++) slab(x-.09+j*.093,y+.04,z+.75,.043,.074,.012,'#101418',.002);
      }
      for(let i=0;i<6;i++) slab(x,.285+h,z-.4+i*.14,.53,.009,.055,'#444d57',.007);
    }
  }
  // Successive circles form the flared casing, flanged rim and recessed mouth of the loudspeaker.
  function horn() {
    slab(0,.28,0,1.15,.11,.87,steel,.08);
    slab(0,.39,0,.25,.65,.24,ash);
    const axis=[-.84,.28,.48], length=Math.hypot(...axis), n=axis.map(v=>v/length);
    const side=[n[2],0,-n[0]], sideLength=Math.hypot(...side), u=side.map(v=>v/sideLength);
    const v=[n[1]*u[2],n[2]*u[0]-n[0]*u[2],-n[1]*u[0]];
    const ring=(t,r)=>Array.from({length:32},(_,i)=>{
      const a=i*tau/32;
      return n.map((k,j)=>[-.15,1.25,0][j]+k*t+r*(u[j]*Math.cos(a)+v[j]*Math.sin(a)));
    });
    const profiles=[[-.99,.20,ash],[-.79,.32,red],[-.36,.34,red],[.39,.65,redLight],[.77,.88,'#e3d8cc'],[.85,.90,'#f1e8de'],[.87,.80,'#985252'],[.43,.52,'#ac3335'],[-.15,.18,'#582529']];
    for(let i=1;i<profiles.length;i++){
      const a=ring(...profiles[i-1].slice(0,2)), b=ring(...profiles[i].slice(0,2));
      for(let j=0;j<32;j++){const k=(j+1)%32;face([a[j],a[k],b[k],b[j]],profiles[i][2],.75+.24*Math.sin((j+.5)*tau/32));}
    }
    face(ring(-.14,.18),'#292527');
  }
  const models={web:monitor,voice:phone,hardware:server,marketing:horn};
  // Use a depth buffer for fine details on the models when WebGL is available.
  function meshRenderer(){
    const surface=document.createElement('canvas');
    const gl=surface.getContext('webgl',{alpha:true,antialias:true});
    if(!gl)return null;
    const program=gl.createProgram();
    const sources=[
      [gl.VERTEX_SHADER,`
        attribute vec3 point;
        attribute vec3 tint;
        uniform vec2 angle;
        uniform vec2 size;
        varying vec3 pigment;
        void main(){
          float front=dot(point.xz,angle.yx);
          float right=point.x*angle.x-point.z*angle.y;
          float depth=front*.866+point.y*.50;
          gl_Position=vec4(right*size.x,-.11-(front*.50-point.y*.866)*size.y,-depth*.07,1.);
          pigment=tint;
        }`],
      [gl.FRAGMENT_SHADER,`precision mediump float; varying vec3 pigment;
        void main(){gl_FragColor=vec4(pigment,1.);}`]
    ];
    for(const [type,source] of sources){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [name,offset] of [['point',0],['tint',12]]){
      const id=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,24,offset);
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    const angle=gl.getUniformLocation(program,'angle'),size=gl.getUniformLocation(program,'size');
    let count=0;
    return {
      update(){
        const data=[];
        for(const f of faces){
          const rgb=f.fill.match(/\d+/g).map(v=>Number(v)/255);
          for(let i=1;i<f.points.length-1;i++){
            for(const p of [f.points[0],f.points[i],f.points[i+1]])data.push(...p,...rgb);
          }
        }
        count=data.length/6;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      },
      paint(){
        if(gl.isContextLost())return false;
        if(surface.width!==canvas.width||surface.height!==canvas.height){surface.width=canvas.width;surface.height=canvas.height;}
        gl.viewport(0,0,surface.width,surface.height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform2f(angle,Math.cos(yaw),Math.sin(yaw));gl.uniform2f(size,2*scale/width,2*scale/height);
        gl.drawArrays(gl.TRIANGLES,0,count);
        ctx.drawImage(surface,0,0,width,height);
        return true;
      }
    };
  }
  const renderer=meshRenderer();
  function rebuild(){
    faces=[];
    for(const s of stations){ origin=[s.x,0,s.z];group=s.key;plate(s);models[s.key](); }
    renderer?.update();
  }
  function project([x,y,z]){
    const c=Math.cos(yaw),s=Math.sin(yaw), forward=x*s+z*c;
    return [width*.5+scale*(x*c-z*s),height*.555+scale*(forward*.50-y*.866),forward*.866+y*.50];
  }
  function path(points){
    ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();
  }
  function grid(){
    ctx.save();ctx.strokeStyle='#c1c9d4';ctx.lineWidth=.65;
    for(let i=-12;i<=12;i++){
      ctx.globalAlpha=.11*Math.max(.13,1-Math.abs(i)/12);
      for(const ends of [[[i,-.17,-12],[i,-.17,12]],[[-12,-.17,i],[12,-.17,i]]]){
        const [a,b]=ends.map(project);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function draw(){
    ctx.clearRect(0,0,width,height);grid();
    for(const s of stations){
      const p=project([s.x,-.16,s.z+.15]);
      ctx.save();ctx.translate(p[0],p[1]);ctx.scale(scale*1.95,scale*.76);
      const shade=ctx.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,'#000b');shade.addColorStop(1,'#0000');ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    hits=faces.map(f=>{const pts=f.points.map(project);return {pts,fill:f.fill,group:f.group,depth:pts.reduce((sum,p)=>sum+p[2],0)/pts.length};}).sort((a,b)=>a.depth-b.depth);
    ctx.lineWidth=.6;
    if(!renderer?.paint()){
      for(const f of hits){path(f.pts);ctx.fillStyle=ctx.strokeStyle=f.fill;ctx.fill();ctx.stroke();}
    }
    for(const s of stations){
      const p=project([s.x,.0,s.z]);
      const pin=pins.find(el=>el.dataset.key===s.key);
      pin.style.left=p[0]+'px';pin.style.top=(p[1]+scale*.90)+'px';
    }
  }
  function resize(){
    width=stage.clientWidth;height=stage.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    scale=Math.min(width/10.4,height/7.15);
    draw();
  }
  function pick(key) {
    selected=key;
    for(const pin of pins) pin.setAttribute('aria-pressed',String(pin.dataset.key===key));
    for(const panel of panels) panel.hidden=panel.dataset.panel!==key;
    rebuild();draw();
  }
  function rotate(){
    const delta=targetYaw-yaw;
    if(reduce.matches||Math.abs(delta)<.002){yaw=targetYaw;frame=0;draw();return;}
    yaw+=delta*.18;draw();frame=requestAnimationFrame(rotate);
  }
  function modelAt(event){
    const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)*canvas.width/rect.width,y=(event.clientY-rect.top)*canvas.height/rect.height;
    for(let i=hits.length-1;i>=0;i--){path(hits[i].pts);if(ctx.isPointInPath(x,y))return hits[i].group;}
  }
  canvas.addEventListener('click',e=>{const key=modelAt(e);if(key)pick(key);});
  for(const pin of pins){pin.hidden=false;pin.addEventListener('click',()=>pick(pin.dataset.key));}
  stage.querySelector('.view-controls').hidden=false;
  for(const button of stage.querySelectorAll('[data-turn]'))button.addEventListener('click',()=>{
    targetYaw+=Number(button.dataset.turn)*Math.PI/2;
    if(!frame)rotate();
  });
  rebuild();resize();stage.classList.add('ready');
  document.querySelector('[data-instruction]').textContent='Select a model to see what it offers.';
  new ResizeObserver(resize).observe(stage);
})();
