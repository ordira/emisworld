(function (game) {
  'use strict';

  game.createLavaCrystalScene = function (T) {
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(65, 1, .06, 190);
    const { PI, sin, cos, atan2, hypot, abs, max, min } = Math;
    const tau = 2 * PI;
    const rng = (lo = 0, hi = 1) => lo + T.MathUtils.seededRandom() * (hi - lo);
    T.MathUtils.seededRandom(850);
    const pick = values => values[Math.floor(rng(0, values.length))];
    const clock = { value: 0 };
    const animations = [];
    const obstacles = [], paths = [];
    const basalt = [0x403754,0x312b49,0x554261,0x27263f,0x473755];
    const brass = 0xe59a52, gold = 0xffd78a, iron = 0x302339, timber = 0x682f30;
    const violet = 0xc387ff, amber = 0xffa842, cyan = 0x57f5ff, ruby = 0xff5042;
    const stone = new T.MeshLambertMaterial({ flatShading: true });
    const lit = new T.MeshBasicMaterial();
    const gems = new T.MeshBasicMaterial({ vertexColors: true });
    const cube = new T.BoxGeometry();
    const rock = new T.DodecahedronGeometry(1);
    const pebble = new T.IcosahedronGeometry(1);
    const ball = new T.SphereGeometry(1, 12, 9);
    const pillar = new T.CylinderGeometry(1, 1, 1, 8);
    const hex = new T.CylinderGeometry(1, 1.14, 1, 6);
    const cone = new T.ConeGeometry(1, 1, 7);
    const disk = new T.CylinderGeometry(1, 1, 1, 48);
    const hoop = new T.TorusGeometry(1, .037, 6, 48);
    const crystal = new T.LatheGeometry([[0,0],[.76,0],[1,.68],[.78,.8],[0,1]].map(([x,y]) => new T.Vector2(x,y)),6).toNonIndexed();
    const facets = [];
    for (let i = 0; i < crystal.attributes.position.count; i++) {
      const y = crystal.attributes.position.getY(i);
      const power = [.54,1.2,.86,.47,1.34,.78][Math.floor(i / 24)];
      facets.push((.16 + y*y*1.65)*power,(.075 + y*y*y*1.9)*power,(.3 + y*1.22)*power);
    }
    crystal.setAttribute('color',new T.Float32BufferAttribute(facets,3));

    scene.background = new T.Color(0x241634);
    scene.fog = new T.FogExp2(0x39224b,.015);
    const skyLight=new T.HemisphereLight(0xffdeff,0xff754b,1.22);
    scene.add(skyLight);
    let dusk=false;
    function setMood(key) {
      dusk=key==='dusk';
      skyLight.intensity=dusk ? .78 : 1.22;
      rim.color.setHex(dusk ? 0xf59482 : 0xc6bcff);
      rim.position.set(dusk ? 42 : -30,dusk ? 24 : 48,-18);
      scene.fog.color.setHex(dusk ? 0x4a1c3e : 0x39224b);
      scene.background.setHex(dusk ? 0x1e0c22 : 0x241634);
    }
    const rim = new T.DirectionalLight(0xc6bcff,1.8);
    rim.position.set(-30,48,-18);
    scene.add(rim);
    function light(x,y,z,color,power,reach) {
      const lamp = new T.PointLight(color,power,reach,1.6);
      lamp.position.set(x,y,z);
      scene.add(lamp);
      return lamp;
    }
    light(-27,6,1,0xa361ff,105,25);
    light(0,5,15,0xffa448,135,27);
    light(26,7,-19,0xff5522,220,31);
    const heartLight = light(0,9,-12,0xff5c36,200,28);

    // Bake fixed pieces once. Moving assemblies share draw calls but keep their local pivots.
    const fixed = new T.Group(), moving = new T.Group();
    const batches = new Map();
    function group(parent,x=0,y=0,z=0) {
      const obj = new T.Group();
      obj.position.set(x,y,z);
      parent.add(obj);
      return obj;
    }
    function piece(parent,geometry,color,x,y,z,w,h,d,material=stone) {
      const obj = group(parent,x,y,z);
      obj.scale.set(w,h,d);
      const key = `${geometry.id}:${material.id}`;
      if (!batches.has(key)) batches.set(key,{ geometry,material,items:[] });
      batches.get(key).items.push({ obj,color });
      return obj;
    }
    const box = (parent,c,...dims) => piece(parent,cube,c,...dims);
    const oval = (parent,c,...dims) => piece(parent,ball,c,...dims);
    const cyl = (parent,c,x,y,z,r,h,mat) => piece(parent,pillar,c,x,y,z,r,h,r,mat);
    const ring = (parent,c,x,y,z,r,mat) => piece(parent,hoop,c,x,y,z,r,r,r,mat);
    function shard(parent,c,x,y,z,r,h,mat=gems) {
      return piece(parent,crystal,c,x,y,z,r,h,r,mat);
    }
    function bake() {
      fixed.updateMatrixWorld();
      moving.updateMatrixWorld();
      for (const {geometry,material,items} of batches.values()) {
        const mesh = new T.InstancedMesh(geometry,material,items.length);
        const parts = [];
        items.forEach(({obj,color},i) => {
          mesh.setMatrixAt(i,obj.matrixWorld);
          mesh.setColorAt(i,new T.Color(color));
          let root = obj;
          while (root.parent) root = root.parent;
          if (root === moving) parts.push([obj,i]);
        });
        if (parts.length) {
          mesh.frustumCulled = false;
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
          updates.push(() => {
            for (const [obj,i] of parts) mesh.setMatrixAt(i,obj.matrixWorld);
            mesh.instanceMatrix.needsUpdate = true;
          });
        }
        scene.add(mesh);
      }
      batches.clear();
    }
    const updates = [];
    const lights = [];
    function glow(parent,color,x,y,z,size,strength=.6) {
      const obj = group(parent,x,y,z);
      lights.push({ obj,color,size,strength });
      return obj;
    }
    function makeHalos() {
      const plane = new T.PlaneGeometry();
      const geo = new T.InstancedBufferGeometry();
      geo.index = plane.index;
      geo.setAttribute('position',plane.attributes.position);
      const centers = new T.InstancedBufferAttribute(new Float32Array(lights.length*4),4);
      const colors = new T.InstancedBufferAttribute(new Float32Array(lights.length*3),3);
      geo.setAttribute('centerSize',centers);
      geo.setAttribute('tint',colors);
      geo.instanceCount = lights.length;
      const movable = [];
      const setCenter = i => {
        const {obj,size} = lights[i];
        const elements = obj.matrixWorld.elements;
        centers.setXYZW(i,elements[12],elements[13],elements[14],size*obj.scale.x);
      };
      lights.forEach(({obj,color,strength},i) => {
        const c = new T.Color(color).multiplyScalar(strength);
        colors.setXYZ(i,c.r,c.g,c.b);
        setCenter(i);
        let root = obj;
        while (root.parent) root = root.parent;
        if (root === moving) movable.push(i);
      });
      updates.push(() => {
        movable.forEach(setCenter);
        centers.needsUpdate = true;
      });
      const halo = new T.Mesh(geo,new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`attribute vec4 centerSize; attribute vec3 tint; varying vec2 uvGlow; varying vec3 hue;
          void main(){
            vec4 p=viewMatrix*vec4(centerSize.xyz,1.);
            p.xy+=position.xy*centerSize.w;
            p.z+=min(centerSize.w*.13,max(0.,-p.z*.34));
            gl_Position=projectionMatrix*p;
            uvGlow=position.xy*2.;
            hue=tint*exp(-.00025*p.z*p.z);
          }`,
        fragmentShader:`varying vec2 uvGlow; varying vec3 hue;
          void main(){float k=max(0.,1.-length(uvGlow));gl_FragColor=vec4(hue,k*k*k);}`
      }));
      halo.frustumCulled = false;
      scene.add(halo);
    }
    function cluster(parent,x,y,z,h,color) {
      for (let i=0;i<7;i++) {
        const a = i*tau/6;
        const s = i ? rng(.28,.78) : 1;
        const reach = i ? h*.14 : 0;
        const gem = shard(parent,color,x+cos(a)*reach,y-.12,z+sin(a)*reach,h*s*.155,h*s);
        gem.rotation.set(sin(a)*reach*3/h,rng(0,PI),-cos(a)*reach*3/h);
      }
      glow(parent,color,x,y+h*.57,z,h*1.85,.74);
    }
    function block(x,z,r) { obstacles.push({x,z,r}); }
    function boulders(x,y,z,r,h) {
      for (let i=0;i<6;i++) {
        const a = rng(0,tau);
        const w = rng(.36,.85)*r;
        piece(fixed,rock,pick(basalt),x+r*.6*cos(a),y,z+r*.6*sin(a),w,rng(.4,1)*h,w).rotation.y = a;
      }
    }

    // Both the caldera and its falls use the same moving crust, in surface coordinates.
    function fluid(x,y,z,w,h,angle,water=false) {
      const mesh = new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
        uniforms:{ time:clock, size:{value:new T.Vector2(w,h)}, spring:{value:water}, fall:{value:!angle} },
        side:T.DoubleSide,
        vertexShader:`varying vec2 vUv;
          void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 vUv; uniform float time; uniform vec2 size; uniform bool spring,fall;
          float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
          float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
            return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
          void main(){
            vec2 p=(vUv-.5)*size;
            if(spring && length(vUv-.5)>.5)discard;
            float t=time*.26;
            p+=fall?vec2(0.,9.*t):vec2(t,-.4*t);
            if(fall)p*=vec2(3.,.31);
            vec2 q=p*.46+noise(p*.42+t)*.95;
            float f=noise(q)*.59+noise(2.5*q-t)*.26+noise(6.*q+t)*.15;
            float line=abs(f-.48);
            vec3 c=mix(vec3(.21,.035,.086),vec3(1.,.21,.028),smoothstep(.04,.19,.22-line));
            c=mix(c,vec3(1.,.89,.28),1.-smoothstep(.0,.053,line));
            if(fall)c+=vec3(.51,.15,.02);
            if(spring){
              float ripple=sin(23.*length(vUv-.5)-time*2.+f*4.);
              c=mix(vec3(.04,.22,.48),vec3(.31,1.,1.),f+pow(max(0.,ripple),8.)*.24);
            }
            gl_FragColor=vec4(mix(c,vec3(.22,.12,.29),1.-exp(-.00024*pow(gl_FragCoord.z/gl_FragCoord.w,2.))),1.);
          }`
      }));
      mesh.position.set(x,y,z);
      mesh.rotation.x = angle;
      scene.add(mesh);
      return mesh;
    }
    fluid(0,-6,0,154,165,-PI/2);
    for (let i=0;i<108;i++) {
      const a = i*tau/108, x = 55*cos(a), z = 63*sin(a);
      const h = rng(44,76);
      piece(fixed,rock,pick(basalt),x,15,z,rng(9,16),h*.75,rng(9,16)).rotation.y = a;
      const height = rng(9,44);
      piece(fixed,hex,pick(basalt),x*.88,height*.5-7,z*.88,4.4,height,4.4);
      if (i%3===0) cluster(fixed,x*.84,height-7,z*.84,rng(4,15),pick([violet,cyan,amber]));
    }
    for (let i=0;i<215;i++) {
      const x = rng(-54,54), z = rng(-57,57), y = rng(32,47);
      piece(fixed,rock,pick(basalt),x,y+9,z,13,10,13);
      const h = rng(4,19);
      piece(fixed,cone,pick(basalt),x,y-h*.27,z,h*.25,h,h*.25).rotation.x = PI;
      if (i%2===0) {
        const hanging = group(fixed,x,y-h*.49,z);
        hanging.rotation.x = PI;
        cluster(hanging,0,0,0,rng(2,9),pick([violet,violet,cyan]));
      }
    }
    for (const [x,z,w,h,angle] of [[-34,-32,5,31,.6],[32,-34,6,38,-.6],[40,10,5,27,-1.5],[-39,17,3,29,1.7],[14,-48,3,22,0],[-16,-46,2,27,0]]) {
      const face = group(fixed,x,0,z);
      face.rotation.y = angle;
      piece(face,hex,iron,0,h/2-6,-w,w*1.3,h,w);
      for (let j=-1;j<=1;j++) {
        const offset = j*w*.47;
        fluid(x+offset*cos(angle),h/2-6,z-offset*sin(angle),w*(j ? .19 : .66),h,0).rotation.y = angle;
      }
      for (let k=0;k<5;k++) glow(face,0xff5216,0,h*k/5-4,1,w*4,.67);
      cluster(face,-w,h-6,-2,4,amber);
    }
    for (let i=0;i<165;i++) {
      const x=rng(-46,46), z=rng(-47,46);
      const s = rng(.4,2.7);
      piece(fixed,rock,iron,x,-6,z,s,.36,s*.74).rotation.y=rng(0,PI);
    }

    const sites = [
      {id:'entry',x:0,y:12,z:43,r:8,view:[0,38.5,0,4,-3]},
      {id:'town',x:0,y:1,z:14,r:14,view:[0,23,0,4,8]},
      {id:'forest',x:-27,y:2,z:3,r:12,view:[-24,10,-29,5,-2]},
      {id:'pool',x:-31,y:1,z:-16,r:8,view:[-30,-10,-32,1.7,-18]},
      {id:'gorge',x:27,y:3,z:1,r:8,view:[21,1,32,5.6,.4]},
      {id:'forge',x:28,y:2,z:-21,r:10,view:[27,-14,29,5,-24]},
      {id:'heart',x:0,y:3,z:-12,r:9,view:[0,-5,0,11,-12]},
      {id:'throne',x:0,y:6,z:-39,r:12,view:[0,-30,0,11,-43]}
    ];
    function platform({x,y,z,r,id}) {
      const base = group(fixed,x,y,z);
      const floating = id==='heart';
      const height = floating ? 3.4 : y+8;
      piece(base,disk,0x3f334b,0,-height/2,0,r,height,r);
      piece(base,disk,id==='town'?0x82616a:0x574963,0,-.16,0,r+.03,.32,r+.03);
      for(let i=0;i<52;i++) {
        const a = i*tau/52, h = height*rng(.56,1.1);
        piece(base,hex,pick(basalt),cos(a)*r,-h/2-.22,sin(a)*r,r*.086,h,r*.086);
        const dist = rng(.2,.96)*r;
        piece(base,rock,pick([0x735d75,0x44394f,0x977481]),cos(a)*dist,-.028,sin(a)*dist,rng(.14,.86),.05,rng(.13,.54));
      }
      if (floating) piece(base,cone,iron,0,-4.5,0,r,5,r).rotation.x = PI;
    }
    sites.forEach(platform);
    function lantern(parent,x,y,z) {
      cyl(parent,iron,x,y+.94,z,.09,1.88);
      cyl(parent,brass,x,y+.14,z,.22,.28);
      cyl(parent,brass,x,y+1.83,z,.24,.12);
      oval(parent,gold,x,y+2.12,z,.21,.3,.21,lit);
      piece(parent,cone,brass,x,y+2.53,z,.34,.39,.34);
      glow(parent,amber,x,y+2.12,z,3.8,.95);
    }
    function bridge(start,end,halfWidth=1.85) {
      const a=sites[start], b=sites[end], dx=b.x-a.x, dz=b.z-a.z;
      const len=hypot(dx,dz), ux=dx/len, uz=dz/len;
      const from=a.r-.86, to=len-b.r+.86;
      const height = d => a.y+(b.y-a.y)*max(0,min(1,(d-from)/(to-from)));
      paths.push({a,ux,uz,from,to,halfWidth,height});
      const span=group(fixed,a.x,0,a.z);
      span.rotation.y=atan2(dx,dz);
      const count=Math.ceil(max((to-from)*1.35,abs(a.y-b.y)*4));
      const step=(to-from)/count;
      for(let j=0;j<=count;j++) {
        const d=from+j*step, y=height(d);
        box(span,j%2?0x846b75:0x967982,0,y-.4,d,halfWidth*2,.8,step+.012);
        for(const side of [-1,1]) {
          box(span,brass,side*(halfWidth-.13),y+.012,d,.085,.03,step);
          if (j%5===0) {
            box(span,iron,side*halfWidth,y-.25,d,.32,1.88,.36);
            cyl(span,gold,side*halfWidth,y+.72,d,.22,.09,lit);
          }
          if(j%20===0) lantern(span,side*halfWidth,y,d);
        }
      }
      for(const side of [-1,1]) {
        const rail=box(span,brass,side*halfWidth,(a.y+b.y)*.5+.66,(from+to)/2,.11,.13,hypot(to-from,b.y-a.y));
        rail.rotation.x=-atan2(b.y-a.y,to-from);
      }
    }
    bridge(0,1,2.5);bridge(1,2);bridge(1,4);bridge(1,6,2.45);
    bridge(2,3);bridge(2,6);bridge(4,5);bridge(4,6);bridge(5,6);bridge(6,7,2.6);
    function floorAt(x,z) {
      for (const o of obstacles) if ((x-o.x)**2+(z-o.z)**2<o.r*o.r) return null;
      for (const p of paths) {
        const dx=x-p.a.x, dz=z-p.a.z, d=dx*p.ux+dz*p.uz;
        if (d>=p.from && d<=p.to && abs(dx*p.uz-dz*p.ux)<p.halfWidth-.23) return p.height(d);
      }
      for (const s of sites) if ((x-s.x)**2+(z-s.z)**2<(s.r-.43)**2) return s.y;
      return null;
    }

    function arch(x,y,z,width) {
      const gate = group(fixed,x,y,z);
      for (const side of [-1,1]) {
        const px = side*width;
        block(x+px,z,1.12);
        for(let i=0;i<6;i++) {
          const r=i===0||i===5?1.15:.84;
          cyl(gate,pick(basalt),px,i+.5,0,r,.98);
          cyl(gate,brass,px,i+.92,0,r+.04,.08);
        }
        shard(gate,violet,px,1,1,.34,3.8);
        glow(gate,violet,px,3,1,4);
      }
      for(let i=0;i<=16;i++) {
        const a=i*PI/16;
        box(gate,pick(basalt),width*cos(a),6+width*sin(a),0,1.62,width*.24,1.8).rotation.z=a;
        box(gate,gold,width*cos(a),6+width*sin(a),.93,.48,.18,.06,lit).rotation.z=a;
      }
    }
    arch(0,12,43,5.6);
    for(const side of [-1,1]) {
      cluster(fixed,side*4.3,12,39,4.2,violet);
      boulders(side*5.4,12,40,1.2,1);
      block(side*4.6,39.4,1.32);
      lantern(fixed,side*2.9,12,39);
      const statue=group(fixed,side*3.8,12,41.8);
      cyl(statue,iron,0,.46,0,.85,.92);
      piece(statue,hex,0x554465,0,2,0,.64,2.2,.64);
      piece(statue,rock,iron,0,3.43,0,.65,.74,.65);
      box(statue,cyan,0,3.46,.56,.66,.07,.06,lit);
      for(const s of [-1,1]) piece(statue,rock,brass,s*.56,2.8,0,.46,.43,.53);
      block(side*3.8,41.8,1);
    }
    function windowPane(parent,x,y,z,r) {
      const pane=group(parent,x,y,z);
      oval(pane,gold,0,0,0,r,r,.06,lit);
      ring(pane,brass,0,0,.04,r*1.05);
      box(pane,timber,0,0,.07,r*2,.065,.05);
      box(pane,timber,0,0,.07,.065,r*2,.05);
      glow(pane,amber,0,0,.1,r*5,.73);
    }
    const chimneys=[];
    function house(x,y,z,angle,floors,roof) {
      const home=group(fixed,x,y,z);
      home.rotation.y=angle;
      const h=floors*2.7;
      box(home,pick([0x83535c,0xb27356,0x906369,0x735374]),0,h/2,0,4.25,h,3.8);
      for(let i=0;i<=floors;i++) {
        box(home,timber,0,2.7*i,0,4.63,.32,4.12);
        box(home,brass,0,2.7*i+.15,0,4.65,.06,4.13);
      }
      for(const side of [-1,1]) {
        for (const end of [-1,1]) box(home,timber,side*2.08,h/2,1.87*end,.26,h,.26);
        for(let i=0;i<floors;i++) windowPane(home,side*1.32,i*2.7+1.46,1.93,.42);
        const wall=group(home,side*2.14,0,0);
        wall.rotation.y=side*PI/2;
        for(let i=0;i<floors;i++) windowPane(wall,0,i*2.7+1.45,0,.58);
        const slope=group(home,side*1.26,h+1.04,0);
        slope.rotation.z=-side*.76;
        box(slope,roof,0,0,0,3.72,.28,4.9);
        for(let j=-3;j<=3;j++) box(slope,brass,0,.15,j*.8,3.8,.08,.086);
        box(slope,brass,side*1.83,0,0,.12,.36,5.1);
      }
      box(home,timber,0,h+.6,0,2.96,2.96,3.78).rotation.z=PI/4;
      windowPane(home,0,h+.89,1.92,.47);
      box(home,iron,0,1.12,1.95,1.38,2.2,.18);
      box(home,brass,0,1.14,2.06,1.18,2,.05);
      box(home,timber,0,1.09,2.11,1,1.95,.06);
      oval(home,gold,.34,1,2.18,.076,.076,.076,lit);
      box(home,roof,0,2.43,2.35,2.26,.15,1.18).rotation.x=.21;
      cyl(home,iron,1.4,h+1.85,-1,.37,2.95);
      cyl(home,brass,1.4,h+3.26,-1,.49,.26);
      chimneys.push([x+1.4*cos(angle)-sin(angle),y+h+3.5,z-1.4*sin(angle)-cos(angle)]);
      block(x,z,3.08);
    }
    const roofs=[0x9c4339,0x357181,0xbf5c39,0x773852];
    for(const side of [-1,1]) {
      house(side*7.8,1,19,-side*1.27,1,pick(roofs));
      house(side*6.3,1,7.6,-side*.65,2,pick(roofs));
      house(side*11.1,1,14.4,-side*1.4,2,pick(roofs));
      lantern(fixed,side*3.1,1,20.5);
      lantern(fixed,side*3,1,6.6);
      const shop=group(fixed,side*4.75,1,14.55);
      shop.rotation.y=-side*1.4;
      block(side*4.75,14.55,1.94);
      box(shop,timber,0,.51,0,3.36,1,1.24);
      for (let k=-1;k<=1;k++) {
        box(shop,brass,k*1.08,.95,0,1.03,.2,1.3);
        cluster(shop,k*1.08,1.1,0,.8,[violet,cyan,amber][k+1]);
      }
      for (const s of [-1,1]) cyl(shop,brass,s*1.53,1.4,0,.067,2.8);
      for (let k=-4;k<=4;k++) {
        const cloth=k%2?0xffd899:side===1?0x276071:0xb63649;
        box(shop,cloth,k*.42,2.8,0,.421,.11,2.3).rotation.x=.24;
        oval(shop,cloth,k*.42,2.51,1.08,.21,.23,.08);
      }
      const miner=group(fixed,side*3.5,1,16.55);
      miner.rotation.y=-side*.7;
      block(side*3.5,16.55,.54);
      cyl(miner,0x375469,0,.66,0,.38,.82);
      oval(miner,0xe89561,0,1.32,0,.43,.47,.42);
      oval(miner,brass,0,1.61,0,.5,.28,.51);
      cyl(miner,brass,0,1.55,0,.56,.09);
      oval(miner,gold,0,1.68,.48,.12,.12,.08,lit);
      for (const s of [-1,1]) {
        oval(miner,iron,s*.15,1.34,.39,.046,.07,.04);
        cyl(miner,timber,s*.21,.15,0,.14,.3);
        oval(miner,0xe89561,s*.4,.84,0,.12,.24,.14);
      }
      for(let i=0;i<3;i++) {
        const x=side*(16+i*3.5), z=22-i*4, y=3+i*1.5;
        piece(fixed,hex,pick(basalt),x,(y-8)/2,z,5,y+8,5);
        house(x,y,z,-side*1.1,1+i%2,pick(roofs));
        cluster(fixed,x+side*2.8,y,z+2,5,amber);
      }
    }
    for(let i=0;i<=24;i++) {
      const x=(i-12)*.48, y=6.1+x*x*.062;
      oval(fixed,iron,x,y,9,.36,.046,.046);
      if(i%3===0) {
        oval(fixed,i%2?gold:amber,x,y-.25,9,.17,.25,.17,lit);
        glow(fixed,amber,x,y-.2,9,2.3,.75);
      }
    }
    const rails=group(fixed,0,1,12);
    for(const s of [-1,1]) box(rails,brass,0,.06,s*.48,16,.08,.08);
    for(let i=-12;i<=12;i++) box(rails,timber,i*.64,.018,0,.28,.06,1.36);
    const cart=group(moving,0,1,12);
    box(cart,iron,0,.71,0,1.77,.75,1.04);
    box(cart,brass,0,1.09,0,1.87,.14,1.16);
    for(const s of [-1,1]) {
      cluster(cart,s*.42,1.1,0,.85,s===1?amber:violet);
      for(const end of [-1,1]) cyl(cart,iron,s*.55,.33,end*.52,.28,.12).rotation.x=PI/2;
    }
    animations.push(t => { cart.position.x=6.85*sin(t*.37); });

    function mine(x,y,z,angle,color) {
      const mouth=group(fixed,x,y,z);
      mouth.rotation.y=angle;
      oval(mouth,0x100919,0,1.3,0,2.65,3.12,.82);
      for(const side of [-1,1]) {
        box(mouth,timber,side*2,2,.81,.5,4,.52);
        box(mouth,brass,side*2,3,.81,.54,.38,.56);
        box(mouth,iron,side*.46,.04,2.5,.08,.08,5);
        shard(mouth,color,side*2.7,0,1.4,.46,2.3);
        glow(mouth,color,side*2.7,1.35,1.4,5);
      }
      box(mouth,timber,0,4.21,.8,5.6,.61,.7);
      for(let i=0;i<8;i++) box(mouth,timber,0,.015,i*.67,1.4,.04,.25);
      for(let i=-1;i<=1;i++) oval(mouth,gold,i,3.67,1,.12,.22,.12,lit);
      block(x,z,2.55);
    }
    mine(-36,2,3,PI/2,violet);
    mine(32,3,3,-1.9,amber);
    const hoist=group(fixed,32,3,3);
    hoist.rotation.y=-1.9;
    for(const side of [-1,1]) {
      box(hoist,iron,side*2.22,5.5,.73,.31,11,.38);
      cyl(hoist,brass,side*1.1,7.14,1.57,.046,6.58);
      for(let j=0;j<3;j++) box(hoist,timber,0,5.6+j*2,.82,4.9,.19,.19).rotation.z=side*.418;
    }
    box(hoist,brass,0,10.4,1.15,5,.38,1.6);
    const lift=group(moving,32,3,3);
    lift.rotation.y=-1.9;
    const crate=group(lift,0,0,1.57);
    box(crate,timber,0,.42,0,2.56,.84,1.55);
    for(const y of [.08,.82]) box(crate,brass,0,y,0,2.64,.13,1.61);
    cluster(crate,0,.8,0,1.55,amber);
    animations.push(t=>{crate.position.y=3.88+3.37*sin(t*.55);});
    fluid(38,5,-12,6,22,0).rotation.y=-1.26;
    piece(fixed,hex,iron,42,5,-13.4,4.2,22,4.2);
    for(const y of [-4,2,8,14]) glow(fixed,0xff5a16,37,y,-12,15,.7);
    for(let i=0;i<30;i++) {
      const a=i*tau/30, x=-27+cos(a)*10.7, z=3+sin(a)*10.7;
      if ((x>-21&&z<10) || (z<-4&&x<-25&&x>-32) || (x<-34&&abs(z-3)<3.8)) continue;
      const h=rng(4,12);
      cluster(fixed,x,2,z,h,i%5?violet:cyan);
      block(x,z,h*.25);
      boulders(x,2,z,1.36,1.18);
    }
    for (const [x,z,h] of [[-24,1,6],[-31,6,7],[-32,-2,4],[-21,10,4]]) {
      cluster(fixed,x,2,z,h,violet);
      block(x,z,h*.25);
    }
    for(let i=0;i<84;i++) {
      const a=rng(0,tau), r=rng(5,10), x=-27+cos(a)*r, z=3+sin(a)*r;
      const h=rng(.22,1.08), c=pick([cyan,0x84ffa7,0xfe88e5]);
      cyl(fixed,0x80bbc8,x,2+h*.46,z,h*.093,h);
      oval(fixed,c,x,2+h,z,h*.44,h*.25,h*.44,lit);
      glow(fixed,c,x,2+h,z,h*2.7);
    }
    fluid(-31,1.055,-17,10,9,-PI/2,true);
    block(-31,-17,4.65);
    for(let i=0;i<38;i++) {
      const a=i*tau/38,x=-31+5*cos(a),z=-17+4.48*sin(a);
      piece(fixed,rock,0x335670,x,1,z,.54,rng(.1,.48),.51);
      if(i%4===0) cluster(fixed,x,1,z,z<-18?3.3:.75,cyan);
    }
    for(let i=0;i<40;i++) {
      const x=rng(33,41), z=rng(-18,15), h=rng(4,25);
      if(z<-5 && z>-16) continue;
      piece(fixed,hex,pick(basalt),x,h/2-7,z,1.82,h,1.82);
      if(i%2===0) cluster(fixed,x,h-7,z,rng(2,5),i%4?ruby:amber);
    }
    for(const [x,z] of [[23,7],[30,6],[32,-2],[24,-5],[33,-4]]) {
      cluster(fixed,x,3,z,rng(3,6),amber);
      block(x,z,1.25);
    }

    function gear(x,y,z,r,speed) {
      const cog=group(moving,x,y,z);
      ring(cog,brass,0,0,0,r);
      cyl(cog,brass,0,0,0,r*.25,.65).rotation.x=PI/2;
      for(let i=0;i<20;i++) {
        const spoke=group(cog);
        spoke.rotation.z=i*tau/20;
        box(spoke,brass,0,r,0,r*.17,r*.23,.38);
        if(i%4===0) box(spoke,brass,0,r*.5,0,.2,r,.24);
      }
      animations.push(t=>{cog.rotation.z=t*speed;});
    }
    const furnace=group(fixed,28,2,-23);
    block(28,-23,4.14);
    cyl(furnace,iron,0,1.6,0,3.84,3.2);
    cyl(furnace,0xff6418,0,3.23,0,3.58,.11,lit);
    glow(furnace,0xff7119,0,4,0,15,1.2);
    for(let i=0;i<16;i++) {
      const duct=group(furnace);
      duct.rotation.y=i*tau/16;
      box(duct,0xff7021,0,1.7,3.8,.48,1.9,.12,lit);
      box(duct,brass,.49,1.7,3.78,.16,2.9,.18);
    }
    for(const h of [.25,3.1]) ring(furnace,brass,0,h,0,3.95).rotation.x=PI/2;
    for(const s of [-1,1]) {
      cyl(furnace,iron,s*5,6,-2,.64,12);
      for(let y=1;y<12;y+=2) cyl(furnace,brass,s*5,y,-2,.78,.25);
      gear(28+s*5,8,-24,2.75,s*.33);
      block(28+s*5,-25,1);
      cluster(furnace,s*6,0,2,4,amber);
      block(28+s*6,-21,1.3);
    }
    box(furnace,iron,0,12,0,12,1.8,2.5);
    const hammer=group(moving,28,8,-23);
    cyl(hammer,brass,0,5,0,.62,10);
    cyl(hammer,iron,0,0,0,1.74,1.85);
    cyl(hammer,gold,0,-.77,0,1.79,.17,lit);
    animations.push(t=>{hammer.position.y=6.26+4*(1-Math.pow(max(0,cos(t*1.68)),5));});

    const heart=group(moving,0,12,-12);
    block(0,-12,2.45);
    cyl(fixed,iron,0,3.45,-12,2.23,.9);
    for(let i=0;i<3;i++) {
      const orbit=group(heart);
      const radius=4.45+i*.87;
      ring(orbit,brass,0,0,0,radius);
      for(let j=0;j<36;j++) {
        const rune=group(orbit);
        rune.rotation.z=j*tau/36;
        box(rune,gold,0,radius,.18,j%3 ? .09 : .24,.29,.12,lit);
        if(j%6===0) piece(rune,pebble,amber,0,radius,0,.37,.56,.37,lit);
      }
      animations.push(t=>orbit.rotation.set(.47+i*.92,.57*sin(t*.24+i*2),t*(.18+i*.05)));
    }
    const shell=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.61,depthWrite:false,side:T.DoubleSide});
    for(const s of [-1,1]) {
      shard(heart,0xff428c,0,0,0,3.3,4.72,shell).rotation.x=s===1?0:PI;
      shard(heart,0xffba35,0,0,0,2.26,3.72).rotation.x=s===1?0:PI;
    }
    const flame=glow(heart,0xff9631,0,0,0,20,1.4);
    for(let i=0;i<16;i++) {
      const a=i*tau/16;
      const fragment=group(moving,cos(a)*7.3,9,sin(a)*7.3-12);
      piece(fragment,rock,iron,0,0,0,.52,.66,.51);
      shard(fragment,amber,0,.21,0,.32,1.28);
      animations.push(t=>{fragment.position.y=10+sin(t*.73+i)*2.7;fragment.rotation.y=t*.53;});
    }
    animations.push(t=>{
      const beat=Math.pow(.5+.5*cos(t*1.22),6);
      heart.rotation.y=t*.32;
      heart.position.y=12+.52*sin(t*1.22);
      flame.scale.x=1+beat*.54;
      heartLight.intensity=174+220*beat;
      gems.color.setScalar((dusk ? 1.22 : .88)+.22*beat);
    });
    for(let i=0;i<3;i++) {
      const wave=ring(moving,0xff9f58,0,3.08,-12,1,lit);
      wave.rotation.x=PI/2;
      animations.push(t=>{
        const s=(t*1.22/tau+i/3)%1;
        wave.scale.set(2+s*6.78,2+s*6.78,.65);
      });
    }
    arch(0,6,-33,5);
    for(const s of [-1,1]) {
      for(let i=0;i<4;i++) {
        const x=s*7.48,z=-35-i*3.2,h=rng(4,12);
        piece(fixed,hex,pick(basalt),x,6+h/2,z,.94,h,.94).rotation.z=s*.13;
        block(x,z,1.55);
        cluster(fixed,x-s*1.6,6,z,3.4,ruby);
      }
      for(let i=0;i<6;i++) {
        const blade=shard(fixed,ruby,s*(1.5+i*.63),6,-46,.94,14-i*1.28);
        blade.rotation.z=-s*(.13+i*.12);
      }
    }
    const king=group(fixed,0,6,-43);
    block(0,-43,4.35);
    for(let i=0;i<4;i++) box(king,iron,0,i*.51,0,9-i,.56,7-i);
    box(king,iron,0,6,-2,5.7,10,1.25);
    piece(king,rock,iron,0,5,0,2.87,3.24,1.79);
    piece(king,pebble,0xff4538,0,5.4,1.59,.72,1.25,.62,lit);
    glow(king,ruby,0,5.4,1.89,7,1.2);
    piece(king,rock,iron,0,8.39,0,1.69,1.62,1.63);
    for(const s of [-1,1]) {
      box(king,gold,s*.61,8.49,1.34,.81,.17,.16,lit).rotation.z=s*.19;
      piece(king,rock,0x513455,s*2.84,6.3,0,1.42,1.52,1.59);
      piece(king,rock,iron,s*3.12,4.4,1,1.17,2.28,1.11);
      shard(king,ruby,s*2.65,6,0,.83,3.3).rotation.z=-s*.34;
      shard(king,amber,s*.98,9,0,.5,2.31).rotation.z=-s*.19;
    }
    shard(king,ruby,0,9,.46,.61,3);

    const species = [
      {id:'sprite',color:0xf697ff,site:1,view:[.6,20,1.63,2.28,16.9],speed:2.7},
      {id:'snail',color:0x67ffcf,site:3,view:[-30.6,-10.4,-33,1.55,-12],speed:1.38},
      {id:'bat',color:0x60dcff,site:2,view:[-27,6,-27,5.2,1],speed:5.4},
      {id:'newt',color:0xff873e,site:4,view:[25,4,27.4,3.44,2],speed:3.6},
      {id:'ember',color:0xffdf54,site:5,view:[25.5,-14.5,28.5,2.93,-17],speed:4.3}
    ];
    const animals=[];
    // A single instanced pool of light per ground animal avoids a light pass per creature.
    const spillPlane=new T.PlaneGeometry();
    const spillMaterial=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 offset; varying vec3 lightTint;
        void main(){
          offset=position.xy*2.;
          vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
          lightTint=instanceColor*exp(-.0004*p.z*p.z);
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`varying vec2 offset; varying vec3 lightTint;
        void main(){gl_FragColor=vec4(lightTint,.49*(1.-smoothstep(.0,1.,length(offset))));}`
    });
    function animal(kind,x,y,z,angle,scale,mentor) {
      const info=species[kind];
      const root=group(moving,x,y,z);
      root.rotation.y=angle;
      root.scale.setScalar(scale);
      const phase=rng(0,tau);
      const ink=0x231535;
      const shell=info.material;
      const aura=glow(root,info.color,0,.58,.16,3.63*scale,.93);
      const spill=info.id==='bat' ? null : piece(moving,spillPlane,info.color,x,y+.034,z,1,1,1,spillMaterial);
      if (spill) spill.rotation.x=-PI/2;
      const eye=(px,py,pz,r)=>{
        oval(root,ink,px,py,pz,r,r*1.34,r);
        oval(root,0xffffff,px+.017,py+r*.46,pz+r*.86,r*.37,r*.43,r*.31,lit);
      };
      const wings=[];
      if (info.id==='sprite') {
        oval(root,0xd296fe,0,.6,0,.58,.54,.49,shell);
        for(const s of [-1,1]) {
          eye(s*.2,.66,.444,.081);
          oval(root,0xfdd1ff,s*.53,.5,0,.17,.23,.21,shell);
          oval(root,0xc774ff,s*.23,.17,.08,.22,.15,.27,shell);
        }
        for(let i=-1;i<=1;i++) shard(root,i?0x92faff:0xffe595,i*.27,.94,0,.2,i ? .5 : .73).rotation.z=-i*.4;
      } else if (info.id==='snail') {
        oval(root,0x30999d,0,.21,0,.34,.21,.86);
        oval(root,0x64fcca,0,.63,-.15,.47,.53,.54,shell);
        oval(root,0x84c9a7,0,.42,.66,.32,.34,.27);
        for(const s of [-1,1]) {
          const spiral=group(root,s*.45,.65,-.15);
          spiral.rotation.y=s*PI/2;
          for(let i=0;i<24;i++) {
            const r=.035+i*.015;
            oval(spiral,0x236780,r*cos(i*.4),r*sin(i*.4),-.42*r,.066,.066,.066);
          }
          cyl(root,0xa6ffe2,s*.17,.79,.7,.037,.48,shell).rotation.z=-s*.23;
          eye(s*.23,1.05,.7,.08);
        }
      } else if (info.id==='bat') {
        oval(root,0x3659c8,0,.59,0,.28,.39,.27,shell);
        for(const s of [-1,1]) {
          const wing=group(root,s*.17,.68,0);
          wings.push(wing);
          for(let i=0;i<3;i++) {
            const panel=piece(wing,cone,0x4371ce,s*(.18+i*.31),i*.09,0,.29,.73-i*.085,.085,shell);
            panel.rotation.z=PI+s*.4;
          }
          box(wing,0xb9fcff,s*.54,.38,0,1.21,.067,.062,lit).rotation.z=s*.24;
          piece(root,cone,0x7ff6ff,s*.16,.96,0,.127,.32,.11,shell);
          eye(s*.115,.66,.247,.06);
        }
      } else if (info.id==='newt') {
        oval(root,0x402543,0,.26,0,.33,.25,.72);
        oval(root,0x652d35,0,.31,.63,.46,.29,.43);
        for(let i=0;i<9;i++) {
          const r=.19-i*.018;
          oval(root,i%2?ink:0xff6b12,.21*sin(i*.59),.18,-.55-i*.14,r,r,r*1.4,i%2?stone:shell);
        }
        for(const s of [-1,1]) {
          for (const end of [-1,1]) {
            oval(root,ink,s*.37,.16,end*.38,.31,.11,.15).rotation.y=-s*end*.48;
            oval(root,amber,s*.56,.09,end*.5,.12,.07,.16,shell);
          }
          for(let i=0;i<5;i++) oval(root,0xff6222,s*.19,.43,.31-i*.16,.066,.075,.112,shell);
          eye(s*.26,.44,.91,.087);
          oval(root,amber,s*.36,.39,.76,.081,.067,.18,shell);
        }
        aura.position.y=.36;
      } else {
        oval(root,0xff7014,0,.52,0,.51,.51,.49,shell);
        oval(root,0xffec67,0,.46,.26,.39,.38,.29,shell);
        for(let i=-1;i<=1;i++) {
          piece(root,cone,0xff9212,i*.23,.98,0,.24,i ? .59 : 1.02,.24,shell).rotation.z=i*.39-.2;
        }
        for(const s of [-1,1]) eye(s*.18,.51,.51,.068);
      }
      animals.push({info,root,scale,mentor});
      animations.push(t=>{
        const u=t+phase;
        aura.scale.x=1+.13*sin(t*info.speed+phase);
        if (info.id==='sprite') {
          root.position.y=y+.27+.18*sin(2.7*u);
          root.rotation.z=.1*sin(1.6*u);
        } else if (info.id==='bat') {
          root.position.set(x+sin(u)*1.35,y+.34*cos(2*u),z+.62*cos(u));
          root.rotation.y=angle+.55*cos(u);
          wings[0].rotation.z=-.62*sin(u*9);
          wings[1].rotation.z=-wings[0].rotation.z;
        } else if (info.id==='ember') {
          const jump=abs(sin(u*2.15));
          root.position.y=y+.85*jump;
          root.scale.y=scale*(.79+.32*jump);
        } else {
          const pace=info.id==='snail' ? .31 : 1.25;
          root.position.x=x+.62*sin(u*pace);
          root.rotation.y=angle+.36*cos(u*pace);
        }
        if (spill) {
          spill.position.x=root.position.x;
          spill.scale.setScalar(scale*(2.3+info.material.emissiveIntensity-.52*(root.position.y-y)));
        }
      });
    }
    for(const info of species) {
      info.material=new T.MeshLambertMaterial({ emissive:info.color });
      animations.push(t=>{info.material.emissiveIntensity=.57+.24*sin(t*info.speed);});
    }
    animal(0,1.63,1,16.9,-.28,1,'npc_lava_glim');
    animal(0,-2,1,8,.56,.79);
    animal(0,1.91,12,36.2,-.64,.94);
    animal(0,-3.8,3,-9,.35,1.1);
    animal(1,-33,1,-12,1.12,.89,'npc_lava_slowhill');
    animal(1,-27.5,1,-11.6,-.87,.71);
    animal(1,-29.4,2,4,.78,.89);
    animal(2,-27,4.6,1,0,.94);
    animal(2,-29,6.4,-1,.16,.75);
    for(let i=0;i<10;i++) animal(2,rng(-10,10),rng(8,15),rng(-24,9),rng(-1,1),rng(.66,1.1));
    animal(2,-4,4,-12,.4,1,'npc_lava_bluewing');
    animal(3,27.4,3,2,-.76,1.12,'npc_lava_redtail');
    animal(3,25.6,3,-3.46,.41,.95);
    animal(3,-3.9,6,-38,1.17,1.31);
    animal(4,28.5,2,-17,-.87,1);
    animal(4,23,2,-19,.42,.73);
    animal(4,29.5,3,-2,-.44,.78);
    animal(4,3.4,3,-14,-.55,.83);

    const smoke=[], phases=[];
    for(const [x,y,z] of chimneys) {
      for(let i=0;i<7;i++) {
        smoke.push(x,y,z);
        phases.push(i/7);
      }
    }
    const steam=new T.BufferGeometry();
    steam.setAttribute('position',new T.Float32BufferAttribute(smoke,3));
    steam.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
    const wisps=new T.Points(steam,new T.ShaderMaterial({
      uniforms:{time:clock},transparent:true,depthWrite:false,
      vertexShader:`uniform float time; attribute float phase; varying float alpha;
        void main(){
          float f=fract(time*.19+phase);
          vec3 p=position+vec3(f*sin(time+position.x),5.*f,1.2*f*f);
          vec4 v=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*v;
          gl_PointSize=clamp((470.+1400.*f)/max(1.,-v.z),1.,128.);
          alpha=.27*(1.-f)*smoothstep(0.,.16,f);
        }`,
      fragmentShader:`varying float alpha;
        void main(){float a=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.91,.79,.98,a*alpha);}`
    }));
    wisps.frustumCulled=false;
    scene.add(wisps);
    const dust=new T.BufferGeometry();
    const particles=[], hues=[];
    for(let i=0;i<2050;i++) {
      const hot=i%3===0;
      particles.push(rng(-43,43),rng(0,1),rng(-52,50));
      const c=new T.Color(hot?amber:pick([violet,cyan,gold]));
      hues.push(c.r,c.g,c.b,hot?1:0);
    }
    dust.setAttribute('position',new T.Float32BufferAttribute(particles,3));
    dust.setAttribute('tint',new T.Float32BufferAttribute(hues,4));
    const stars=new T.Points(dust,new T.ShaderMaterial({
      uniforms:{time:clock},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`uniform float time;attribute vec4 tint;varying vec3 hue;
        void main(){
          vec3 p=position;
          p.y=fract(p.y+time*(.011+tint.w*.065))*(37.-21.*tint.w)-6.;
          p.x+=sin(p.y*.7+time+p.z)*.38;
          vec4 pos=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*pos;
          gl_PointSize=clamp(120./max(1.,-pos.z),1.,13.);
          hue=tint.rgb*(.67+.33*sin(time*1.8+p.x))*exp(-.00036*pos.z*pos.z);
        }`,
      fragmentShader:`varying vec3 hue;
        void main(){float a=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(hue,a*a);}`
    }));
    stars.frustumCulled=false;
    scene.add(stars);
    bake();
    makeHalos();
    function update(t) {
      clock.value=t;
      for (const animate of animations) animate(t);
      moving.updateMatrixWorld();
      for (const sync of updates) sync();
    }
    function groundAt(x,z) {
      const floor=floorAt(x,z);
      if (floor!==null) return floor;
      const shelf=sites.find(s => hypot(x-s.x,z-s.z)<s.r);
      return shelf ? shelf.y : -3;
    }
    return { scene,camera,sites,species,animals,floorAt,groundAt,setMood,update };
  };
})(window.GHIBLI_RPG);
