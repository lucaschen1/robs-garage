import * as T from './three.module.js';
const $=id=>document.getElementById(id), stage=$('stage'), dash=$('dash'), ctx=dash.getContext('2d'), keys=new Set();
const specs=[
 {year:2000,name:'Acura Integra',short:'INTEGRA',trim:'Navy blue · Coupe',paint:0x243c69,len:4.38,w:1.72,roof:1.32,acc:6.4,max:55,handling:1.12,gauge:'#d0efc3',red:8000},
 {year:2004,name:'BMW 3 Series',short:'3 SERIES',trim:'Black · E46 convertible',paint:0x24272c,len:4.49,w:1.79,roof:1.38,acc:7.6,max:62,handling:1,gauge:'#ffad58',red:7000},
 {year:2010,name:'Maserati GranTurismo',short:'GRANTURISMO',trim:'Black · Grand tourer',paint:0x222428,len:4.88,w:1.91,roof:1.35,acc:9.6,max:76,handling:.86,gauge:'#b1d3ff',red:7800}
];
let renderer;try{renderer=new T.WebGLRenderer({canvas:$('world'),antialias:false,powerPreference:'high-performance'});}catch(e){$('error').classList.remove('hidden');throw e}
renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(1);renderer.setClearColor(0x10141e);
const cam=new T.PerspectiveCamera(52,1,.1,450), shop=new T.Scene(), road=new T.Scene();
const mat=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.67,metalness:.06,flatShading:true,...extra});
const plain=(c)=>new T.MeshBasicMaterial({color:c});
const black=mat(0x0d1015), glass=mat(0x40515e,{roughness:.35,metalness:.18}), rubber=mat(0x111113), chrome=mat(0xa1a5a8,{metalness:.65,roughness:.35}), red=mat(0x891b21,{emissive:0x49080b}), light=mat(0xc5ced0,{emissive:0x30312b}), dark=mat(0x30313a);
function mesh(g,m,parent,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
function box(p,m,x,y,z,w,h,d){return mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z)}
function cyl(p,m,x,y,z,rTop,rBot,h,n=12){return mesh(new T.CylinderGeometry(rTop,rBot,h,n),m,p,x,y,z)}
function faces(p,m,verts,indices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));g.setIndex(indices);g.computeVertexNormals();return mesh(g,m,p)}
function patch(p,m,a,b,c,d){return faces(p,m,[a,b,c,d],[0,1,2,0,2,3])}
function textureCanvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.colorSpace=T.SRGBColorSpace;return t}
function car(i){
 const p=new T.Group(),s=specs[i],A=i===0,B=i===1,M=i===2,L=s.len/2,W=s.w/2,R=M?.353:.315,F=M?1.43:B?1.45:1.22,D=M?-1.51:B?-1.28:-1.35;
 const body=mat([0x18396e,0x181b21,0x15181e][i],{metalness:.16,roughness:.29,side:T.DoubleSide}),windowMat=mat(0x263746,{side:T.DoubleSide,roughness:.22}),silver=mat(0xbcc2c6,{side:T.DoubleSide}),ink=mat(0x090a0d,{side:T.DoubleSide}),ivory=mat(0xb5a083),amber=mat(0xd36f19),lens=mat(0xdfeaf0,{side:T.DoubleSide,emissive:0x363e49});
 function beam(a,b,r,m=body){const u=new T.Vector3(...a),v=new T.Vector3(...b),o=cyl(p,m,0,0,0,r,r,u.distanceTo(v),6);o.position.copy(u).lerp(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return o}
 function oval(x,y,z,w,h,m,d=.025){let o=cyl(p,m,x,y,z,1,1,d,20);o.rotation.x=Math.PI/2;o.scale.set(w,1,h);return o}
 function loft(rows,m){let v=[],idx=[];for(let row of rows){let n=row.length,k=v.length;v.push(...row);if(k)for(let j=0;j<n;j++){let a=k+j,b=k+(j+1)%n;idx.push(a,b,b-n,a,b-n,a-n)}}let n=rows[0].length;for(let j=1;j<n-1;j++){let k=v.length-n;idx.push(0,j,j+1,k,k+j,k+j+1)}faces(p,m,v,idx)}
 function arch(z){let d=Math.min(Math.abs(z-D),Math.abs(z-F));return d>R+.036?.165:R+Math.sqrt(Math.max(0,(R+.035)**2-d*d))}
 // Body sections run from the rear valance to the front lip.
 {
  const paint=mat(A?0x163675:0x171b23,{side:T.DoubleSide,roughness:.32,metalness:.19,flatShading:false});
  const wine=mat(0xba1323,{side:T.DoubleSide,emissive:0x62040a}),shade=mat(0x394659,{side:T.DoubleSide});
  const seq=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n,j));
  function grid(rows,m){
   let idx=[],n=rows[0].length;
   for(let j=1;j<rows.length;j++)for(let k=1;k<n;k++){
    let b=j*n+k;idx.push(b-n-1,b-n,b,b-n-1,b,b-1)
   }
   faces(p,m,rows.flat(),idx)
  }
  function poly(m,v){faces(p,m,v,v.slice(2).flatMap((_,j)=>[0,j+1,j+2]))}
  function edge(m,v,r=.009){for(let j=1;j<v.length;j++)beam(v[j-1],v[j],r,m)}
  function blob(m,x,y,z,w,h,d){let o=mesh(new T.SphereGeometry(1,12,7),m,p,x,y,z);o.scale.set(w,h,d);return o}
  // The centerline reaches full length. Corners sweep back around the fenders.
  function end(a,x,y,d=0){
   let u=Math.abs(x)/.9,roll=a>0?1.02*(y-.397)**2:.65*(y-.49)**2;
   if(A){
    u=Math.abs(x)/.825;
    let belt=a>0?.39:.455,shoulder=Math.max(0,y-belt);
    return [x,y,a*(L-.012-.075*u*u-.16*u**8-.42*(y-belt)**2-(a>0?.21:.04)*shoulder+.016*Math.exp(-((y-belt)**2)/.0025)+d)]
   }
   if(B){
    u=Math.abs(x)/.84;
    const lip=Math.exp(-((y-.45)**2)/.0012);
    return [x,y,a*(L-.043+.033*lip-.081*u*u-.155*u**8-.43*(y-.45)**2+d)]
   }
   return [x,y,a*(L-roll-.143*u*u-.215*u**6+d)]
  }
  const xs=[-.88,-.85,-.8,-.73,-.62,-.48,-.32,-.16,0,.16,.32,.48,.62,.73,.8,.85,.88];
  function cap(a,x,t){
   let u=Math.abs(x)/.88;
   let y=.145+t*((a>0?.545:.754)+(a>0?.062:-.053)*u*u);
   if(A)return end(a,x*(.88+.053*Math.sin(t*2.88)),.139+t*((a>0?.518:.786)-.036*u*u));
   if(B)return end(a,x*(.906+.049*Math.sin(t*2.9)),.151+t*((a>0?.603:.78)-.042*u*u));
   return end(a,x*(.92+.08*Math.sin(t*2.48)),y)
  }
  function outerCap(a){
   let rows=seq(10,t=>xs.map(x=>cap(a,x,t)));
   return a<0?rows:rows.reverse()
  }
  // Blend the rolled ends into the wheel arches and raised shoulders.
  let sections=[[-1.976,.954,.932,.965],[-1.89,.958,.957,.976],[-1.5,.968,.967,.994],[-1.1,.947,.954,.953],[-.6,.918,.926,.923],[0,.905,.909,.884],[.67,.918,.891,.871],[1.06,.947,.875,.886],[1.43,.955,.84,.897],[1.84,.936,.796,.847],[1.92,.922,.779,.824]];
  if(B)sections=[[-1.88,.88,.946,.928],[-1.58,.891,.946,.931],[-1.27,.89,.934,.927],[-1.16,.887,.93,.924],[-.82,.873,.921,.918],[0,.869,.908,.913],[.705,.872,.898,.901],[.91,.876,.893,.892],[1.45,.89,.861,.855],[1.84,.875,.813,.809]];
  if(A)sections=[[-1.795,.842,.945,.922],[-1.51,.856,.94,.928],[-1.22,.858,.928,.916],[-.89,.848,.913,.908],[-.46,.837,.897,.894],[.19,.835,.873,.87],[.805,.849,.845,.837],[1.22,.856,.802,.817],[1.59,.847,.752,.77],[1.786,.837,.711,.732]];
  function section(z){
   let j=sections.findIndex(v=>v[0]>=z);if(j<=0)return sections[j===0?0:sections.length-1];
   let l=sections[j-1],r=sections[j];return l.map((v,k)=>v+(r[k]-v)*(z-l[0])/(r[0]-l[0]))
  }
  let stations=sections.map(v=>v[0]);
  let radius=M?.39:.35;
  for(let z of [D,F])stations.push(z-radius-.006,...seq(14,t=>z-radius*Math.cos(Math.PI*t)),z+radius+.006);
  stations.sort((a,b)=>a-b);
  function row(z){
   let [,w,h,f]=section(z),b=arch(z);
   let wall=seq(10,t=>[w*(.948+.063*Math.sin(t*2.95)-.073*t**8),b+(f-.035-b)*t,z]);
   let deck=xs.map(x=>{let u=Math.abs(x)/.88;return [x/.88*wall[10][0],h+(f-h)*u**2-.035*u**12,z]});
   if(B&&z>=-1.16&&z<=.705)for(let j=2;j<deck.length-2;j++)deck[j][1]=.516;
   return [...wall.slice(0,-1).map(([x,y,z])=>[-x,y,z]),...deck,...wall.slice(0,-1).reverse()]
  }
  function rim(a){
   let side=seq(10,t=>cap(a,.88,t)).slice(0,-1);
   return [...side.map(([x,y,z])=>[-x,y,z]),...xs.map(x=>cap(a,x,1)),...side.reverse()]
  }
  let shell=stations.map(row);
  function bend(a,near){
   let outer=rim(a);
   return outer.map(([x,y,z],j)=>[x*.24+near[j][0]*.76,y*.58+near[j][1]*.42,z*.68+near[j][2]*.32])
  }
  let skins=[rim(-1),bend(-1,shell[0]),...shell,bend(1,shell.at(-1)),rim(1)];
  grid(skins.map(r=>r.slice(0,11)),paint);
  grid(skins.map(r=>r.slice(-11)),paint);
  grid([...outerCap(-1).slice(0,-1),...skins.map(r=>r.slice(10,-10)),...outerCap(1).slice(1)],paint);
  for(let z of [D,F])for(let a of [-1,1]){
   let lip=seq(14,t=>[a*(A?.8:B?.83:.909),R+radius*Math.sin(Math.PI*t),z-radius*Math.cos(Math.PI*t)]);
   let outer=[[a*(A?.8:B?.83:.91),.158,z-radius],...lip,[a*(A?.8:B?.83:.91),.158,z+radius]];
   grid([outer,outer.map(([x,y,z])=>[a*.67,y,z])],ink);
   poly(ink,outer.map(([x,y,z])=>[a*.67,y,z]));
  }
  function face(a,m,v,d=.014){
   const center=v.reduce(([x,y],[u,w])=>[x+u/v.length,y+w/v.length],[0,0]);
   let pts=v.concat([v[0]]);
   if(!M)pts=[...v.flatMap(([x,y],j)=>{
    let [u,w]=v[(j+1)%v.length],n=Math.ceil(Math.hypot(x-u,y-w)/.045);
    return Array.from({length:n},(_,k)=>[x+(u-x)*k/n,y+(w-y)*k/n])
   }),v[0]];
   grid(seq(M?4:10,t=>pts.map(([x,y])=>end(a,center[0]*(1-t)+x*t,center[1]*(1-t)+y*t,d))),m)
  }
  if(A){
   const glassBlue=mat(0x35496a,{side:T.DoubleSide,flatShading:false,roughness:.29});
   const signal=mat(0xe47223,{side:T.DoubleSide,emissive:0x6b2e00});
   // Hatch glass, roof crown and swept windshield
   const roof=[[-1.783,.914,.689],[-1.625,1.018,.662],[-1.208,1.219,.624],[-.978,1.304,.611],[-.73,1.335,.609],[-.326,1.336,.612],[.011,1.308,.633],[.177,1.239,.651],[.841,.828,.731]];
   function cross(j,u){
    let [z,h,w]=roof[j];return [w*u,h-.041*u**4,z+.053*(1-u*u)*(j<4?-1:1)]
   }
   function base(j,a){let z=roof[j][0];return [a*.765,.829-.048*z,z]}
   for(let j=0;j<roof.length-1;j++){
    grid([j,j+1].map(k=>seq(10,t=>cross(k,t*2-1))),j>=3&&j<6?paint:glassBlue);
    for(let a of [-1,1]){
     let b=base(j,a),d=base(j+1,a),l=cross(j,a),r=cross(j+1,a);
     poly(j<2?paint:glassBlue,[b,d,r,l]);
     beam(l,r,j<3?.039:.026,body);
     beam(b,d,.014,ink);if(j<3)poly(paint,[b,d,[a*.749,d[1]-.075,d[2]],[a*.749,b[1]-.075,b[2]]])
    }
   }
   grid([seq(10,t=>cross(0,t*2-1)),seq(10,t=>[.69*(t*2-1),.866,-1.937])],paint);
   for(let j of [3,6])edge(body,seq(10,t=>cross(j,t*2-1)),.018);
   for(let a of [-1,1]){
    poly(body,[base(2,a),[a*.77,.89,-1.51],cross(2,a)]);
    beam(base(2,a),cross(2,a),.033,body);
    beam([a*.766,.856,-.625],cross(4,a),.022,ink);
    beam(base(8,a),cross(7,a),.034,body);
    beam([a*.75,.84,.615],[a*.864,.925,.545],.031,ink);
    blob(paint,a*.89,.943,.54,.121,.066,.1);
    blob(glassBlue,a*.891,.943,.467,.098,.041,.029);
    // Raised wing with tapered, swept supports
    loft([[.91,-1.91,.113,.052],[.99,-1.958,.089,.035],[1.109,-2.013,.073,.026]].map(([y,z,d,w])=>[[a*.638-w,y,z-d],[a*.638+w,y,z-d],[a*.638+w,y,z+d],[a*.638-w,y,z+d]]),paint);
    for(let z of [-.665,.684])edge(ink,seq(9,t=>[a*section(z)[1]*(.948+.063*Math.sin(t*2.95)-.073*t**8),.165+(section(z)[3]-.20)*t,z]),.005);
    edge(body,seq(12,t=>[a*section(1.84*t-.984)[1]*1.01,.423,1.84*t-.984]),.019);
    beam([a*.82,.186,-.992],[a*.82,.186,.86],.032,body);
    blob(ink,a*.815,.756,-.489,.025,.036,.093);
    blob(body,a*.834,.763,-.489,.019,.017,.081);
    // Separate round lamp recesses are set into the nose
    for(let k of [0,1]){
     let x=a*(.411+.199*k),y=.534;
     for(let [m,r,d] of [[ink,.096,.009],[chrome,.081,.015],[glassBlue,.071,.023],[lens,.057,.03]]){
      face(1,m,seq(17,t=>[x+r*Math.cos(6.283*t),y+r*.94*Math.sin(6.283*t)]).slice(0,-1),d)
     }
     blob(lens,...end(1,x,y,.031),.046,.043,.012)
    }
    function detail(dir,m,v,d){face(dir,m,v.map(([x,y])=>[a*x,y]),d)}
    detail(1,ink,[[.509,.342],[.796,.34],[.789,.245],[.538,.25]],.012);
    detail(1,signal,[[.526,.33],[.79,.33],[.78,.264],[.548,.262]],.021);
    detail(-1,ink,[[.165,.774],[.693,.772],[.77,.738],[.807,.606],[.171,.611]],.012);
    detail(-1,wine,[[.18,.733],[.2,.757],[.689,.759],[.748,.731],[.785,.623],[.202,.626],[.186,.64]],.021);
    for(let x of [.268,.642]){
     detail(-1,x>.5?signal:ivory,[[x-.049,.733],[x+.05,.733],[x+.058,.65],[x-.052,.649]],.029)
    }
    edge(ink,[[.175,.695],[.559,.695],[.666,.694],[.773,.685]].map(([x,y])=>end(-1,a*x,y,.031)),.004);
    beam(end(-1,a*.514,.903,.01),end(-1,a*.552,.523,.011),.005,ink);
    for(let z of [D,F]){
     function disc(off,r,d,m){cyl(p,m,a*(.815+off),R,z,r,r,d,20).rotation.z=Math.PI/2}
     disc(-.085,R,.189,rubber);disc(.014,.221,.014,silver);disc(.024,.2,.01,ink);disc(.029,.136,.008,metal);
     for(let k=0;k<6;k++){
      let t=k*Math.PI/3;
      let spoke=box(p,silver,a*.855,R+.12*Math.cos(t),z+.12*Math.sin(t),.024,.17,.045);spoke.rotation.x=t
     }
     disc(.045,.072,.026,silver);disc(.064,.026,.012,chrome)
    }
   }
   loft(seq(10,t=>{
    let x=(2*t-1)*.687,h=1.118-.021*x*x,z=-2.03+.062*x*x;
    return [[x,h,z-.084],[x,h+.024,z-.062],[x,h+.028,z+.058],[x,h-.006,z+.081],[x,h-.014,z-.07]]
   }),paint);
   face(1,ink,[[-.47,.337],[.47,.337],[.511,.186],[-.511,.186]],.015);
   for(let y of [.207,.246,.285])edge(black,seq(10,t=>end(1,.94*t-.47,y,.02)),.006);
   for(let dir of [-1,1]){
    edge(body,seq(18,t=>end(dir,1.57*t-.785,dir>0?.391:.462,.004)),.017);
    let y=dir>0?.514:.819;
    let z=end(dir,0,y,.015)[2];
    oval(0,y,z,.041,.037,silver);oval(0,y,z+dir*.013,.034,.03,ink);
    for(let a of [-1,1])beam([0,y+.029,z+dir*.029],[a*.023,y-.022,z+dir*.029],.006,silver)
   }
   face(-1,ink,[[-.235,.412],[.235,.412],[.205,.237],[-.205,.237]],.014);
   box(p,ivory,0,.323,-2.201,.338,.145,.016);
   face(-1,ink,[[-.554,.235],[.554,.235],[.592,.17],[-.592,.17]],.017);
   oval(-.546,.164,-2.104,.069,.06,silver,.146);oval(-.546,.164,-2.179,.057,.049,ink,.008);
   p.userData.spec=s;return p
  }
  if(B){
   const blue=plain(0x4382bc),white=plain(0xf5f6ee),trim=mat(0x525966,{side:T.DoubleSide}),leather=mat(0xd6bd95,{side:T.DoubleSide,flatShading:false});
   function badge(a,y){
    const [x,,z]=end(a,0,y,.02);
    oval(0,y,z,.045,.045,ink);oval(0,y,z+a*.014,.032,.032,white);
    for(let k of [0,Math.PI])poly(blue.clone(),[[0,y,z+a*.029],...seq(4,t=>[a*.032*Math.cos(k+t*1.571),y+.032*Math.sin(k+t*1.571),z+a*.029])])
   }
   blue.side=T.DoubleSide;
   badge(1,.726);badge(-1,.83);
   for(let dir of [-1,1]){
    edge(ink,seq(24,t=>end(dir,1.64*t-.82,.497,.009)),.009);
    edge(body,seq(24,t=>end(dir,1.64*t-.82,.451,.006)),.014)
   }
   face(1,ink,[[-.482,.32],[.482,.32],[.426,.193],[-.426,.193]],.015);
   face(-1,ink,[[-.366,.785],[.366,.785],[.31,.563],[-.31,.563]],.015);
   box(p,body,0,.793,-2.19,.676,.021,.065);
   const label=textureCanvas(128,32,c=>{c.fillStyle='#ddd';c.font='bold italic 27px sans-serif';c.fillText('330 Ci',9,25)});
   const plate=mesh(new T.PlaneGeometry(.235,.058),new T.MeshBasicMaterial({map:label,transparent:true}),p,-.466,.803,-2.149);
   plate.rotation.y=Math.PI+.144;
   box(p,ivory,0,.664,-2.219,.329,.146,.022);
   box(p,silver,0,.891,-2.144,.362,.016,.022);
   face(-1,trim,[[-.804,.34],[.804,.34],[.818,.271],[-.818,.271]],.011);
   for(let x of [.496,.594]){
    let z=end(-1,x,.155,.02)[2];
    oval(x,.155,z,.045,.043,silver,.13);oval(x,.155,z-.066,.034,.033,ink,.008)
   }
   // Open cabin, slightly bowed windshield and padded tonneau
   const windshield=mat(0x6589a4,{transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false});
   function glassPoint(u,t){return [u*(.791-.123*t),.878+.481*t-.028*u*u,.79-.627*t-.077*u*u]}
   grid(seq(4,t=>seq(12,j=>glassPoint(j*2-1,t))),windshield);
   for(let t of [0,1])edge(body,seq(12,j=>glassPoint(j*2-1,t)),.028);
   beam([0,1.35,.155],[0,1.268,.123],.012,ink);box(p,ink,0,1.266,.12,.214,.067,.042);
   box(p,ink,0,.748,.558,1.46,.263,.285);
   box(p,ink,0,.54,-.18,1.43,.05,1.54);
   box(p,body,0,.71,-1.143,1.48,.366,.103);
   blob(leather,0,.935,-1.31,.747,.047,.241);
   let steering=mesh(new T.TorusGeometry(.164,.021,6,18),ink,p,-.365,.961,.33);steering.rotation.x=.42;
   blob(ink,-.365,.96,.33,.09,.074,.055);
   beam([-.51,.961,.33],[-.22,.961,.33],.022,ink);
   box(p,body,0,.655,-.11,.225,.21,1.05);beam([0,.73,.153],[0,.825,.14],.018,ink);
   for(let a of [-1,1]){
    function detail(dir,m,v,d){face(dir,m,v.map(([x,y])=>[a*x,y]),d)}
    beam(glassPoint(a,0),glassPoint(a,1),.04,body);
    beam([a*.782,.885,.639],[a*.927,.951,.578],.034,ink);
    blob(body,a*.951,.995,.575,.119,.076,.09);
    blob(glass,a*.95,.995,.514,.098,.056,.028);
    box(p,leather,a*.735,.755,-.238,.064,.245,1.77);
    beam([a*.783,.903,-1.328],[a*.775,.88,.725],.012,silver);
    for(let row of [0,1]){
     let x=a*.365,z=row?-1.014:-.225,h=row?1.093:1.161;
     blob(leather,x,.665,z+.235,.307,.093,.308);
     blob(leather,x,h-.265,z,.278,.295,.114).rotation.x=-.16;
     for(let k of [-1,1])blob(ivory,x+k*.227,h-.26,z+.035,.069,.265,.111).rotation.x=-.16;
     let cushion=new T.SphereGeometry(1,12,8),v=cushion.attributes.position;
     for(let j=0;j<v.count;j++)for(let k=0;k<3;k++){let q=v.array[j*3+k];v.array[j*3+k]=Math.sign(q)*Math.abs(q)**.51}
     cushion.computeVertexNormals();
     mesh(cushion,leather,p,x,h-.015,z-.04).scale.set(.149,.092,.083)
    }
    // Facelift lamp housings, kidney grilles and bumper inserts
    let kidney=[[.012,.675],[.035,.695],[.218,.698],[.291,.68],[.296,.637],[.268,.548],[.224,.523],[.067,.52],[.026,.542],[.012,.583]];
    detail(1,silver,kidney,.016);
    detail(1,ink,kidney.map(([x,y])=>[.15+.89*(x-.15),.61+.86*(y-.61)]),.024);
    for(let k=0;k<7;k++){let x=a*(.05+k*.032);beam(end(1,x,.551,.034),end(1,x,.675,.034),.005,trim)}
    let housing=[[.29,.55],[.329,.636],[.397,.689],[.69,.693],[.79,.674],[.82,.633],[.768,.56],[.658,.531],[.537,.529],[.493,.55]];
    detail(1,ink,housing,.018);
    detail(1,trim,housing.map(([x,y])=>[.55+.96*(x-.55),.61+.88*(y-.61)]),.025);
    detail(1,silver,[[.651,.679],[.77,.666],[.804,.631],[.746,.566],[.65,.549]],.034);
    detail(1,amber,[[.747,.655],[.796,.634],[.757,.592]],.044);
    for(let x of [.425,.576]){
     blob(silver,...end(1,a*x,.612,.027),.064,.061,.012);
     blob(x>.5?lens:glass,...end(1,a*x,.612,.038),.049,.049,.009)
    }
    detail(1,ink,[[.435,.195],[.493,.335],[.543,.358],[.651,.353],[.737,.195]],.018);
    blob(silver,...end(1,a*.591,.269,.022),.049,.048,.016);
    detail(1,amber,[[.716,.417],[.829,.417],[.813,.389],[.733,.389]],.017);
    detail(-1,wine,[[.563,.823],[.745,.818],[.797,.777],[.825,.593],[.504,.59]],.017);
    detail(-1,silver,[[.573,.819],[.738,.812],[.784,.78],[.796,.739],[.555,.741]],.028);
    detail(-1,wine,[[.543,.733],[.495,.591],[.376,.592],[.406,.706],[.442,.731]],.017);
    detail(-1,lens,[[.513,.705],[.499,.674],[.413,.674],[.428,.705]],.026);
    detail(-1,wine,[[.561,.32],[.731,.32],[.74,.297],[.552,.297]],.023);
    edge(body,seq(8,t=>end(-1,a*(.56-.094*t),.892-.338*t,.022)),.007);
    for(let z of [.69,-.719])edge(ink,seq(8,t=>[a*section(z)[1]*(.948+.063*Math.sin(t*2.95)-.073*t**8),.165+(section(z)[3]-.20)*t,z]),.006);
    edge(body,seq(10,t=>[a*(section(t*1.99-.917)[1]*1.01),.499,t*1.99-.917]),.022);
    beam([a*.85,.191,-.91],[a*.853,.191,1.082],.035,body);
    blob(ink,a*.849,.771,-.562,.04,.037,.11);
    blob(trim,a*.871,.769,-.562,.026,.019,.098);
    blob(silver,a*.864,.763,.895,.02,.018,.051);
    for(let z of [D,F]){
     let x=a*.86;
     function disc(off,r,d,m){cyl(p,m,x+a*off,R,z,r,r,d,20).rotation.z=Math.PI/2}
     disc(-.099,R,.201,rubber);disc(.002,.231,.016,silver);disc(.014,.207,.01,ink);
     disc(.019,.151,.01,metal);
     for(let k=0;k<5;k++)for(let dir of [-1,1]){
      let t=2*Math.PI*k/5;
      beam([x+a*.035,R+.042*Math.cos(t),z+.042*Math.sin(t)],[x+a*.028,R+.213*Math.cos(t+dir*.177),z+.213*Math.sin(t+dir*.177)],.022,silver)
     }
     disc(.033,.074,.035,silver);disc(.057,.035,.013,ink);disc(.068,.023,.011,blue)
    }
   }
   p.userData.spec=s;return p
  }
  // Curved greenhouse with continuous quarter windows and a short rear deck.
  let roof=[[-1.89,.985,.79],[-1.63,1.07,.741],[-1.31,1.222,.69],[-1.06,1.309,.664],[-.82,1.35,.651],[-.46,1.358,.649],[-.21,1.344,.657],[-.045,1.302,.67],[.28,1.147,.728],[.56,.997,.775],[.76,.892,.799]];
  function crown(j,u){let [z,h,w]=roof[j];return [u*w,h-.047*u**4,z+.067*(1-u*u)*(j<4?-1:1)]}
  function sill(j,a){let z=roof[j][0];return [a*(.827+.023*Math.abs(z)),.846-.059*z,z]}
  for(let j=0;j<roof.length-1;j++){
   grid([j,j+1].map(k=>seq(10,t=>crown(k,t*2-1))),j<3||j>=7?windowMat:paint);
   for(let a of [-1,1]){
    let side=[sill(j,a),sill(j+1,a),crown(j+1,a),crown(j,a)];
    poly(j>=2&&j<10?windowMat:body,side);
    beam(side[2],side[3],.026,body);
    if(j>=2&&j<10){beam(side[0],side[1],.011,silver);beam(side[2],side[3],.009,silver)}
    if([2,5,10].includes(j)||j===9)beam(side[j===9?1:0],side[j===9?2:3],j===5?.014:.035,j===5?ink:body);
   }
  }
  // Curved grille surround and slats
  function mouth(w,h){return seq(32,t=>{
   const power=x=>Math.sign(x)*Math.abs(x)**.71;
   let y=power(Math.sin(t*Math.PI*2));return [power(Math.cos(t*Math.PI*2))*w*(1+.055*y),.405+h*y]
  })}
  face(1,silver,mouth(.53,.205),.016);face(1,ink,mouth(.513,.189),.026);
  for(let j=-7;j<=7;j++){
   let x=j*.063,h=.179*(1-Math.abs(x/.51)**2.8)**.36;
   edge(shade,seq(4,t=>end(1,x,.405+h*(2*t-1),.037)),.009)
  }
  beam(end(1,0,.31,.052),end(1,0,.526,.052),.013,silver);
  blob(silver,0,.649,2.384,.031,.034,.016);
  face(-1,ink,[[-.45,.752],[.45,.752],[.315,.539],[-.315,.539]],.013);
  edge(silver,seq(10,t=>end(-1,.79*(t-.5),.751,.023)),.01);
  let script=textureCanvas(192,40,c=>{c.fillStyle='#d3d7de';c.font='italic bold 32px serif';c.textAlign='center';c.fillText('Maserati',96,30)});
  let sign=mesh(new T.PlaneGeometry(.445,.081),new T.MeshBasicMaterial({map:script,transparent:true}),p,0,.806,-2.393);
  sign.rotation.y=Math.PI;
  box(p,ivory,0,.642,-2.445,.306,.133,.014);
  face(-1,ink,[[-.82,.359],[.82,.359],[.799,.162],[.57,.156],[.45,.238],[-.45,.238],[-.57,.156],[-.799,.162]],.018);
  for(let a of [-1,1]){
   beam([0,.365,2.49],[a*.056,.473,2.49],.01,silver);
   beam([0,.365,2.49],[a*.042,.365,2.49],.009,silver);
   function detail(dir,m,v,d){face(dir,m,v.map(([x,y])=>[a*x,y]),d)}
   detail(1,ink,[[.48,.566],[.692,.656],[.831,.712],[.847,.689],[.797,.562],[.675,.543],[.501,.541]],.022);
   detail(1,lens,[[.504,.56],[.689,.635],[.83,.696],[.789,.571],[.69,.555]],.038);
   edge(amber,[[.831,.69],[.784,.574]].map(([x,y])=>end(1,a*x,y,.043)),.01);
   detail(1,ink,[[.58,.32],[.744,.424],[.792,.408],[.76,.306]],.022);
   blob(lens,...end(1,.731*a,.369,.032),.043,.045,.041);
   detail(1,ink,[[.39,.172],[.526,.254],[.765,.262],[.711,.181]],.017);
   detail(-1,wine,[[.369,.75],[.426,.789],[.74,.784],[.845,.755],[.843,.677],[.768,.607],[.61,.58],[.534,.602]],.022);
   detail(-1,silver,[[.456,.743],[.735,.743],[.822,.727],[.783,.663],[.623,.628],[.563,.64]],.039);
   blob(silver,...end(-1,a*.66,.266,.041),.112,.052,.059);
   blob(ink,...end(-1,a*.66,.266,.059),.098,.04,.056);
   beam([a*.837,.856,.53],[a*.965,.945,.464],.031,ink);
   blob(body,a*.994,.965,.455,.118,.068,.102);
   blob(silver,a*.994,.961,.381,.092,.042,.019);
   for(let j=0;j<3;j++){
    let z=.904-j*.124,x=a*(section(z)[1]+.001);
    blob(silver,x,.621-.008*j,z,.016,.033,.054);blob(ink,x+a*.01,.621-.008*j,z,.015,.025,.042)
   }
   blob(silver,a*.938,.767,-.752,.026,.023,.105);
   edge(body,[[a*.938,.188,-1.09],[a*.93,.16,.7],[a*.956,.2,1.02]],.038);
   for(let z of [-.94,.634])edge(ink,seq(6,t=>[a*section(z)[1]*(.948+.063*Math.sin(t*2.95)-.073*t**8),.164+(section(z)[3]-.199)*t,z]),.005);
 for(let z of [D,F]){
 let x=a*(W-.135),ax=a*(W-.028);
 function wheelPart(x,r,d,m){let o=cyl(p,m,x,R,z,r,r,d,20);o.rotation.z=Math.PI/2}
 wheelPart(x,R,.214,rubber);wheelPart(ax,R*.754,.018,silver);wheelPart(ax+a*.011,R*.674,.012,ink);wheelPart(ax+a*.019,R*.46,.01,metal);
 let n=A?12:B?14:15;for(let k=0;k<n;k++){let t=k*2*Math.PI/n+(B?k%2*.19:M?(k%3-1)*.17:0);let o=box(p,silver,ax+a*.03,R+Math.cos(t)*R*.38,z+Math.sin(t)*R*.38,.032,R*.61,M?.024:B?.028:.022);o.rotation.x=t}
 wheelPart(ax+a*.05,.065,.026,chrome);wheelPart(ax+a*.067,.035,.012,B?body:ink);
 }
  }
  p.userData.spec=s;return p
 }
}
const ambient=new T.HemisphereLight(0xe2e5e5,0x525556,2.3);shop.add(ambient);
const wall=mat(0xbebcb0), trim=mat(0x353a3b), metal=mat(0x424950,{metalness:.46,roughness:.46});
const checker=textureCanvas(64,64,c=>{c.fillStyle='#c8c6bc';c.fillRect(0,0,64,64);c.fillStyle='#373a3d';c.fillRect(0,0,32,32);c.fillRect(32,32,32,32);c.strokeStyle='#797b77';c.strokeRect(0,0,64,64);c.strokeRect(0,0,32,32);c.strokeRect(32,32,32,32)});checker.wrapS=checker.wrapT=T.RepeatWrapping;checker.repeat.set(9,10);
const floor=mesh(new T.PlaneGeometry(17.5,19),mat(0xffffff,{map:checker,roughness:.38}),shop,0,0,4.95);floor.rotation.x=-Math.PI/2;
box(shop,wall,0,2,-4.55,17.5,4,.18);box(shop,wall,-8.75,2,4.95,.18,4,19);box(shop,wall,8.75,2,4.95,.18,4,19);
box(shop,trim,0,.13,-4.43,17.3,.26,.1);for(const a of [-1,1])box(shop,trim,a*8.64,.13,4.95,.1,.26,19);
box(shop,mat(0x777b77),0,4,4.95,17.5,.15,19);
for(let k=-2;k<=2;k++){box(shop,mat(0xa8aba3),k*3.5,2,-4.435,.035,4,.025)}
const positions=[-5.5,0,5.5], platforms=[], rotating=[], holders=[], ringMaterials=[];
const shadowTex=textureCanvas(64,64,c=>{let g=c.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
for(let i=0;i<3;i++){
 let x=positions[i], holder=new T.Group();holder.position.set(x,0,-.5);shop.add(holder);holders.push(holder);
 cyl(holder,metal,0,.07,0,2.56,2.6,.14,48);
 let rim=mat(0x8a8f8e,{emissive:0x181c1b,metalness:.5});ringMaterials.push(rim);cyl(holder,rim,0,.16,0,2.56,2.56,.055,48);
 let turn=new T.Group();holder.add(turn);turn.position.y=.19;rotating.push(turn);cyl(turn,metal,0,.012,0,2.49,2.49,.045,48);
 const stripe=box(turn,mat(0x646c67),0,.036,0,.07,.008,4.6);
 let shadow=mesh(new T.PlaneGeometry(3.9,5),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),turn,0,.04,0);shadow.rotation.x=-Math.PI/2;
 let c=car(i);c.position.y=.055;turn.add(c);turn.rotation.y=i===2?-.98:-.65+i*.27;platforms.push(c);
 box(shop,mat(0x313534),x,3.84,-.5,3.25,.15,1.02);box(shop,new T.MeshBasicMaterial({color:0xf8f8e7}),x,3.74,-.5,3,.095,.81);
 let lamp=new T.PointLight(0xfff5e1,23,8,1.7);lamp.position.set(x,3.5,-.5);shop.add(lamp);
}
let front=new T.DirectionalLight(0xe7efff,2.25);front.position.set(-2,4,7);shop.add(front);
shop.background=new T.Color(0x171c23);
const roadAmb=new T.HemisphereLight(0x647da7,0x171b28,1.45);road.add(roadAmb);road.background=new T.Color(0x080e1f);road.fog=new T.FogExp2(0x11192c,.013);
const moon=new T.DirectionalLight(0x8294c8,1.3);moon.position.set(-20,45,10);road.add(moon);
const starGeo=new T.BufferGeometry(), starVerts=[]; for(let k=0;k<85;k++){let a=k*2.39996,h=50+((k*37)%150);starVerts.push(Math.sin(a)*270,h,Math.cos(a)*270)}starGeo.setAttribute('position',new T.Float32BufferAttribute(starVerts,3));road.add(new T.Points(starGeo,new T.PointsMaterial({color:0x6b7390,size:.65,sizeAttenuation:true,fog:false})));
const asphalt=mat(0x383b49), shoulder=mat(0x777775), verge=mat(0x2b3638), line=plain(0xd0bea0), yellow=plain(0xa58b4a), rail=mat(0x6d7379), wood=mat(0x34323a), pine=mat(0x213238), pole=mat(0x636263), lightMat=plain(0xffb764);
function cx(s){return 12*Math.sin(s*.007)+9*Math.sin(s*.017)}
function widthStrip(group,m,s0,s1,x0,x1,y){const vertices=[];for(let i=0;i<=8;i++){let s=s0+(s1-s0)*i/8,c=cx(s);vertices.push([c+x0,y,-s],[c+x1,y,-s])}let indices=[];for(let i=0;i<8;i++){let k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}m.side=T.DoubleSide;faces(group,m,vertices,indices)}
let chunks=new Map(), chunkLen=48;
function rand(seed){let x=Math.sin(seed*127.1+17.19)*43758.5453;return x-Math.floor(x)}
function stripChunk(n){let g=new T.Group(), start=n*chunkLen,end=start+chunkLen;
 widthStrip(g,verge,start,end,-65,65,-.035);widthStrip(g,asphalt,start,end,-5.7,5.7,.01);
 for(const a of [-1,1]){
 widthStrip(g,shoulder,start,end,a<0?-6.35:5.7,a<0?-5.7:6.35,.025);widthStrip(g,line,start,end,a*5.47-.045,a*5.47+.045,.033);
 widthStrip(g,rail,start,end,a*6.65-.06,a*6.65+.06,.65);
 for(let j=0;j<4;j++){let s=start+6+j*12;box(g,rail,cx(s)+a*6.65,.36,-s,.12,.72,.15)}
 }
 for(let j=0;j<4;j++){let a=start+j*12; widthStrip(g,line,a,a+5,-.065,.065,.04)}
 for(const a of [-1,1]){
  for(let j=0;j<3;j++){let seed=n*131+j*13+a*7,s=start+rand(seed)*48,x=cx(s)+a*(9+rand(seed+3)*22);let h=2.2+rand(seed+8)*4;
   if(rand(seed+14)<.73){cyl(g,wood,x,h*.23,-s,.13,.2,h*.46,5);cyl(g,pine,x,h*.67,-s,0,h*.35,h*.9,6)}
   else{let w=4+rand(seed)*6;box(g,mat(0x303747),x,h*1.5,-s,w,h*3,w*.8);for(let v=0;v<4;v++)for(let b=0;b<3;b++)if(rand(seed+v*7+b)>0.4)box(g,plain(0x77704f),x-w*.36+b*w*.34,h*.55+v*h*.6,-s+w*.405,.28,.30,.02)}
  }
  let s=start+17+(a===1?18:0),x=cx(s)+a*6.9;box(g,pole,x,3.1,-s,.12,6.2,.12);box(g,pole,x-a*1.05,6.15,-s,2.2,.10,.13);box(g,lightMat,x-a*2.06,6.02,-s,.66,.15,.34);
  let glow=mesh(new T.PlaneGeometry(8.8,10),new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42}),g,x-a*3.1,.055,-s);glow.rotation.x=-Math.PI/2;
 }
 if(n%11===4){for(const a of [-1,1])box(g,mat(0x5b626b),cx(start+23)+a*7,3.2,-start-23,.65,6.4,1.5);box(g,mat(0x62656b),cx(start+23),6.7,-start-23,17,1.05,7)}
 if(n%7===1){const s=start+28,x=cx(s)+8;box(g,pole,x,1.55,-s,.13,3.1,.13);const sign=mesh(new T.PlaneGeometry(2.7,1.1),new T.MeshBasicMaterial({map:signTex,side:T.DoubleSide}),g,x,3,-s)}
 road.add(g);chunks.set(n,g)
}
const glowTex=textureCanvas(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,160,62,.55)');g.addColorStop(.42,'rgba(255,143,47,.22)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const signTex=textureCanvas(128,64,c=>{c.fillStyle='#24483e';c.fillRect(0,0,128,64);c.strokeStyle='#ced5c8';c.strokeRect(3,3,122,58);c.fillStyle='#e9e6d4';c.font='bold 19px monospace';c.textAlign='center';c.fillText('NIGHT HWY',64,26);c.font='13px monospace';c.fillText('NEXT EXIT  2',64,46)});
function updateChunks(s){let n=Math.floor(s/chunkLen);for(let k=n-2;k<=n+8;k++)if(!chunks.has(k))stripChunk(k);for(let [k,g] of chunks)if(k<n-3||k>n+9){road.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});chunks.delete(k)}}
const playerCars=specs.map((_,i)=>car(i));playerCars.forEach(o=>{road.add(o);o.visible=false});
const head=new T.SpotLight(0xffe4bf,140,75,.57,.76,1.3);road.add(head,head.target);
const headlights=mesh(new T.PlaneGeometry(12,48),new T.MeshBasicMaterial({map:textureCanvas(64,128,c=>{let g=c.createRadialGradient(32,73,1,32,73,45);g.addColorStop(0,'rgba(255,236,191,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,128)}),transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}),road);headlights.rotation.x=-Math.PI/2;
let selected=0,view='garage',zoom=false,chase=false,muted=true,lights=true,progress=0,speed=0,lateral=0,steer=0,miles=0,rpm=850,transition=false,hover=-1,last=performance.now();
const choiceEls=[],labelEls=[];
specs.forEach((s,i)=>{let b=document.createElement('button');b.className='choice';b.innerHTML='<span class="swatch" style="background:#'+s.paint.toString(16)+'"></span><span><b>'+s.year+' '+s.name+'</b><small>'+s.trim+'</small></span>';b.onclick=()=>select(i,true);$('choices').append(b);choiceEls.push(b);let l=document.createElement('div');l.className='carlabel';l.textContent=s.year+' / '+s.short;$('labels').append(l);labelEls.push(l)});
let b=document.createElement('button');b.className='drive';b.textContent='DRIVE';b.onclick=startDrive;$('choices').append(b);
function select(i,focus=false){selected=(i+3)%3;zoom=focus;choiceEls.forEach((b,j)=>b.classList.toggle('selected',j===selected));labelEls.forEach((b,j)=>b.classList.toggle('active',j===selected))}
select(0,false);
function fade(fn){if(transition)return;transition=true;$('fade').classList.add('on');setTimeout(()=>{fn();$('fade').classList.remove('on');transition=false},420)}
function startDrive(){if(view!=='garage')return;if(!muted){loadEngine();audioTrack.play().catch(()=>{});}fade(()=>{view='road';progress=0;speed=0;lateral=-2.6;steer=0;miles=0;chase=false;rpm=850;keys.clear();updateChunks(0);$('garageControls').classList.add('hidden');$('driveControls').classList.remove('hidden');$('labels').classList.add('hidden');$('dash').classList.remove('hidden');$('touch').classList.add('on');$('mode').textContent='NIGHT DRIVE';$('currentCar').textContent=specs[selected].year+' '+specs[selected].name;$('camera').textContent='CHASE VIEW';loadEngine()})}
function goGarage(){if(view==='garage'){zoom=false;return}fade(()=>{view='garage';zoom=false;keys.clear();$('garageControls').classList.remove('hidden');$('driveControls').classList.add('hidden');$('labels').classList.remove('hidden');$('dash').classList.add('hidden');$('touch').classList.remove('on');$('speedtag').classList.add('hidden');$('mode').textContent='SELECT YOUR CAR';updateSound()})}
function switchCam(){if(view!=='road')return;chase=!chase;$('dash').classList.toggle('hidden',chase);$('speedtag').classList.toggle('hidden',!chase);$('camera').textContent=chase?'COCKPIT VIEW':'CHASE VIEW'}
function toggleLights(){lights=!lights;$('lights').textContent=lights?'LIGHTS ON':'LIGHTS OFF'}
let audioTrack=null;
const musicTrack=new Audio("lounge.mp3");musicTrack.loop=true;musicTrack.volume=.19;musicTrack.preload="none";
function loadEngine(){if(audioTrack&&audioTrack.src.endsWith('engine-'+selected+'.mp3')){updateSound();return}if(audioTrack)audioTrack.pause();audioTrack=new Audio('engine-'+selected+'.mp3');audioTrack.loop=true;audioTrack.preload='auto';audioTrack.preservesPitch=false;updateSound()}
function updateSound(){if(muted)musicTrack.pause();else{musicTrack.volume=view==="road"?.11:.20;musicTrack.play().catch(()=>{})}if(audioTrack){audioTrack.muted=muted;if(view==='road'&&!muted){audioTrack.play().catch(()=>{});}else audioTrack.pause()}}
function toggleMute(){muted=!muted;$('mute').textContent=muted?'SOUND OFF':'SOUND ON';updateSound()}
$('mute').onclick=toggleMute;$('garage').onclick=goGarage;$('camera').onclick=switchCam;$('lights').onclick=toggleLights;$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{})};
document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter','Escape'].includes(e.key))e.preventDefault();keys.add(e.key.toLowerCase());if(e.repeat)return;if(view==='garage'){if(e.key==='ArrowLeft')select(selected-1,true);if(e.key==='ArrowRight')select(selected+1,true);if(e.key==='Enter')startDrive();if(e.key==='Escape')zoom=false}else{if(e.key==='Escape')goGarage();if(e.key.toLowerCase()==='c')switchCam();if(e.key.toLowerCase()==='h')toggleLights()}if(e.key.toLowerCase()==='m')toggleMute()});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key.toLowerCase();b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);keys.add(k)});for(let type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>keys.delete(k))});
const ray=new T.Raycaster(),pointer=new T.Vector2();function hit(e){if(view!=='garage')return -1;let r=stage.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,cam);const hits=ray.intersectObjects(holders,true);if(!hits.length)return -1;let o=hits[0].object;while(o.parent&&!holders.includes(o))o=o.parent;return holders.indexOf(o)}
stage.addEventListener('pointermove',e=>{hover=hit(e);stage.style.cursor=hover>=0?'pointer':'default'});stage.addEventListener('pointerleave',()=>hover=-1);stage.addEventListener('click',e=>{let i=hit(e);if(i>=0)select(i,true)});
let sw=640,sh=400;function resize(){const r=stage.getBoundingClientRect();let aspect=r.width/Math.max(1,r.height);sw=Math.round(Math.min(800,Math.max(360,480*aspect)));sh=Math.round(sw/aspect);if(sh>600){sh=600;sw=Math.round(sh*aspect)}renderer.setSize(sw,sh,false);dash.width=sw;dash.height=sh;cam.aspect=aspect;cam.updateProjectionMatrix()}
new ResizeObserver(resize).observe(stage);resize();
const pos=new T.Vector3(0,3.25,11.2),look=new T.Vector3(0,1.12,-.55),v3=new T.Vector3();let initialized=false;
function shopFrame(dt){let aspect=cam.aspect,wideZ=Math.max(10.7,9.8/aspect*1.6);const tx=zoom?positions[selected]*.78:0, tz=zoom?Math.max(6.4,4.5/aspect):wideZ;pos.lerp(v3.set(tx,zoom?2.55:3.35,tz),1-Math.exp(-dt*3));look.lerp(v3.set(zoom?positions[selected]:0,1.05,-.5),1-Math.exp(-dt*3));cam.position.copy(pos);cam.lookAt(look);cam.fov=52;cam.updateProjectionMatrix();
 for(let i=0;i<3;i++){rotating[i].rotation.y+=dt*(zoom&&selected===i?.025:.16+i*.015);ringMaterials[i].emissive.setHex(hover===i?0x78825b:selected===i?0x414d34:0x101415);v3.set(positions[i],.07,2.12).project(cam);let x=(v3.x*.5+.5)*stage.clientWidth,y=(-v3.y*.5+.5)*stage.clientHeight;let l=labelEls[i];l.style.left=x+'px';l.style.top=(y+4)+'px';l.style.display=(x<35||x>stage.clientWidth-35||zoom&&i!==selected)?'none':'block'}
 renderer.render(shop,cam)
}
const down=(...names)=>names.some(n=>keys.has(n));
function driveFrame(dt){const s=specs[selected],gas=down('w','arrowup'),brake=down('s','arrowdown'),input=(down('d','arrowright')?1:0)-(down('a','arrowleft')?1:0);if(gas)speed+=s.acc*dt*(1-Math.max(0,speed)/s.max*.74);else speed-=Math.sign(speed)*Math.min(Math.abs(speed),dt*1.75);if(brake)speed-=dt*(speed>0?12:3.3);speed=T.MathUtils.clamp(speed,-6,s.max);steer=T.MathUtils.lerp(steer,input,1-Math.exp(-dt*7));lateral+=steer*dt*Math.min(5,Math.abs(speed)*.22)*s.handling*Math.sign(speed);if(Math.abs(lateral)>4.9){lateral=T.MathUtils.clamp(lateral,-4.9,4.9);speed*=Math.pow(.65,dt)}
 progress=Math.max(0,progress+speed*dt);miles+=Math.abs(speed)*dt/1609.344;updateChunks(progress);
 const x=cx(progress)+lateral,z=-progress,heading=Math.atan2(cx(progress+1)-cx(progress),1);let model=playerCars[selected];for(let i=0;i<3;i++)playerCars[i].visible=chase&&i===selected;model.position.set(x,.02,z);model.rotation.y=Math.PI-heading-steer*.16;
 let targetX=cx(progress+35)+lateral+steer*.85;
 if(chase){cam.position.set(cx(Math.max(0,progress-6))+lateral-heading*1.4,2.65,z+6.9);cam.lookAt(targetX,1.4,z-35);cam.fov=64}
 else{cam.position.set(x-.32,1.28+Math.sin(progress*.3)*Math.min(.017,Math.abs(speed)*.0005),z+.15);cam.lookAt(targetX,1.22,z-35);cam.fov=73}
 cam.updateProjectionMatrix();head.position.set(x,.75,z-2);head.target.position.set(cx(progress+30)+lateral,.15,z-30);head.visible=lights;headlights.visible=lights;headlights.position.set(cx(progress+20)+lateral,.062,z-20);headlights.rotation.z=-heading;
 let gear=speed<-.2?'R':speed<.2?'P':String(Math.min(5,Math.floor(speed/13)+1));rpm=T.MathUtils.lerp(rpm,850+((Math.abs(speed)%13)/13)*(s.red-1700)+(gas?650:0),dt*4);
 if(audioTrack){audioTrack.playbackRate=.75+rpm/s.red*.75;audioTrack.volume=.23+Math.min(.3,Math.abs(speed)/200)}
 renderer.render(road,cam);if(!chase)drawDash(s,gear);$('speedtag').textContent=Math.round(Math.abs(speed)*2.237)+' MPH · '+gear;$('trip').textContent=miles.toFixed(1)+' MI';
}
function drawDash(s,gear){
 const W=dash.width,H=dash.height;ctx.clearRect(0,0,W,H);ctx.save();ctx.scale(W/640,H/400);const c=ctx,gauge=s.gauge,i=selected;
 const path=(pts,fill,stroke)=>{c.beginPath();pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}};
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const text=(x,y,t,col,size=8,align='center')=>{c.font='bold '+size+'px monospace';c.fillStyle=col;c.textAlign=align;c.fillText(t,x,y)};
 const ellipse=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()};
 // Windscreen pillars, headliner and rearview mirror are drawn at the same low resolution as the 3D frame.
 if(i!==1){path([[0,0],[640,0],[640,13],[0,13]],'#14161c');path([[0,0],[30,0],[100,260],[0,282]],'#22242c');path([[640,0],[614,0],[551,261],[640,283]],'#22242c');path([[13,0],[27,0],[91,262],[80,262]],'#51545c');path([[626,0],[615,0],[556,262],[568,262]],'#53565c')}
 else{path([[0,0],[17,0],[88,260],[56,263],[0,43]],'#30333c');path([[640,0],[624,0],[553,260],[585,263],[640,43]],'#30333c');rect(0,0,640,8,'#343945')}
 rect(315,9,9,15,'#242630');path([[270,25],[369,25],[376,48],[367,55],[275,55],[264,48]],'#161820','#565962');rect(270,30,100,18,'#283348');path([[270,45],[304,37],[332,37],[370,46],[370,49],[270,49]],'#444954');rect(317,40,2,7,'#b4aa80');rect(322,43,2,5,'#b4aa80');
 const A=i===0,B=i===1,M=i===2,K='#101116',S='#adb1b6',wood=B?'#75402a':'#48231b',hide=M?'#ac6942':'#25272c';
 function line(col,w,...pts){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 function panel(x,y,w,h,r,col,edge){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(edge){c.lineWidth=1;c.strokeStyle=edge;c.stroke()}}
 function vent(x,y,w,h){panel(x,y,w,h,4,K,M?S:'#57585b');for(let j=4;j<h-2;j+=4)rect(x+3,y+j,w-6,1,'#515259');rect(x+w/2,y+3,2,h-6,'#373a40');rect(x+w/2-4,y+h/2,10,3,S)}
 function knob(x,y,r){ellipse(x,y,r,r,M?S:'#494b50');ellipse(x,y,r-2,r-2,K);rect(x-1,y-r+2,2,4,gauge)}
 rect(0,264,640,136,hide);
 path([[0,265],[95,241],[364,241],[560,250],[640,264],[640,298],[423,284],[0,285]],'#303136','#57585d');
 if(A)panel(453,265,131,40,9,'#292b30','#17191c');
 else{rect(0,294,640,19,wood);rect(0,296,640,2,'#a86b49');rect(0,311,640,2,S);for(let j=0;j<8;j++)rect(435+j*23,300+j%4*2,38,1,'#653322')}
 line(K,2,[457,330],[580,334],[604,345]);panel(503,335,36,6,2,K);
 vent(8,267,39,44);vent(593,267,40,43);
 const mid=M?393:B?377:367;
 panel(mid-69,251,138,177,14,M?wood:'#222429','#55565b');
 if(M){
 ellipse(mid,261,30,22,'#262629');vent(mid-63,257,39,27);vent(mid+24,257,39,27);
 ellipse(mid,267,21,15,S);ellipse(mid,267,18,12,'#122437');
 for(let j=0;j<12;j++)rect(mid+Math.sin(j*.524)*15-1,266-Math.cos(j*.524)*9,2,2,'#eee');
 line('#fff',1.5,[mid-6,262],[mid,267],[mid+9,264]);
 panel(mid-59,290,118,107,6,K,S);rect(mid-42,295,84,46,'#233546');
 for(let j=0;j<8;j++)line('#485967',1,[mid-41+j*10,296],[mid-26+j*9,340]);
 line('#efc766',2,[mid-41,323],[mid-13,315],[mid+13,326],[mid+40,303]);path([[mid,314],[mid-4,325],[mid+4,325]],'#fff');
 for(let a of [-1,1])for(let j=0;j<5;j++)rect(mid+a*50-4,298+j*9,8,4,'#595958');
 }else{
 vent(mid-63,258,53,B?31:22);vent(mid+10,258,53,B?31:22);
 panel(mid-8,259,16,20,2,K);text(mid,273,'▲','#df5545',10);
 if(B){rect(mid-69,294,138,19,wood);rect(mid-69,296,138,2,'#a86b49')}
 else{panel(mid-59,286,118,42,4,K);for(let j=0;j<6;j++)panel(mid-54+j*18,290,16,10,2,'#404146');line('#539ac8',3,[mid-51,311],[mid-2,311]);line('#cd5040',3,[mid,311],[mid+50,311]);rect(mid+8,306,7,11,S)}
 let y=B?317:333;panel(mid-60,y,120,36,3,K);knob(mid-48,y+19,8);rect(mid-34,y+5,82,13,'#211e1d');text(mid+6,y+15,muted?'OFF':'FM  98.5',gauge,9);
 for(let j=0;j<8;j++)rect(mid-34+11*j,y+23,9,6,'#49494c')
 }
 for(let j=-1;j<=1;j++)knob(mid+39*j,A?389:B?374:361,12);
 // Instrument hood and recess
 ellipse(169,295,126,62,'#393b40');ellipse(169,302,125,63,'#16171b');ellipse(169,306,116,54,'#08090c');
 const mph=Math.abs(speed)*2.237;
 function dial(x,y,r,val,max,label,count){
 ellipse(x,y,r+2,r+2,A?'#393b40':M?S:'#818183');ellipse(x,y,r,r,M?'#183966':'#15171c');
 const angle=f=>2.48+4.48*f,point=(f,d)=>[x+d*Math.cos(angle(f)),y+d*Math.sin(angle(f))];
 for(let j=0;j<=count*4;j++){
 let f=j/(count*4),major=j%4===0;
 line(label==='RPM'&&f>.8?'#f14636':gauge,1,point(f,r-2),point(f,r-(major?6:4)));
 if(major&&r>20&&(!M||label!=="MPH"||j%8===0)){let [u,v]=point(f,r-11);text(u,v+2,Math.round(max*f),gauge,6)}
 }
 text(x,y+(r>20?13:7),label,gauge,6);
 line(M?'#ffeaca':'#ff5e40',1.8,[x,y],point(Math.min(1,val/max),r-5));ellipse(x,y,3,3,'#777980')
 }
 let off=M?49:35,r=M?27:32;
 dial(169-off,M?299:290,r,A?rpm/1000:mph,A?9:M?200:160,A?'RPM':'MPH',A?9:M?10:8);
 dial(169+off,M?299:290,r,A?mph:rpm/1000,A?140:B?7:8,A?'MPH':'RPM',A||B?7:8);
 for(let a of [-1,1])dial(169+a*(M?83:85),M?317:306,M?11:14,(a<0)===B?.76:.49,1,(a<0)===B?'F':'°C',4);
 panel(149,M?266:324,40,M?49:12,2,M?'#141d26':'#221b18');
 if(M){text(169,282,gear,gauge,14);text(169,296,Math.round(mph)+' MPH',gauge,7)}
 text(169,M?309:333,miles.toFixed(1)+' mi',gauge,7);
 c.save();c.translate(169,B?380:366);c.rotate(steer*.62);
 function arc(r,w,col,start=0,end=6.284){c.beginPath();c.arc(0,0,r,start,end);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 if(B)c.scale(1.06,1.12);arc(126,23,'#090a0e');arc(127,16,'#222328');arc(132,2,'#414249');
 if(B)c.scale(1/1.06,1/1.12);if(M){arc(126,19,wood,3.74,5.69);arc(131,3,'#a46544',3.74,5.69)}
 for(let a of [-1,1]){
 c.save();c.scale(a,1);
 path([[121,-22],[117,6],[44,18],[25,-17]],'#292a30','#505158');
 if(A)path([[30,8],[94,84],[66,105],[16,30]],'#24252a');
 else{panel(53,-16,37,20,5,K);for(let j=0;j<3;j++)text(60+11*j,-3,['−','●','+'][j],S,8);path([[14,22],[35,17],[22,118],[7,118]],B?S:wood)}
 c.restore()}
 if(A){panel(-55,-27,110,69,21,'#292b30','#505158');ellipse(0,-4,14,15,S);ellipse(0,-4,12,13,K);line(S,3,[-8,5],[0,-16],[8,5]);line(S,2,[0,-15],[0,-2])}
 else{ellipse(0,0,44,39,'#121419');ellipse(0,-2,41,36,'#292a2f');if(B){ellipse(0,-2,16,16,S);ellipse(0,-2,15,15,K);text(0,-11,'BMW','#fff',6);for(let j=0;j<4;j++){c.beginPath();c.moveTo(0,-2);c.arc(0,-2,9,j*1.571,(j+1)*1.571);c.fillStyle=j%2?'#378bd2':'white';c.fill()}}
 else{line(S,2,[0,12],[0,-21]);for(let a of [-1,1])line(S,2,[0,2],[a*9,-8],[a*11,-17],[a*7,-13]);for(let y of [1,5,12])rect(-7,y,14,2,S)}}
 c.restore();c.restore()
}
function frame(now){let dt=Math.min(.10,(now-last)/1000);last=now;if(view==='garage')shopFrame(dt);else driveFrame(dt);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
