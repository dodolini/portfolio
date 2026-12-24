import * as T from 'three';
import { C, clamp, lerp, smooth, rng, mat, glow, dyn, rb, Pen, bake, rest } from './kit.js';
import { blockGeometry } from './field.js';

const PAL=[['#f3f5f5','#14171b','#ffd21a','#2f55ff'],['#ffd21a','#14171b','#f3f5f5','#14171b'],['#2f55ff','#f3f5f5','#ffd21a','#1c37b8']];
function screen(k,info,s0){const cv=document.createElement('canvas');cv.width=Math.round(4.42*s0);cv.height=Math.round(3.04*s0);const p=new Pen(cv.getContext('2d'),s0),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;let pic=null,src='';
  const paint=()=>{const[P0,P1,P2,P3]=PAL[k],x=p.x,s=p.s;p.box(0,0,4.42,3.04,P0);const name=info[k]?info[k].name:'';
    if(pic){const iw=pic.naturalWidth,ih=pic.naturalHeight,r=4.42/2.76,sw=Math.min(iw,ih*r),sh=sw/r;x.drawImage(pic,(iw-sw)/2,0,sw,sh,0,.28*s,4.42*s,2.76*s)}
    else if(k==0){p.text(name,.24,.92,.34,P1,{w:850,wide:1,max:2});p.box(.24,1.2,1.7,.06,'#aeb7bc',.03).box(.24,1.34,1.4,.06,'#aeb7bc',.03).box(.24,1.56,.86,.27,P2,.08);p.box(2.45,.5,1.74,1.42,P3,.08);p.dot(3.62,.98,.3,P2);p.line([[2.6,1.75],[2.95,1.3],[3.2,1.55],[3.5,1.2],[4.05,1.75]],'#fff',.05);[0,1,2].forEach(i=>{p.box(.24+i*1.35,2.1,1.24,.72,'#dde2e4',.06);p.box(.34+i*1.35,2.2,.36,.36,[P1,P2,P3][i],.05);p.box(.8+i*1.35,2.26,.55,.06,P1,.03).box(.8+i*1.35,2.4,.4,.05,'#aeb7bc',.02)})}
    else if(k==1){p.box(.24,.5,3.94,.8,P1,.08);p.text(name,.44,.9,.34,P2,{w:850,wide:1,max:2.6});p.box(3.2,.77,.78,.26,P2=='#f3f5f5'?'#ffd21a':P2,.08);[0,1,2,3].forEach(i=>{const a=.24+i*1.005;p.box(a,1.45,.92,1,'#f3f5f5',.06);[()=>p.dot(a+.46,1.95,.27,C1),()=>p.box(a+.24,1.7,.44,.5,'#2f55ff',.06),()=>{p.box(a+.3,1.8,.32,.45,C1,.04);p.dot(a+.46,1.76,.13,C1,.04)},()=>{p.dot(a+.46,1.95,.27,'#2f55ff',.09)}][i]();p.box(a,2.56,.6,.07,P1,.03).box(a,2.7,.36,.06,P1,.03)})}
    else{p.box(0,.28,1,2.76,P3);[0,1,2,3,4].forEach(i=>{if(!i)p.box(.08,.5,.84,.26,'#2f55ff',.05);p.dot(.22,.63+i*.32,.05,i?'#8fa3ff':P2);p.box(.36,.6+i*.32,.42,.06,i?'#8fa3ff':'#fff',.03)});p.text(name,1.18,.62,.24,P1,{w:800,wide:1,max:2});p.box(1.18,.86,3.02,1.12,P1,.07);const h=[.34,.52,.44,.7,.58,.84,.72,.95,.62];h.forEach((v,i)=>p.box(1.32+i*.31,1.88-v*.88,.2,v*.88,i==7?'#ffd21a':'#2f55ff',.03));p.box(1.18,2.1,1.44,.76,P1,.07).box(2.76,2.1,1.44,.76,P1,.07);p.line([[1.3,2.7],[1.6,2.45],[1.9,2.56],[2.2,2.3],[2.5,2.38]],'#2f55ff',.04);p.dot(3.18,2.48,.22,'#2f55ff',.1);p.box(3.55,2.36,.5,.06,'#14171b',.03).box(3.55,2.52,.36,.06,'#aeb7bc',.03)}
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
