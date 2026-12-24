import * as T from 'three';
import { C, clamp, lerp, smooth, rng, mat, glow, dyn, rb, cyl, bar, decal, bake, rest } from './kit.js';
const W=10,D=6.6,P=.3,top=P/2;
const TXT={
 pl:{url:'twojastrona.pl',brand:'Logo',nav:['Oferta','O nas','Kontakt'],h:['Twoja strona','zaczyna się tu'],p:['Jasny nagłówek, dobre zdjęcie','i jeden wyraźny przycisk.'],b1:'Zaczynamy',b2:'Więcej',cards:[['Wiadomości','Od klientów'],['Kalendarz','Rezerwacje'],['Płatności','Online']],
  err:"'Podaj e-mail'",files:['zamowienia.ts','baza.ts','mail.ts','strona.tsx'],db:['Zamówienia','Klienci','Produkty','Płatności','Pliki'],srv:'serwer'},
 en:{url:'yourwebsite.com',brand:'Logo',nav:['Services','About','Contact'],h:['Your website','starts here'],p:['A clear headline, a good photo','and one obvious button.'],b1:'Get started',b2:'More',cards:[['Messages','From clients'],['Calendar','Bookings'],['Payments','Online']],
  err:"'Add an e-mail'",files:['orders.ts','database.ts','mail.ts','page.tsx'],db:['Orders','Customers','Products','Payments','Files'],srv:'server'}};

export async function buildStack(q0, lang) {
  const L=TXT[lang]||TXT.pl;
  const scene=new T.Scene(),root=new T.Group();scene.add(root);
  const M={w:mat(C.WHITE),ink:mat(C.INK),grey:mat(C.GREY),y:mat(C.Y),b:mat(C.BLUE),gr:mat(C.GRAPH),mid:mat(0xdde2e4),steel:mat(0x8b949b),dk:mat(0x1f252c)};
  const layers=[],tiles=[[],[],[],[]];
  const layer=(m,draw,o)=>{const g=dyn(new T.Group());g.add(rb(W,P,D,.14,m));if(draw){const d=decal(9.7,6.3,draw,{...o});d.position.y=top+.002;g.add(d)}root.add(g);layers.push(g);return g};
  // a raised piece with print on top; it lifts when touched
  const tile=(li,x,z,w,d,h,m,draw,o={})=>{const g=dyn(new T.Group());g.position.set(x,top,z);const b=rb(w,h,d,o.r??.08,m,0,h/2-.02,0);g.add(b);if(draw){const p=decal(w,d,draw,{basic:o.basic});p.position.y=h-.015;g.add(p);}
    Object.assign(g.userData,{w,d,amp:o.amp??.6,body:b,v:0});layers[li].add(g);tiles[li].push(g);return g};

  /* 0. Interface: a finished shop page */
  layer(M.w,p=>{p.text(L.brand,.28,.86,.34,'#14171b',{w:850,wide:1});L.nav.forEach((n,i)=>p.text(n,5.2+i*1.1,.86,.2,'#14171b',{w:600}));
    p.line([[9.25,.78],[9.5,.78]],'#14171b',.035).line([[9.25,.86],[9.5,.86]],'#14171b',.035).line([[9.25,.94],[9.5,.94]],'#14171b',.035);
    L.p.forEach((n,i)=>p.text(n,.3,2.94+i*.25,.19,'#4b5359',{w:500}))});
  tile(0,0,-2.93,9.6,.46,.16,M.ink,p=>{['#ffd21a','#b9c0c4','#2f55ff'].forEach((c,i)=>p.dot(.3+i*.27,.23,.075,c));p.box(2.7,.08,4.2,.3,'#2a3037',.15);p.text(L.url,4.8,.235,.17,'#d5dadd',{w:500,align:'center'});p.line([[9.1,.23],[9.35,.23]],'#b9c0c4',.03).line([[9.225,.105],[9.225,.355]],'#b9c0c4',.03)},{amp:.25});
  tile(0,-2.55,-1.17,4.5,1.3,.12,M.w,p=>L.h.forEach((n,i)=>p.text(n,.1,.36+i*.6,.55,'#14171b',{w:850,wide:1,max:4.3})),{amp:.1});
  const btn=tile(0,-3.72,.76,2.05,.54,.3,M.y,p=>p.text(L.b1,1.025,.28,.21,'#14171b',{w:750,align:'center'}),{r:.14,amp:.26});
  tile(0,-1.75,.76,1.5,.54,.2,M.mid,p=>{p.text(L.b2,.62,.28,.21,'#14171b',{w:700,align:'center'});p.line([[1.15,.18],[1.26,.28],[1.15,.38]],'#14171b',.035)},{r:.14,amp:.4});
  const pic=tile(0,2.5,-.5,4.55,2.95,.14,M.b,p=>{for(let i=0;i<5;i++)p.dot(2.9,1.75,.6+i*.42,'rgba(255,255,255,.16)',.02);[0,1,2].forEach(i=>p.dot(.36+i*.24,2.68,.06,i?'rgba(255,255,255,.45)':'#fff'))},{r:.14,amp:.5});
  // the universal "picture": hills, sun and clouds standing out of the photo
  const view=new T.Group();view.scale.setScalar(.86);view.position.set(-.05,.12,.4);pic.add(view);
  const hill=(x,z,h,w,m,cap)=>{const g=dyn(new T.Group());const c=new T.Mesh(new T.ConeGeometry(w,h,4,1),m);c.rotation.y=Math.PI/4;c.position.y=h/2;g.add(c);if(cap){const k=.34,t=new T.Mesh(new T.ConeGeometry(w*k*1.04,h*k*1.04,4,1),cap);t.rotation.y=Math.PI/4;t.position.y=h*(1-k/2)+.012;g.add(t)}g.position.set(x,0,z);view.add(g);return g};
  const navy=mat(0x1b3bd6,{flat:true}),ink2=mat(C.INK,{flat:true}),snow=mat(C.WHITE,{flat:true});
  const hills=[hill(-.55,0,1.75,1.15,ink2,snow),hill(.75,.25,1.2,.95,navy,snow),hill(-1.5,.45,.8,.68,navy,null)];
  const sun=dyn(new T.Mesh(new T.SphereGeometry(.36,32,20),mat(C.Y)));view.add(sun);
  const clouds=[[-1.45,1.15,.1,.9],[.3,1.5,.6,.7]].map(([x,y,z,k])=>{const g=dyn(new T.Group());[[0,0,.23],[.27,-.04,.18],[-.27,-.05,.17],[.08,.1,.18]].forEach(([a,b,q])=>{const m=new T.Mesh(new T.SphereGeometry(q,16,12),M.w);m.position.set(a,b,0);g.add(m)});g.scale.setScalar(k);g.position.set(x,y,z);g.userData.x=x;view.add(g);return g});
  L.cards.forEach(([n,q],i)=>{const g=tile(0,-3.2+i*3.2,2.15,3,1.72,.18,M.mid,p=>{p.box(.12,.12,1.15,1.48,'#f3f5f5',.1);p.text(n,1.42,.46,.225,'#14171b',{w:750,max:1.5});p.text(q,1.42,.76,.175,'#4b5359',{w:500,max:1.5});p.box(1.42,1.1,.42,.42,i==1?'#ffd21a':'#14171b',.21);const c=i==1?'#14171b':'#fff';p.line([[1.53,1.31],[1.73,1.31]],c,.035).line([[1.63,1.21],[1.63,1.41]],c,.035)});
    const o=dyn(new T.Group());o.position.set(-.81,.18,0);
    if(i==0){o.add(rb(.92,.62,.1,.05,M.w,0,.42,0));const f=new T.Shape();f.moveTo(-.44,.29);f.lineTo(.44,.29);f.lineTo(0,-.08);f.closePath();const q=new T.Mesh(new T.ExtrudeGeometry(f,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),M.b);q.position.set(0,.42,.05);o.add(q);const n=new T.Mesh(new T.SphereGeometry(.13,28,20),M.y);n.position.set(.44,.72,.06);o.add(n)}
    if(i==1){o.add(rb(.86,.78,.12,.06,M.w,0,.42,0),rb(.86,.2,.14,.05,M.b,0,.73,0));[-.22,.22].forEach(x=>o.add(cyl(.035,.16,M.ink,x,.86,0,16)));for(let a=0;a<4;a++)for(let b=0;b<3;b++)o.add(rb(.12,.1,.03,.015,a==2&&b==1?M.y:M.grey,-.27+a*.18,.52-b*.16,.065))}
    if(i==2){o.add(rb(1,.62,.07,.035,M.ink,0,.4,0),rb(1.005,.12,.075,.02,M.grey,0,.55,0),rb(.2,.15,.03,.02,M.y,-.32,.34,.035));[0,1,2].forEach(a=>o.add(rb(.14,.035,.02,.01,M.w,-.02+a*.18,.2,.035)));o.add(rb(.94,.58,.06,.035,M.b,.1,.5,-.16))}
    o.rotation.x=-.32;
    g.add(o);g.userData.obj=o});

  /* 1. Code: a real order endpoint in an editor */
  const K='#8fa3ff',ST='#ffd21a',TX='#e8edf0',DM='#8d979f',FN='#9fe0ff';
  const code=[[0,[['// '+(lang==='en'?'a new order comes in':'przyszło nowe zamówienie'),DM]]],[0,[['export async function ',K],['POST',FN],['(req) {',TX]]],[1,[['const ',K],['order = ',TX],['await ',K],['req.',TX],['json',FN],['()',TX]]],[1,[['if ',K],['(!order.email) {',TX]]],[2,[['return ',K],['error',FN],['(',TX],[L.err,ST],[')',TX]]],[1,[['}',TX]]],[1,[['const ',K],['saved = ',TX],['await ',K],['db.orders.',TX],['add',FN],['(order)',TX]]],[1,[['await ',K],['pay.',TX],['charge',FN],['(saved.total)',TX]]],[1,[['await ',K],['mail.',TX],['send',FN],['(saved.email)',TX]]],[1,[['return ',K],['Response.',TX],['json',FN],['(saved)',TX]]],[0,[['}',TX]]]];
  layer(M.ink,p=>{p.box(1.95,.58,.012,5.5,'#333b43')},{basic:1});
  tile(1,0,-2.93,9.6,.42,.12,M.dk,p=>{p.box(1.88,.05,1.9,.37,'#14171b',.06);p.box(1.88,.05,1.9,.035,'#ffd21a');p.text(L.files[0],2.05,.24,.17,'#fff',{mono:1,w:600});p.text(L.files[1],4.0,.24,.17,DM,{mono:1,w:500});['#ffd21a','#b9c0c4','#2f55ff'].forEach((c,i)=>p.dot(.3+i*.25,.21,.07,c))},{amp:.2,basic:1});
  tile(1,-3.92,.3,1.7,5.4,.1,M.dk,p=>{L.files.forEach((f,i)=>{if(!i)p.box(.06,.22,1.58,.36,'#333b43',.07);p.box(.16,.31+i*.42,.14,.18,[ST,K,FN,ST][i],.03);p.text(f,.38,.41+i*.42,.15,i?'#b4bcc2':'#fff',{mono:1,w:i?500:700,max:1.24})});
    p.box(.14,2.35,1.42,.01,'#3a434c');[1.1,.8,1.25,.6,.95,1.1,.7].forEach((w,i)=>p.box(.16,2.6+i*.32,w,.09,'#3a434c',.04))},{amp:.15,basic:1});
  const lines=code.map(([ind,parts],i)=>tile(1,.98,-2.36+i*.49,7.7,.42,.12,mat(0xffffff),p=>{p.text(String(i+1),.36,.215,.17,'#7f8991',{mono:1,w:500,align:'right'});let x=.6+ind*.42;parts.forEach(([t,c])=>{x+=p.text(t,x,.215,.235,c,{mono:1,w:600})})},{amp:.5,r:.05,basic:1}));
  const caret=dyn(rb(.05,.05,.3,.02,glow(C.Y,2.4),0,0,0));layers[1].add(caret);

  /* 2. Server: hot-swap modules, cables, fans */
  layer(M.gr,p=>{for(let i=0;i<46;i++)for(let j=0;j<3;j++){p.dot(.3+i*.2,.16+j*.14,.035,'#14171b');p.dot(.3+i*.2,5.86+j*.14,.035,'#14171b')}
    p.box(7.25,.55,2.2,5.2,'rgba(255,255,255,.18)',.15,.02);p.text(L.srv+' 01',.3,3.15,.2,'#aab3ba',{w:700})});
  const blades=[],leds=[];const under=glow(C.Y,2.2);
  for(let r=0;r<2;r++)for(let c=0;c<5;c++){const n=r*5+c+1,x=-4.05+c*1.32,z=r?1.62:-1.62;
    const g=tile(2,x,z,1.18,2.3,.72,M.ink,p=>{p.box(.07,.07,1.04,2.16,'#262c33',.06);for(let i=0;i<9;i++)p.box(.17,.62+i*.12,.84,.055,'#0c0e11',.027);
      p.box(.17,.17,.84,.32,'#e9eded',.04);p.text((n<10?'0':'')+n,.25,.335,.2,'#14171b',{w:800});for(let i=0;i<5;i++)p.box(.62+i*.065,.24,.028+(i*n%3)*.01,.18,'#14171b');
      p.box(.17,1.78,.84,.38,'#14171b',.04);[[.12,.12],[1.06,.12],[.12,2.18],[1.06,2.18]].forEach(q=>p.dot(q[0],q[1],.025,'#8b949b'))},{amp:1.0,r:.06});
    const face=decal(1.08,.6,p=>{for(let i=0;i<4;i++){p.box(.05+i*.25,.06,.22,.34,'#303740',.02);p.box(.08+i*.25,.1,.16,.02,'#8b949b').box(.08+i*.25,.15,.16,.02,'#8b949b')}for(let i=0;i<5;i++)p.box(.06+i*.13,.46,.09,.08,'#8b949b',.01)},{wall:1});face.position.set(0,.34,1.155);g.add(face);
    const u=dyn(rb(.95,.05,2.05,.02,under,0,-.03,0));u.visible=false;g.add(u);
    for(let i=0;i<6;i++)leds.push({g,x:-.34+(i%6)*.136,z:.66,k:n*7+i*13});blades.push({g,u,x,z,r})}
  const lm=new T.InstancedMesh(new T.BoxGeometry(.075,.05,.075),new T.MeshBasicMaterial({toneMapped:false}),leds.length*2);lm.frustumCulled=false;layers[2].add(lm);
  const cab=[M.y,M.b,M.grey];
  const tube=(p,r,m)=>{const g=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)),false,'catmullrom',.3),40,r,10),m);layers[2].add(g)};
  [-.16,0,.16].forEach((z,i)=>tube([[-4.6,top+.1,z],[-1,top+.1,z],[2.2,top+.1,z],[2.6,top+.1,z]],.05,cab[i]));
  blades.forEach((b,i)=>{const e=b.r?.47:-.47;tube([[b.x+.2,top+.1,b.r?.16:-.16],[b.x,top+.12,e*.75],[b.x,top+.3,e]],.035,cab[i%3])});
  tile(2,3.65,0,2.1,.62,.4,M.dk,p=>{for(let i=0;i<8;i++){p.box(.14+i*.235,.12,.17,.17,'#0c0e11',.02);p.dot(.225+i*.235,.42,.035,i%3?'#ffd21a':'#8fa3ff')}},{amp:.3});
  const fans=[];[-1.75,1.75].forEach((z,i)=>{const g=tile(2,3.65,z,2.1,2.1,.3,M.ink,p=>{p.dot(1.05,1.05,.96,'#0a0c0e');[[.14,.14],[1.96,.14],[.14,1.96],[1.96,1.96]].forEach(q=>p.dot(q[0],q[1],.05,'#8b949b'))},{r:.12,amp:.35});
    const f=dyn(new T.Group());for(let k=0;k<9;k++){const b=rb(.66,.035,.36,.015,M.w);b.position.x=.5;b.rotation.x=.55;const q=new T.Group();q.rotation.y=k*Math.PI*2/9;q.add(b);f.add(q)}f.add(cyl(.24,.2,M.y));const hub=cyl(.12,.03,M.ink,0,.11,0);f.add(hub);f.position.y=.42;g.add(f);
    [.96,.68,.4].forEach(r=>{const t=new T.Mesh(new T.TorusGeometry(r,r>.9?.07:.018,10,64),r>.9?M.y:M.steel);t.rotation.x=Math.PI/2;t.position.y=r>.9?.34:.62;g.add(t)});
    for(let k=0;k<4;k++){const a=k*Math.PI/4;g.add(bar([Math.cos(a)*.95,.62,Math.sin(a)*.95],[-Math.cos(a)*.95,.62,-Math.sin(a)*.95],.014,M.steel))}fans.push({f,s:0,g})});
  const NP=30,pk=new T.InstancedMesh(new RoundedBoxLite(),new T.MeshBasicMaterial({color:0xfff0a8,toneMapped:false}),NP);pk.frustumCulled=false;layers[2].add(pk);
  const pks=Array.from({length:NP},(_,i)=>({t:i/NP,b:i%10,v:.8+((i*37)%10)/20}));

  /* 3. Database: collections and the records moving between them */
  const DB=[[-3.35,-1.55,4],[0,.75,6],[3.3,-1.6,3],[3.35,1.75,5],[-3.35,1.75,3]];
  layer(M.y,p=>{const c='rgba(20,23,27,.85)',o=(x,z)=>[x+4.85,z+3.15];DB.forEach(([x,z],i)=>{if(i==1)return;const a=o(x,z),b=o(0,.75);p.line([a,[b[0]+(a[0]<b[0]?-.45:.45)*(i<3?1:.8),a[1]],[b[0]+(a[0]<b[0]?-.45:.45)*(i<3?1:.8),b[1]],b],c,.05);p.line([[a[0],a[1]+.14],[b[0]+(a[0]<b[0]?-.62:.62),a[1]+.14],[b[0]+(a[0]<b[0]?-.62:.62),b[1]+.1],b],'rgba(20,23,27,.35)',.025)});
    DB.forEach(([x,z],i)=>{const a=o(x,z);p.dot(a[0],a[1],1.2,c,.03);for(let k=0;k<36;k++){const q=k*Math.PI/18;p.line([[a[0]+Math.cos(q)*1.2,a[1]+Math.sin(q)*1.2],[a[0]+Math.cos(q)*1.27,a[1]+Math.sin(q)*1.27]],c,.018)}});
    for(let i=0;i<5;i++)p.box(3.55+i*.55,.3,.42,.24,c,.03,.02);for(let i=0;i<5;i++)p.box(3.55+i*.55,.6,.42,.12,c,.03)});
  const side=n=>p=>{p.box(0,0,6.28,.2,n?'#e9eded':'#1b2026');for(let i=0;i<32;i++){const a=.02+i*.19625;p.box(a,.05,.12,.1,n?'#aeb7bc':'#3d4650');if(i%4===1)p.box(a+.025,.075,.07,.05,'#ffd21a');if(i%7===2)p.box(a+.025,.075,.07,.05,'#2f55ff')}};
  const stacks=DB.map(([x,z,n],i)=>{const g=new T.Group();g.position.set(x,top,z);const discs=[];for(let k=0;k<n;k++){const u=k%2,q=dyn(new T.Group());q.add(cyl(1,.21,u?M.w:M.ink,0,0,0,48));q.add(decal(6.28,.2,side(u),{geo:new T.CylinderGeometry(1.002,1.002,.2,48,1,true)}));const e=new T.Mesh(new T.TorusGeometry(.99,.014,4,48),M.steel);e.rotation.x=Math.PI/2;e.position.y=.1;q.add(e);
      const last=k==n-1,ink=u?'#14171b':'#f3f5f5';const d=decal(1.9,1.9,p=>{p.dot(.95,.95,.86,u?'#aeb7bc':'#4a545e',.016);p.dot(.95,.95,.8,u?'#c9d0d4':'#333b43',.01);if(last){p.text(L.db[i],.95,.86,.25,ink,{w:800,align:'center',max:1.5});for(let b=0;b<3;b++)p.box(.5+b*.32,1.12,.26,.07,b==i%3?'#ffd21a':(u?'#aeb7bc':'#5a646d'),.03)}else{p.dot(.95,.95,.3,u?'#aeb7bc':'#4a545e',.03);for(let a=0;a<12;a++){const t=a*Math.PI/6;p.line([[.95+Math.cos(t)*.42,.95+Math.sin(t)*.42],[.95+Math.cos(t)*.72,.95+Math.sin(t)*.72]],u?'#aeb7bc':'#4a545e',.035)}}});
      d.position.y=.108;q.add(d);q.position.y=.1+k*.225;g.add(q);discs.push(q)}
    const halo=dyn(new T.Mesh(new T.TorusGeometry(1.2,.035,6,56),glow(0xffffff,1.6)));halo.rotation.x=Math.PI/2;halo.position.y=.03;halo.visible=false;g.add(halo);layers[3].add(g);return{g,discs,v:0,n,x,z,halo}});
  const NR=q0.records,rec=new T.InstancedMesh(new RoundedBoxLite(),new T.MeshStandardMaterial({roughness:.35}),NR);rec.castShadow=true;rec.frustumCulled=false;layers[3].add(rec);
  const Rn=rng(5),recs=Array.from({length:NR},(_,i)=>({s:i%5,d:(i*3+1)%5===i%5?(i+2)%5:(i*3+1)%5,t:Rn(),v:.7+Rn()*.6,o:Rn()*6.28,k:.12+Rn()*.38}));
  const cc=new T.Color();recs.forEach((r,i)=>rec.setColorAt(i,cc.set([C.INK,C.BLUE,C.WHITE,C.BLUE][i%4])));

  /* links, floor, light */
  const rods=[],pulses=[];const rm=glow(C.Y,.7),pm=glow(0xffe680,3);
  [[-4.75,-3.05],[4.75,-3.05],[-4.75,3.05],[4.75,3.05]].forEach(([x,z])=>{const m=dyn(cyl(.035,1,rm,x,0,z,8));root.add(m);rods.push(m)});
  for(let i=0;i<8;i++){const s=dyn(new T.Mesh(new T.SphereGeometry(.11,12,8),pm));root.add(s);pulses.push(s)}
  const pts=[];const ln=(a,b,c,d)=>pts.push(a,0,b,c,0,d);for(let i=-10;i<=10;i++){ln(i*1.6,-16,i*1.6,16);ln(-16,i*1.6,16,i*1.6)}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const gm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(C.INK)},o:{value:.22}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 c;uniform float o;void main(){gl_FragColor=vec4(c,o*(1.-smoothstep(5.,15.,length(p.xz))));}'});
  const grid=new T.LineSegments(lg,gm);grid.position.y=-.5;scene.add(grid);
  const fl=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.26}));fl.rotation.x=-Math.PI/2;fl.position.y=-.51;fl.receiveShadow=true;scene.add(fl);
  const key=new T.DirectionalLight(0xffffff,2.6);key.position.set(-9,20,8);key.castShadow=true;const s=key.shadow;s.mapSize.set(q0.shadow,q0.shadow);Object.assign(s.camera,{left:-11,right:11,top:13,bottom:-11,near:1,far:56});s.bias=-.0006;s.normalBias=.03;s.radius=4;scene.add(key,key.target);
  const rim=new T.PointLight(C.Y,0,40,1.4);rim.position.set(7,4,-7);const cool=new T.PointLight(0x7c95ff,0,40,1.4);cool.position.set(-8,3,7);scene.add(rim,cool);
  const base=[3.0,2.3,1.2,0],ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3(),wp=new T.Vector3(),o3=new T.Object3D();
  const hv=[0,1,2,3].map(()=>({x:0,z:0,w:0}));const demo=[t=>[-3+Math.sin(t*.55)*2.4+2*Math.cos(t*.31),.5+Math.cos(t*.42)*1.7],t=>[1,-2.36+(Math.floor(t*.9)%11)*.49],t=>[-1.4+Math.sin(t*.45)*2.9,Math.sin(t*.3)>0?1.6:-1.6],t=>{const k=Math.floor(t/2.6)%5;return[DB[k][0],DB[k][1]]}];
  await rest(true);const baked=await bake(root,{density:q0.density,atlas:q0.atlas,maxTexture:q0.maxTexture});scene.add(...baked.meshes);const dim=new T.Color(0x1b2026),hotC=new T.Color(C.BLUE);
  let pt=null;
  return{scene,update(o){ // e explode, dark, t, rot, ptr, cam, act active layer, near, demo
    const dt=pt===null?0:clamp(o.t-pt,0,.05);pt=o.t;root.rotation.y=o.rot;const near=o.near||0,act=o.act||0;
    layers.forEach((l,i)=>{l.position.y=base[i]+(3-i)*2.7*o.e+near*9*smooth(0,1,act-i)});
    const h=layers[0].position.y;rods.forEach(r=>{r.scale.y=h;r.position.y=h/2;r.visible=o.e>.02});
    pulses.forEach((p,i)=>{const r=rods[i%4],k=(o.t*.16+i*.137)%1;p.position.set(r.position.x,k*h,r.position.z);p.visible=o.e>.02});
    // which layer is touched
    root.updateMatrixWorld();let who=-1,bd=1e9,hx=0,hz=0;
    if(o.ptr&&o.cam){ray.setFromCamera(o.ptr,o.cam);layers.forEach((l,i)=>{if(near>.6&&i!==Math.round(act))return;pl.constant=-(l.position.y+.35);if(!ray.ray.intersectPlane(pl,hit))return;const d=hit.distanceTo(ray.ray.origin);wp.copy(hit);root.worldToLocal(wp);if(Math.abs(wp.x)<W/2+.1&&Math.abs(wp.z)<D/2+.1&&d<bd){bd=d;who=i;hx=wp.x;hz=wp.z}})}
    hv.forEach((v,i)=>{let goal=0,x=v.x,z=v.z;if(who===i){goal=1;x=hx;z=hz}else if(who<0&&o.demo&&(o.demo===2||near>.6&&i===Math.round(act))){goal=.85;[x,z]=demo[i](o.demo===2?[1.2,7,3,3][i]:o.t)}
      if(v.w<.03&&goal){v.x=x;v.z=z}const k=o.snap?1:.2;v.x+=(x-v.x)*k;v.z+=(z-v.z)*k;v.w+=(goal-v.w)*(o.snap?1:.12)});
    tiles.forEach((ts,i)=>{const v=hv[i];ts.forEach(g=>{const u=g.userData,dx=Math.max(0,Math.abs(v.x-g.position.x)-u.w/2),dz=Math.max(0,Math.abs(v.z-g.position.z)-u.d/2),fall=i===1?.12:.18;const q=v.w*Math.exp(-(dx*dx+dz*dz)/fall);u.v+=(q-u.v)*(o.snap?1:.16);g.position.y=top+u.v*u.amp})});
    const pv=tiles[0][4].userData.v,sa=.95+pv*.75*Math.sin(o.t*.9);sun.position.set(1.0+Math.cos(sa)*.7,.75+Math.sin(sa)*.7,-.2);
    clouds.forEach((c,i)=>{c.position.x=c.userData.x+Math.sin(o.t*(.35+i*.12)+i*2)*(.16+pv*.4)});hills.forEach((h,i)=>{h.scale.y=1+pv*(.12+.08*Math.sin(o.t*2.2+i*1.9))});
    tiles[0].forEach(g=>{if(g.userData.obj){g.userData.obj.rotation.y=g.userData.v*.55*Math.sin(o.t*2);g.userData.obj.position.y=.18+g.userData.v*.12}});
    let li=0;lines.forEach((g,i)=>{const v=g.userData.v;baked.tint(g,cc.copy(dim).lerp(hotC,v*.62));if(v>lines[li].userData.v)li=i});
    const cl=lines[li],cw=.6+code[li][0]*.42+code[li][1].reduce((a,[t])=>a+t.length,0)*.1415;caret.position.set(cl.position.x-3.85+cw+.08,cl.position.y+.15,cl.position.z);caret.visible=o.t%1<.6;
    // server
    let hot=-1,hq=.25;blades.forEach((b,i)=>{const v=b.g.userData.v;b.u.visible=v>.08;if(v>hq){hq=v;hot=i}});
    let n=0;leds.forEach(d=>{const v=d.g.userData.v,on=Math.sin(o.t*(2+v*16)+d.k*1.7)>-.1+.3*Math.sin(d.k);[0,1].forEach(r=>{o3.position.set(d.g.position.x+d.x,d.g.position.y+.71,d.g.position.z+d.z+r*.16);o3.rotation.set(0,0,0);o3.scale.setScalar(1);o3.updateMatrix();lm.setMatrixAt(n,o3.matrix);lm.setColorAt(n,cc.set(on?(d.k%5===0?0x8fa3ff:0xffd21a):0x3a424b));n++})});lm.instanceMatrix.needsUpdate=true;lm.instanceColor.needsUpdate=true;
    fans.forEach((f,i)=>{f.s+=((1.6+f.g.userData.v*16+hv[2].w*2)-f.s)*.06;f.f.rotation.y+=dt*f.s*(i?-1:1)});
    pks.forEach((p,i)=>{p.t+=dt*p.v*(hot>=0?.75:.35);if(p.t>1){p.t%=1;p.b=hot>=0&&i%4?hot:(p.b*7+i+3)%10}const b=blades[p.b],lane=b.r?.16:-.16,e=b.r?.5:-.5,q=p.t;let x,y=top+.21,z=lane;if(q<.75)x=lerp(2.6,b.x+.1,q/.75);else{x=b.x;z=lerp(lane,e*1.3,(q-.75)/.25);y=top+.21+(q-.75)*1.3}o3.position.set(x,y,z);o3.rotation.set(0,0,0);o3.scale.set(.2,.09,.09);o3.updateMatrix();pk.setMatrixAt(i,o3.matrix)});pk.instanceMatrix.needsUpdate=true;
    // database
    const v3=hv[3];let hs=-1,best=1.9;if(v3.w>.3)stacks.forEach((s,i)=>{const d=Math.hypot(v3.x-s.x,v3.z-s.z);if(d<best){best=d;hs=i}});
    stacks.forEach((s,i)=>{s.v+=((i===hs?1:0)-s.v)*(o.snap?1:.1);s.halo.visible=s.v>.05;s.halo.scale.setScalar(1+.05*Math.sin(o.t*5)*s.v);s.discs.forEach((q,k)=>{q.position.y=.1+k*(.225+s.v*.2);q.rotation.y+=dt*s.v*(k%2?1.1:-1.1)*(k===s.n-1?.0:1)})});
    recs.forEach((r,i)=>{r.t+=dt*r.v*(hs>=0?.62:.26);if(r.t>=1){r.t%=1;const from=r.d;r.s=from;r.d=hs>=0&&i%5?hs:(from+1+(i*7+Math.floor(o.t*3))%4)%5;if(r.d===r.s)r.s=(r.s+1+i%4)%5}
      const a=stacks[r.s],b=stacks[r.d],q=r.t,ln=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/ln,uz=(b.z-a.z)/ln,sw=Math.sin(Math.PI*q),off=Math.sin(r.o)*(.75*(1-sw)+r.k*1.5*sw),lv=(m,k)=>.1+(k%m.n)*(.225+m.v*.2),rim1=Math.sqrt(1-Math.min(.6,.56*Math.sin(r.o)**2));
      const x0=a.x+ux*rim1,z0=a.z+uz*rim1,x1=b.x-ux*rim1,z1=b.z-uz*rim1;o3.position.set(lerp(x0,x1,q)-uz*off,top+lerp(lv(a,i),lv(b,i>>1),q)+(.5+(i%6)*.3)*4*q*(1-q),lerp(z0,z1,q)+ux*off);o3.rotation.set(q*5+r.o,q*4,0);const sc=.13*smooth(0,.12,q)*(1-smooth(.88,1,q))+.0001;o3.scale.setScalar(sc);o3.updateMatrix();rec.setMatrixAt(i,o3.matrix)});rec.instanceMatrix.needsUpdate=true;
    scene.environmentIntensity=lerp(.62,.34,o.dark);key.intensity=lerp(2.5,1.9,o.dark);{const l=lerp(1,.22+.78*smooth(0,1,act)*(1-.75*smooth(2,3,act)),near);rim.intensity=o.dark*150*l;cool.intensity=o.dark*90*l};
    rim.position.y=lerp(4,layers[Math.round(act)].position.y+3,near);cool.position.y=lerp(3,layers[Math.round(act)].position.y+2.5,near);
    gm.uniforms.c.value.set(o.dark>.5?0xffffff:C.INK);gm.uniforms.o.value=lerp(.2,.16,o.dark);fl.material.opacity=lerp(.24,.5,o.dark);
    baked.sync();return{h,ys:layers.map(l=>l.position.y),who}}}
}
function RoundedBoxLite(){return new T.BoxGeometry(1,1,1)}
