import * as T from 'three';
import { C, clamp, lerp, smooth, rng, mat, glow, dyn, rb, Pen, bake, rest } from './kit.js';
import { blockGeometry } from './field.js';

const PAL=[['#f3f5f5','#14171b','#ffd21a','#2f55ff'],['#ffd21a','#14171b','#f3f5f5','#14171b'],['#2f55ff','#f3f5f5','#ffd21a','#1c37b8']];
function screen(k,info,s0){const cv=document.createElement('canvas');cv.width=Math.round(4.42*s0);cv.height=Math.round(3.04*s0);const p=new Pen(cv.getContext('2d'),s0),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;let pic=null,src='';
  const paint=()=>{const[P0,P1,P2,P3]=PAL[k],x=p.x,s=p.s;p.box(0,0,4.42,3.04,P0);const name=info[k]?info[k].name:'';
    if(pic){const iw=pic.naturalWidth,ih=pic.naturalHeight,r=4.42/2.76,sw=Math.min(iw,ih*r),sh=sw/r;x.drawImage(pic,(iw-sw)/2,0,sw,sh,0,.28*s,4.42*s,2.76*s)}
    else if(k==0){ // muzyka: odtwarzacz z falą i lista utworów
      p.text(name,.26,.68,.36,P1,{w:850,wide:1,max:3.2});p.box(.26,.98,3.9,.92,P1,.1);p.dot(.72,1.44,.27,P2);p.line([[.65,1.31],[.65,1.57],[.86,1.44],[.65,1.31]],P1,.05);
      for(let i=0;i<34;i++){const h=.08+.56*Math.abs(Math.sin(i*.55)*Math.cos(i*.21+.4));p.box(1.16+i*.085,1.44-h/2,.05,h,i<14?P2:'#7f8991',.025)}
      [0,1,2].forEach(i=>{const y=2.06+i*.31;p.box(.26,y,3.9,.25,'#dde2e4',.06);p.dot(.42,y+.125,.07,[P3,P1,P3][i]);p.box(.6,y+.095,[1.1,.8,1.3][i],.06,P1,.03);p.box(2.9,y+.095,.4,.05,'#9aa3a8',.02);p.box(3.6,y+.06,.44,.13,P2,.05)})}
    else if(k==1){ // diagnostyka: wykres na żywo i złącze OBD
      p.text(name,.26,.68,.36,P1,{w:850,wide:1,max:2.6});p.box(.26,.98,2.62,1.84,P1,.1);[0,1,2,3].forEach(i=>p.line([[.42,1.24+i*.4],[2.72,1.24+i*.4]],'#333b43',.012));
      const w=[];for(let i=0;i<=46;i++)w.push([.42+i*.05,1.66-.3*Math.sin(i*.42)*Math.exp(-(((i-22)/15)**2))]);p.line(w,'#ffd21a',.04);p.line([[.42,2.5],[.9,2.42],[1.3,2.2],[1.8,2.24],[2.3,2.02],[2.72,2.08]],'#8fa3ff',.035);
      p.box(3.04,.98,1.12,.86,'#f3f5f5',.1);p.line([[3.2,1.2],[4,1.2],[3.88,1.62],[3.32,1.62],[3.2,1.2]],C1,.045);[0,1,2,3,4].forEach(i=>{p.dot(3.36+i*.12,1.32,.03,C1);if(i<4)p.dot(3.42+i*.12,1.48,.03,C1)});
      p.box(3.04,1.96,1.12,.86,'#f3f5f5',.1);p.x.beginPath();p.x.arc(p.X(3.6),p.Y(2.56),.36*p.s,Math.PI,0);p.ink('#c9d0d4',.09);p.x.beginPath();p.x.arc(p.X(3.6),p.Y(2.56),.36*p.s,Math.PI,Math.PI*1.68);p.ink('#2f55ff',.09);p.line([[3.6,2.56],[3.74,2.28]],C1,.045);p.dot(3.6,2.56,.05,C1)}
    else{ // społeczność: wątki i samochód w garażu
      p.text(name,.26,.68,.36,P1,{w:850,wide:1,max:3});
      [0,1,2].forEach(i=>{const y=.98+i*.63;p.box(.26,y,2.42,.55,P1,.08);p.dot(.5,y+.2,.11,['#ffd21a','#14171b','#2f55ff'][i]);p.box(.72,y+.12,[1.5,1.2,1.65][i],.07,C1,.03);p.box(.72,y+.25,[1.1,1.4,.9][i],.05,'#aeb7bc',.02);p.box(.72,y+.38,.32,.1,'#dde2e4',.05).box(1.1,y+.38,.32,.1,'#dde2e4',.05)});
      p.box(2.82,.98,1.34,1.81,P3,.1);p.line([[2.98,2],[3.04,1.78],[3.2,1.74],[3.34,1.5],[3.72,1.5],[3.88,1.74],[4,1.8],[4.02,2],[2.98,2]],P1,.05);p.line([[3.26,1.73],[3.84,1.73]],P1,.035);p.dot(3.24,2.02,.1,P2).dot(3.78,2.02,.1,P2);p.box(3,2.34,.98,.08,P1,.04).box(3,2.5,.62,.06,'#8fa3ff',.03)}
    p.box(0,0,4.42,.28,'#14171b');['#ffd21a','#b9c0c4','#2f55ff'].forEach((f,i)=>p.dot(.17+i*.16,.14,.045,f));p.box(1.1,.06,2.2,.16,'#2a3037',.08);t.needsUpdate=true};
  const C1='#14171b';paint();
  {const u=info[k]&&info[k].image;if(u){const i=new Image();i.onload=()=>{pic=i;paint()};i.src=u}}return{t}}
function arrow(){const s=new T.Shape();[[0,0],[0,-1.5],[.36,-1.17],[.6,-1.72],[.86,-1.61],[.62,-1.07],[1.08,-1.05]].forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));s.closePath();
  const g=new T.Group();const o={depth:.16,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:3};
  const a=new T.Mesh(new T.ExtrudeGeometry(s,o),new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.35,roughness:.4}));
  const b=new T.Mesh(new T.ExtrudeGeometry(s,{...o,bevelSize:.13,depth:.05}),mat(C.INK));b.position.z=-.06;g.add(a,b);return g}

export async function buildWorld(q0, info) {
  const scene=new T.Scene(),root=new T.Group();scene.add(root);const R=rng(21);
  const dark=mat(0x23282f,{roughness:.55}),road=glow(C.Y,.9);
  root.add(rb(25,.6,25,.5,mat(0x191d22,{roughness:1,clearcoat:0,specularIntensity:.15}),0,-.3,0),rb(25.6,.22,25.6,.1,mat(C.Y),0,-.72,0));
  const spots=[{x:-6.3,z:3.4,r:.5},{x:1.2,z:-1.2,r:0},{x:7.2,z:4.6,r:-.45}],RX=[-9.4,-3,4.4,10.4],RZ=[-10,-3.6,4,10.2];
  RX.forEach(v=>{const a=new T.Mesh(new T.BoxGeometry(24,.03,.07),road);a.position.set(0,.02,v);root.add(a)});
  RZ.forEach(v=>{const a=new T.Mesh(new T.BoxGeometry(.07,.03,24),road);a.position.set(v,.02,0);root.add(a)});
  const boxes=[],win=[],d=new T.Object3D();
  for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){const x=i*1.6,z=j*1.6;if(RX.some(v=>Math.abs(z-v)<.8)||RZ.some(v=>Math.abs(x-v)<.8))continue;
    if(spots.some(s=>{const dx=x-s.x,dz=z-s.z,a=s.r+.1,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);return Math.abs(lx)<3.5&&lz>-1.5&&lz<7.5||Math.abs(lx)<2.7&&lz>0&&lz<13}))continue;if(R()<.12)continue;
    const h=.5+R()*1.4+(z<-3?R()*3.6:0)+(R()>.93?1.4:0),w=1.05+R()*.25;boxes.push([x,h,z,w]);
    for(let f=.35;f<h-.2;f+=.34)for(let q=-1;q<=1;q++){if(R()<.3)win.push([x+q*.3,f,z+w/2+.006,0]);if(R()<.24)win.push([x+w/2+.006,f,z+q*.3,Math.PI/2])}
    if(h>1.6&&R()<.6)boxes.push([x+.15,h+.22,z-.1,.4]);}
  const im=new T.InstancedMesh(blockGeometry(1,1,1,.04),dark,boxes.length);im.castShadow=im.receiveShadow=true;const cc=new T.Color();
  boxes.forEach(([x,h,z,w],i)=>{d.position.set(x,h/2,z);d.scale.set(w,h,w);d.rotation.set(0,0,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,cc.set([0xffffff,0xc9d2da,0xe9eef2][i%3]))});root.add(im);
  const wm=new T.InstancedMesh(new T.PlaneGeometry(.15,.17),new T.MeshBasicMaterial({color:0xffd86a}),win.length);d.scale.set(1,1,1);
  win.forEach(([x,y,z,r],i)=>{d.position.set(x,y,z);d.rotation.set(0,r,0);d.updateMatrix();wm.setMatrixAt(i,d.matrix)});root.add(wm);
  const screens=[];
  spots.forEach((s,k)=>{const g=dyn(new T.Group());g.position.set(s.x,0,s.z);g.rotation.y=s.r;const up=dyn(new T.Group());g.add(rb(4.9,.4,1.5,.12,mat(C.Y),0,.2,0));up.add(rb(4.7,3.35,.42,.16,mat(0x0f1215),0,2.1,0));
    const edge=glow([0xffffff,C.Y,0x6f8bff][k],1.8);const eg=dyn(rb(4.86,3.51,.3,.2,edge,0,2.1,-.02));up.add(eg);
    const sc=screen(k,info,q0.density*2.2);screens.push(sc);const p=new T.Mesh(new T.PlaneGeometry(4.42,3.04),new T.MeshBasicMaterial({map:sc.t,toneMapped:false}));p.position.set(0,2.1,.222);up.add(p);g.add(up);
    const l=new T.PointLight([0xffffff,C.Y,0x6f8bff][k],34,10,1.5);l.position.set(0,3,2.6);g.add(l);
    const rp=new T.Mesh(new T.RingGeometry(.82,1,48),new T.MeshBasicMaterial({color:[0x2f55ff,0x14171b,0xffffff][k],transparent:true,depthWrite:false,toneMapped:false}));rp.position.set(.9,1.75,.25);up.add(rp);
    Object.assign(s,{pick:g,up,eg,l,rp,h:0,tap:0});g.userData.k=k;root.add(g)});
  const ptr=arrow();ptr.children.forEach(m=>m.material.userData={});scene.add(ptr);
  const cars=[];for(let i=0;i<14;i++){const m=dyn(rb(.42,.12,.16,.05,glow(i%3?0xffe9a0:0x8fa3ff,2.6)));root.add(m);cars.push([m,i%2,[...RX,...RZ][(i*3)%4+(i%2?4:0)],R()*24,1+R()*1.6])}
  const key=new T.DirectionalLight(0xbfd0ff,1.5);key.position.set(-12,18,9);key.castShadow=true;const s=key.shadow;s.mapSize.set(q0.shadow,q0.shadow);Object.assign(s.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:60});s.bias=-.0006;s.normalBias=.03;scene.add(key);
  const rim=new T.DirectionalLight(C.Y,1.7);rim.position.set(14,7,-14);scene.add(rim);scene.environmentIntensity=.4;
  const targets=spots.map((s,k)=>{const m=new T.Mesh(new T.BoxGeometry(4.9,3.6,.5),new T.MeshBasicMaterial());m.position.y=2.1;m.material.visible=false;m.userData.k=k;s.up.add(m);return m});
  await rest(true);const baked=await bake(root,{roughness:.8});scene.add(...baked.meshes);
  const ray=new T.Raycaster(),A=new T.Vector3(),B=new T.Vector3(),show={v:1};
  const hit=(p,cam)=>{ray.setFromCamera(p,cam);const h=ray.intersectObjects(targets.filter((m,k)=>spots[k].pick.visible),false)[0];return h?h.object.userData.k:-1};
  return{scene,root,spots,hit,update(o){ // rot,t,w[3],q,ptr,cam,snap
    root.rotation.y=o.rot;
    const hov=o.ptr?hit(o.ptr,o.cam):-1,ease=o.snap?1:.14;
    // a pointer visits each screen in turn and clicks it, until someone takes over
    const cyc=o.t/2.7,k=Math.floor(cyc)%3,f=cyc%1,press=smooth(.56,.63,f)*(1-smooth(.66,.76,f));
    show.v+=((o.q<.08&&!o.ptr?1:0)-show.v)*(o.snap?1:.1);
    spots.forEach((s,i)=>{const y=-4.6*o.q*(1-o.w[i]);s.pick.position.y=y;s.pick.visible=y>-4.4;const near=i===k&&!o.ptr?show.v:0,lead=near*smooth(.4,.56,f)*(1-smooth(.85,1,f));
      s.h+=((hov===i?1:lead*.75)-s.h)*ease;s.up.position.y=s.h*.42-press*near*.2;s.up.rotation.x=-s.h*.05;s.eg.visible=s.h>.03;s.eg.scale.setScalar(.965+.035*s.h);s.l.intensity=34+46*s.h;
      const rf=clamp((f-.6)/.36);s.rp.visible=near>.05&&rf>0&&rf<1;s.rp.scale.setScalar(.12+rf*1.15);s.rp.material.opacity=(1-rf)*.9*near});
    scene.updateMatrixWorld();const at=(i,v)=>spots[i].up.localToWorld(v.set(.9,1.75,.75));at((k+2)%3,A);at(k,B);A.lerp(B,smooth(0,.46,f));A.y+=Math.sin(Math.PI*smooth(0,.46,f))*1.6;
    ptr.visible=show.v>.02;ptr.position.copy(A);ptr.quaternion.copy(o.cam.quaternion);ptr.scale.setScalar((o.compact?1.5:1.25)*show.v*(1-.17*press));
    cars.forEach(([m,v,c,p,sp])=>{const q=((p+o.t*sp)%24)-12;m.position.set(v?c:q,.1,v?q:c);m.rotation.y=v?Math.PI/2:0});baked.sync();return hov}}
}
