(function (game) {
  'use strict';

  game.createAlphaScene = function (T, mobile) {
    const { sin, cos, PI, hypot, abs, max, min } = Math;
    const tau = PI * 2;
    const { clamp, smoothstep, lerp, seededRandom } = T.MathUtils;
    seededRandom(71203);
    const rand = (a, b) => lerp(a, b, seededRandom());
    const pick = a => a[Math.floor(rand(0, a.length))];
    const vec = (x,y,z) => new T.Vector3(x,y,z);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(60, 1, .055, 230);
    const clock = {value:0}, night = {value:0}, pulse = {value:0};
    const animations = [], obstacles = [], decks = [], characters = [], gates = [];
    const sites = [
      {id:'valley',   from:[-5,6.34,35.6], look:[-3.65,4.63,26]},
      {id:'village',  from:[-13,6.64,14],  look:[-14,5.64,3]},
      {id:'market',   from:[14,9.56,12],   look:[15,8.39,3]},
      {id:'brook',    from:[3.4,2.1,18],   look:[5.7,.68,8]},
      {id:'wilds',    from:[-25,3.2,-1],   look:[-25,1.94,-11]},
      {id:'pets',     from:[18,3.52,27],   look:[18,1.65,19]},
      {id:'training', from:[21,17.4,-9],   look:[21,17,-23]},
      {id:'solar',    from:[-18,30.65,-15],look:[-18,27.48,-24]},
      {id:'council',  from:[0,36.1,2.4],   look:[0,34.12,-5]}
    ];

    const sun = new T.DirectionalLight(0xffefbd, 2.1);
    sun.position.set(-36,65,29);
    sun.target.position.y = 12;
    sun.castShadow = true;
    Object.assign(sun.shadow.camera,{left:-49,right:49,top:49,bottom:-49,near:1,far:148});
    sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
    sun.shadow.normalBias = .045;
    sun.shadow.bias = -.00022;
    const skyLight = new T.HemisphereLight(0xfff9ef,0x82bc92,1.85);
    const rim = new T.DirectionalLight(0xb7ffef,.9);
    rim.position.set(12,16,-30);
    const fill=new T.PointLight(0xffebca,8.5,10,1.6);
    scene.add(skyLight,sun,sun.target,rim,fill);
    scene.fog = new T.FogExp2(0xc1efdf,.0185);
    const horizon = {value:scene.fog.color};
    const skyTop = {value:new T.Color()};
    function shader(vertexShader, fragmentShader, options={}) {
      return new T.ShaderMaterial({
        uniforms:{clock,night,pulse,horizon,skyTop},
        vertexShader,
        fragmentShader:fragmentShader+`
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`, ...options
      });
    }
    const sky = new T.Mesh(new T.SphereGeometry(171,48,32),shader(`
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,`
      varying vec3 dir;
      uniform vec3 horizon,skyTop;
      uniform float night;
      void main(){
        vec3 d=normalize(dir);
        vec3 c=mix(horizon,skyTop,smoothstep(-.1,.7,d.y));
        float s=max(0.,dot(d,normalize(vec3(-.56,.42,-.88))));
        c+=vec3(1.,.8,.42)*(pow(s,18.)*.56+pow(s,800.)+smoothstep(.998,.9985,s))*(1.-night);
        vec3 v=d*175.;
        float stars=fract(sin(dot(floor(v),vec3(5.7,8.2,53.1)))*5682.);
        c+=smoothstep(.975,1.,stars)*(1.-smoothstep(.0,.22,length(fract(v)-.5)))*night;
        float moonA=distance(d,normalize(vec3(-.32,.58,-1.)));
        float moonB=distance(d,normalize(vec3(-.58,.5,-1.)));
        c+=night*vec3(.71,.98,1.)*(1.-smoothstep(.073,.075,moonA)+.27*exp(-moonA*9.));
        c+=night*vec3(1.,.81,.56)*(1.-smoothstep(.033,.035,moonB)+.16*exp(-moonB*16.));
        gl_FragColor=vec4(c,1.);`,{side:T.BackSide,depthWrite:false}));
    sky.renderOrder=-10;
    scene.add(sky);
    const planet = new T.Group();
    planet.position.set(49,42,-111);
    planet.rotation.z=.32;
    sky.add(planet);
    const planetBall = new T.Mesh(new T.SphereGeometry(17,48,32),shader(`
      varying vec3 n;
      void main(){
        n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,`
      varying vec3 n;
      uniform vec3 horizon;
      uniform float night;
      void main(){
        float band=.48+.22*sin(n.y*21.)+.08*sin(n.y*62.);
        vec3 c=mix(vec3(.35,.48,.95),vec3(1.,.66,.87),band);
        c*=.24+max(0.,dot(n,normalize(vec3(-.9,.6,.33))));
        gl_FragColor=vec4(mix(c,horizon,.48-.34*night),.87);`,{transparent:true}));
    const rings = new T.Mesh(new T.RingGeometry(21,31,96,10),shader(`
      varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
      varying vec2 p;
      void main(){
        float r=length(p);
        gl_FragColor=vec4(.94,.84,.64,.32+.17*sin(r*2.)+.1*sin(r*12.));`,
      {side:T.DoubleSide,transparent:true,depthWrite:false}));
    rings.rotation.x=1.64;
    planet.add(planetBall,rings);
    planetBall.renderOrder=-9;
    rings.renderOrder=-8;

    function texture(size, paint) {
      const c=document.createElement('canvas');
      c.width=c.height=size;
      paint(c.getContext('2d'),size);
      const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;
      map.wrapS=map.wrapT=T.RepeatWrapping;
      map.anisotropy=4;
      return map;
    }
    const barkMap=texture(512,(ctx,n)=>{
      ctx.fillStyle='#dfc2a3';ctx.fillRect(0,0,n,n);
      for(let i=0;i<380;i++){
        const start=rand(-20,n), bend=rand(1,12), phase=rand(0,tau);
        ctx.beginPath();
        for(let y=0;y<=n;y+=4) ctx.lineTo(start+bend*sin(y*tau/n+phase)+3*sin(4*y*tau/n+phase),y);
        ctx.lineWidth=rand(.6,7);
        ctx.strokeStyle=pick(['#52292645','#55322725','#fffbd940','#ffc26533']);
        ctx.stroke();
      }
    });
    const speckle=texture(512,(ctx,n)=>{
      ctx.fillStyle='#e3eadc';ctx.fillRect(0,0,n,n);
      for(let i=0;i<32000;i++){
        ctx.fillStyle=pick(['#2340321f','#40552222','#ffffcb55']);
        ctx.beginPath();ctx.ellipse(rand(0,n),rand(0,n),rand(.3,2.6),rand(1,6),rand(0,PI),0,tau);ctx.fill();
      }
    });
    // Painting detail must not move any of the seeded trees or paths.
    seededRandom(71421);
    const veins=texture(256,(ctx,n)=>{
      const gradient=ctx.createLinearGradient(0,0,n,0);
      ['#aecead','#f4ffde','#d9e4c3','#fffceb'].forEach((c,i)=>gradient.addColorStop(i/3,c));
      ctx.fillStyle=gradient;ctx.fillRect(0,0,n,n);
      ctx.strokeStyle='#fffff499';
      for(let i=0;i<11;i++){
        ctx.lineWidth=2.7-i*.18;
        for(const x of [0,n]){
          ctx.beginPath();ctx.moveTo(128,i*25);ctx.quadraticCurveTo((128+x)*.5,18+i*25,x,45+i*25);ctx.stroke();
        }
      }
      ctx.fillStyle='#ffffdfb0';ctx.fillRect(126,0,4,n);
    });
    const soft=texture(128,(ctx,n)=>{
      const g=ctx.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'#ffffffff');g.addColorStop(.25,'#ffffff70');g.addColorStop(1,'#ffffff00');
      ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
    });
    const solid=new T.MeshPhongMaterial({shininess:21,specular:0x202721});
    const leafMat=new T.MeshPhongMaterial({map:veins,side:T.DoubleSide,shininess:33,specular:0x273722});
    const wood=new T.MeshLambertMaterial({map:barkMap});
    const moss=new T.MeshLambertMaterial({map:speckle});
    const bright=new T.MeshBasicMaterial();
    const contact=new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.69,depthWrite:false});
    const gold=0xffce70, cream=0xfff4c7, mint=0x88ffe2, lime=0xdfff7d;
    const greens=[0x218362,0x56bc66,0x91cf43,0x35aa71,0x92df73,0x469548];
    const blossoms=[0xff92aa,0xffce69,0xfff5df,0xc0afff,0xffbbda];
    const sphere=new T.SphereGeometry(1,16,12), small=new T.SphereGeometry(1,8,6);
    const hoop=new T.TorusGeometry(1,.029,5,32);
    const glowMat=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const plane=new T.PlaneGeometry();
    function shadow(x,y,z,r){
      piece(fixed,plane,0x163421,x,y,z,r,r,1,contact).rotation.x=-PI/2;
    }
    glowMat.onBeforeCompile=s=>{
      s.uniforms.night=night;
      s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
        vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        mvPosition.xy+=position.xy*length(instanceMatrix[0].xyz);
        gl_Position=projectionMatrix*mvPosition;`);
      s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a *= .38 + night * .56;\n#include <opaque_fragment>');
    };
    const glass=shader(`
      varying vec3 world,n;
      void main(){
        mat4 m=modelMatrix*instanceMatrix;
        world=(m*vec4(position,1.)).xyz;
        n=mat3(m)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,`
      varying vec3 world,n;
      uniform float night,pulse;
      uniform vec3 horizon,skyTop;
      void main(){
        vec3 v=normalize(cameraPosition-world);
        vec3 N=normalize(n);
        float f=pow(1.-abs(dot(v,N)),2.5);
        vec3 r=reflect(-v,N);
        float light=max(0.,dot(r,normalize(vec3(-.55,.78,.45))));
        float shine=pow(light,25.)*.54+pow(light,180.)*1.8;
        float stripe=smoothstep(.32,.39,r.y)*(1.-smoothstep(.42,.67,r.y))*(.6+.4*sin(r.x*14.));
        vec3 env=mix(horizon,skyTop,smoothstep(.0,.94,r.y));
        vec3 c=mix(vec3(.025,.67,.32),env,.18+.4*max(r.y,0.));
        c+=vec3(.22,1.,.63)*(f+.16*pulse)+shine+stripe*.38;
        float a=.23+.55*f+.2*stripe+shine+.115*night;
        gl_FragColor=vec4(c,clamp(a,0.,.96));`,{transparent:true,depthWrite:false});
    function surface(rows,cols,point) {
      const positions=[], uv=[], indices=[];
      for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
        const u=i/cols,v=j/rows;
        positions.push(...point(u,v));uv.push(u,v);
        const k=j*(cols+1)+i;
        if(i<cols&&j<rows) indices.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();
      return g;
    }
    const blade=surface(7,4,(u,v)=>{
      const x=(2*u-1)*Math.pow(sin(v*PI),.78)*(1.25-.55*v);
      return [x,v,.25*v*v-.15*abs(x)+.055*sin(v*PI)];
    });
    const petal=surface(6,4,(u,v)=>{
      const x=(2*u-1)*Math.pow(sin(v*PI),.52)*(.52+.95*v);
      return [x,v,-.34*v*v-.17*x*x];
    });
    const profile=new T.SplineCurve([
      [0,-.8],[.66,-.66],[.97,-.23],[.98,.2],[.79,.64],[.43,1.04],[.13,1.41],[0,1.75]
    ].map(p=>new T.Vector2(...p)));
    const drop=new T.LatheGeometry(profile.getPoints(35),40);
    const distantDrop=new T.LatheGeometry(profile.getPoints(16),20);
    const smallPetal=surface(4,2,(u,v)=>[(2*u-1)*sin(v*PI),v,-.23*v*v]);
    const fixed=new T.Group(), moving=new T.Group(), batches=new Map();
    function group(parent,x=0,y=0,z=0) {
      const p=new T.Group();p.position.set(x,y,z);parent.add(p);return p;
    }
    function piece(parent,geometry,color,x,y,z,w,h=w,d=w,material=solid) {
      const p=group(parent,x,y,z);p.scale.set(w,h,d);
      const key=`${geometry.id}:${material.id}`;
      if(!batches.has(key)) batches.set(key,{geometry,material,items:[]});
      batches.get(key).items.push({p,color});
      return p;
    }
    const oval=(p,c,...args)=>piece(p,sphere,c,...args);
    const bead=(p,c,...args)=>piece(p,small,c,...args);
    const ring=(p,c,x,y,z,r,m)=>piece(p,hoop,c,x,y,z,r,r,r,m);
    const glow=(p,c,x,y,z,r)=>piece(p,plane,c,x,y,z,r,r,r,glowMat);
    function leaf(parent,c,x,y,z,w,h,yaw=0,tilt=1,shape=blade) {
      const geometry=h<.55||shape===petal&&h<1.22?smallPetal:shape;
      const l=piece(parent,geometry,c,x,y,z,w,h,h,leafMat);
      l.rotation.set(tilt,yaw,0,'YXZ');
      return l;
    }
    function flower(parent,x,y,z,r,color,count=9,tilt=1.48) {
      const p=group(parent,x,y,z);
      for(let i=0;i<count;i++) leaf(p,color,0,0,0,r*.34,r,i*tau/count,tilt+sin(i*8)*.09,petal);
      oval(p,gold,0,.045*r,0,r*.37,r*.11,r*.37);
      for(let i=0;i<7;i++) bead(p,cream,cos(i*2.4)*r*.29,r*.116,sin(i*2.4)*r*.29,r*.039);
      return p;
    }
    // Keep static scenery out of the animated matrix uploads. Divide the forest
    // into cells so a close-up doesn't draw every petal behind the camera.
    const frustum=new T.Frustum(), projection=new T.Matrix4(), bounds=new T.Sphere();
    function cullResidents(){
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      for(const {root,scale} of characters){
        bounds.center.copy(root.position);
        bounds.center.y+=scale*.8;bounds.radius=scale*1.6;
        root.visible=frustum.intersectsSphere(bounds);
        root.userData.distant=camera.position.distanceToSquared(bounds.center)>(mobile?225:484);
      }
    }
    function bake() {
      fixed.updateMatrixWorld();moving.updateMatrixWorld();
      for(const {geometry,material,items} of batches.values()){
        const cells=new Map();
        for(const item of items){
          let root=item.p;
          while(root.parent&&root.parent!==moving) root=root.parent;
          const matrix=item.p.matrixWorld.elements;
          const live=root.parent===moving;
          if(live){
            item.root=root;
            item.detail=item.p.matrixWorld.getMaxScaleOnAxis()<.135;
          }
          const key=live?'live':items.length<400?'all':`${Math.floor(matrix[12]/24)}:${Math.floor(matrix[14]/24)}`;
          if(!cells.has(key)) cells.set(key,[]);
          cells.get(key).push(item);
        }
        for(const [key,parts] of cells){
          const mesh=new T.InstancedMesh(geometry,material,parts.length);
          parts.forEach((item,i)=>{
            mesh.setMatrixAt(i,item.p.matrixWorld);
            if(material!==glass){
              item.tint=new T.Color(item.color);
              mesh.setColorAt(i,item.tint);
            }
          });
          mesh.castShadow=key!=='live'&&!material.transparent&&material!==bright;
          mesh.receiveShadow=!material.transparent&&material!==bright;
          if(material===glowMat) mesh.renderOrder=4;
          if(key==='live'){
            mesh.frustumCulled=false;
            mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
            if(mesh.instanceColor) mesh.instanceColor.setUsage(T.DynamicDrawUsage);
            animations.push(()=>{
              let count=0;
              for(const {root,p,detail,tint} of parts){
                if(!root.visible||(detail&&root.userData.distant)) continue;
                mesh.setMatrixAt(count,p.matrixWorld);
                if(tint) mesh.setColorAt(count,tint);
                count++;
              }
              mesh.count=count;
              mesh.instanceMatrix.needsUpdate=true;
              if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
            });
          }
          scene.add(mesh);
        }
      }
      batches.clear();fixed.clear();
    }
    // Tapered branches follow the local frame of the curve, including at vertical bends.
    const tubes=new Map();
    function stem(points,r,end,c,material=wood,steps=12,sides=7) {
      const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
      const frames=path.computeFrenetFrames(steps,false);
      const g=surface(steps,sides,(u,v)=>{
        const j=Math.round(v*steps),radius=lerp(r,end,v)*(1+.04*sin(v*15+u*tau*3));
        return path.getPointAt(v).addScaledVector(frames.normals[j],cos(u*tau)*radius)
          .addScaledVector(frames.binormals[j],sin(u*tau)*radius).toArray();
      });
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*max(1,Math.round(r*1.6)),uv.getY(i)*max(1,path.getLength()/8));
      if(!tubes.has(material)) tubes.set(material,{pos:[],uv:[],indices:[],colors:[]});
      const data=tubes.get(material), base=data.pos.length/3;
      const color=new T.Color(c);
      for(const i of g.index.array) data.indices.push(i+base);
      data.pos.push(...g.attributes.position.array);data.uv.push(...uv.array);
      for(let i=0;i<uv.count;i++) data.colors.push(color.r,color.g,color.b);
    }
    function finishStems(){
      for(const [mat,data] of tubes){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(data.pos,3));
        g.setAttribute('color',new T.Float32BufferAttribute(data.colors,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
        g.setIndex(data.indices);g.computeVertexNormals();
        const m=mat.clone();m.vertexColors=true;
        const mesh=new T.Mesh(g,m);
        mesh.castShadow=mesh.receiveShadow=mat!==bright;scene.add(mesh);
      }
      tubes.clear();
    }
    const river=z=>3+sin(.14*z)*3.65+sin(.31*z)*.83;
    const bank=(x,z)=>min(abs(x-river(z))-3.1-.62*cos(z*.24),hypot(x,z+10)-10);
    function ground(x,z){
      const d=bank(x,z);
      const hill=.28*sin(.33*x+.06*z)+.17*cos(.49*z)+.06*sin(x*.98+z*.76);
      return -1.1+smoothstep(d,-2.4,2.8)*(2+hill)+smoothstep(hypot(x,z),33,58)*(5+3*sin(.2*x)+2*cos(.4*z));
    }
    const terrain=surface(196,196,(u,v)=>{
      const x=124*(u-.5),z=124*(.5-v);
      return [x,ground(x,z),z];
    });
    const colors=[];
    for(let i=0;i<terrain.attributes.position.count;i++){
      const x=terrain.attributes.position.getX(i),z=terrain.attributes.position.getZ(i);
      const c=new T.Color(0x347355).lerp(new T.Color(0xb4d858),clamp(.52+.21*cos(x*.72)+.24*sin(z*.63+x*.18)+rand(-.08,.08),0,1));
      c.lerp(new T.Color(0xf3d595),1-smoothstep(bank(x,z),-.3,1.9));
      c.lerp(new T.Color(0x379996),1-smoothstep(bank(x,z),-1.7,-.1));
      colors.push(...c.toArray());
      terrain.attributes.uv.setXY(i,x/4,z/4);
    }
    terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const land=new T.Mesh(terrain,new T.MeshLambertMaterial({vertexColors:true,map:speckle}));
    land.receiveShadow=true;scene.add(land);
    const water=new T.Mesh(new T.PlaneGeometry(40,120),shader(`
      varying vec3 w;
      void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`
      varying vec3 w;
      uniform float clock,night;
      uniform vec3 horizon;
      void main(){
        vec2 p=w.xz;
        float a=sin(p.x*6.+sin(p.y*3.-clock*1.7)+clock*.7);
        float b=sin(p.y*13.+sin(p.x*4.+clock)+a-clock*2.);
        float r=sin(p.y*4.+p.x*2.-clock)+b*.32+a*.54;
        vec3 n=normalize(vec3(.07*a,1.,.11*r));
        vec3 v=normalize(cameraPosition-w);
        float f=pow(1.-clamp(dot(v,n),0.,1.),3.);
        vec3 c=mix(vec3(.025,.54,.63)*(1.-night*.74),horizon,.13+f*.73);
        c+=smoothstep(1.49,1.86,r)*vec3(.64,.96,.99)*(.92-.54*night);
        c+=smoothstep(.985,1.,dot(reflect(-v,n),normalize(vec3(-.3,.45,-.83))))*1.4;
        gl_FragColor=vec4(c,.55+f*.38);`,{transparent:true,depthWrite:false}));
    water.rotation.x=-PI/2;water.renderOrder=-1;scene.add(water);

    const crownMap=texture(256,(ctx,n)=>{
      for(let i=0;i<540;i++){
        const a=rand(0,tau),r=Math.sqrt(rand(0,1))*108;
        ctx.fillStyle=pick(['#eaf7b4','#a2d886','#d5eca2','#8cbe84','#f6ffaf']);
        ctx.beginPath();ctx.ellipse(n/2+r*cos(a),n/2+r*sin(a),rand(7,19),rand(3,8),a+rand(-.7,.7),0,tau);ctx.fill();
      }
    });
    const crownMat=new T.MeshLambertMaterial({map:crownMap,alphaTest:.45,side:T.DoubleSide});
    function breeze(shader){
      shader.uniforms.clock=clock;
      shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float wind = sin(clock*1.4+instanceMatrix[3].x*.6+instanceMatrix[3].z*.3);
        transformed.x += wind*.045*uv.y;
        transformed.z += sin(clock*1.8+position.x*2.)*.022*uv.y;
      `);
    }
    crownMat.onBeforeCompile=breeze;
    const crown=surface(5,5,(u,v)=>[2*u-1,.22-.65*((u-.5)**2+(v-.5)**2),1-2*v]);
    function foliage(x,y,z,r,dense){
      const hue=pick(greens);
      for(let i=0;i<(dense?12:5);i++){
        const a=i*2.4, k=rand(.42,.81)*r;
        const p=piece(fixed,crown,i%2?hue:pick(greens),x+cos(a)*r*.51,y+rand(-.23,.25)*r,z+sin(a)*r*.51,k,k,k,crownMat);
        p.rotation.set(rand(-.85,.85),a,rand(-.58,.58));
      }
    }
    function vine(x,y,z,h){
      const bend=rand(-.75,.75);
      stem([[x,y,z],[x+bend,y-h*.45,z+.32],[x,y-h,z]],.069,.023,0x53833f,solid,8,4);
      for(let j=0;j<h;j+=.49) {
        const side=Math.round(j*2)%2?1:-1;
        leaf(fixed,pick(greens),x+sin(j/h*PI)*bend,y-j,z+.32*sin(j/h*PI),.18,.51,side*1.54,2.23);
      }
      bead(fixed,lime,x,y-h,z,.09,.19,.09,bright); glow(fixed,lime,x,y-h,z,.94);
    }
    function tree(x,z,h,r,hero=false,far=false){
      const y=ground(x,z)-.6;
      const bark=pick([0x906048,0x75503c,0x89523d,0x714835]);
      const drift=hero?0:rand(-2,2);
      const back=hero?-4:rand(-2,2);
      const top=y+h;
      stem([[x,y,z],[x+r*.22,y+.13*h,z-.4],[x-r*.28,y+.49*h,z+back*.5],[x+drift,top,z+back]],r*1.36,r*.38,bark,wood,hero?32:14,hero?24:10);
      if(!far){
        obstacles.push({x,z,r:r*1.04,top,base:y});
        for(let i=0;i<9;i++){
          const a=tau*i/9, dx=cos(a)*r,dz=sin(a)*r;
          const ex=x+dx*rand(2.3,3.7),ez=z+dz*rand(2.3,3.7);
          stem([[x,y+rand(2,4)*r,z],[x+dx,y+r*.85,z+dz],[x+dx*1.7,y+r*.34,z+dz*1.7],[ex,ground(ex,ez)-.12,ez]],r*.49,.09,bark);
        }
      }
      const count=hero?15:far?3:6;
      for(let i=0;i<count;i++){
        let a=i*2.4+1.4;
        if(hero&&i>=4&&sin(a)>-.25) a=PI*1.5+(i%2?1:-1)*(.57+i*.057);
        const l=(hero?rand(10,17):rand(4,8));
        const dx=cos(a)*l,dz=sin(a)*l;
        const by=top-h*.49*(1-i/count),ey=by+h*.14;
        const ex=x+dx+drift,ez=z+dz+back;
        stem([[x+drift*.4,by,z+back*.7],[x+.34*dx,by+h*.074,z+dz*.28+back],[ex,ey,ez]],r*.56,.13,bark,wood,9,7);
        foliage(ex,ey,ez,hero?4.7:4.4,!far);
        if(!far && i%2===0) vine(ex,ey,ez,rand(3,8));
      }
      foliage(x+drift,top,z+back,hero?5.5:5,true);
    }
    tree(0,-12,40,3.7,true);
    for(const [x,z,h,r] of [[-20,3,27,2.1],[-10,-3,24,1.7],[23,1,26,2.2],[12,-7,24,1.5],
      [-32,-10,25,2],[-19,-15,19,1.9],[-28,19,29,2.6],[31,20,27,2.2],[-17,34,23,2],[11,36,25,2.1]]) tree(x,z,h,r);
    for(let i=0;i<48;i++){
      const a=i*2.4, r=rand(42,60);
      tree(cos(a)*r,sin(a)*r,rand(16,42),rand(1.2,3.4),false,true);
    }
    const rock=new T.DodecahedronGeometry(1,0);
    for(let i=0;i<68;i++){
      const a=i*tau/68,r=rand(59,86);
      piece(fixed,rock,pick([0x448e81,0x356d75,0x6ba990]),cos(a)*r,0,sin(a)*r,rand(6,15),rand(16,48),rand(6,15),moss);
    }
    function fern(x,y,z,r){
      for(let i=0;i<9;i++) leaf(fixed,pick(greens),x,y,z,r*rand(.1,.23),r*rand(.56,1.2),i*2.4,rand(.28,1.3));
    }
    const grass=surface(3,1,(u,v)=>[(u-.5)*(1-v),v,.25*v*v]);
    const lawn=new T.MeshLambertMaterial({side:T.DoubleSide});
    lawn.onBeforeCompile=breeze;
    for(let i=0;i<(mobile?1550:2950);i++){
      const x=rand(-37,37),z=rand(-35,39),y=ground(x,z);
      if(y<.12) continue;
      for(let j=0;j<5;j++) piece(fixed,grass,pick(greens),x+rand(-.12,.12),y-.06,z+rand(-.12,.12),.09,rand(.19,.54),.54,lawn).rotation.y=j*2.4;
      if(i%10===0) fern(x,y,z,rand(.38,1.5));
      if(i%7===0){
        const color=pick(blossoms);
        for(let k=0;k<4;k++){
          const dx=x+rand(-.48,.48),dz=z+rand(-.48,.48);
          const f=group(fixed,dx,ground(dx,dz)+.19,dz);
          f.rotation.x=rand(.25,1);
          for(let j=0;j<5;j++) leaf(f,color,0,0,0,.08,.16,j*tau/5,1.62,petal);
          bead(f,gold,0,.03,0,.06);
        }
      }
    }
    for(let i=0;i<220;i++){
      const z=rand(-37,36),x=river(z)+pick([-1,1])*rand(2.65,4.9);
      const y=ground(x,z),r=rand(.14,.72);
      piece(fixed,rock,pick([0x617763,0x897e68,0x8b9980,0xb8b39c]),x,y,z,r,r*.6,r*.86,moss).rotation.y=i;
      if(i%6===0&&y>-.18) fern(x,y,z,1.26);
    }
    for(let i=0;i<32;i++){
      const z=rand(-20,29),x=river(z)+pick([-1,1])*rand(1.4,2.6);
      const r=rand(.33,.87);
      oval(fixed,0x4caa76,x,.038,z,r,.062,r,moss);
      if(i%3===0) flower(fixed,x,.12,z,r*.63,pick(blossoms),11,1.17);
    }
    for(let i=0;i<28;i++){
      const z=rand(3,25),x=river(z)+rand(-1.4,1.4);
      const fish=group(moving,x,-.31,z);
      bead(fish,pick([gold,cream,0xff8566]),0,0,0,.09,.11,.27,bright);
      leaf(fish,gold,0,0,-.21,.12,.21,PI,1.43,petal);
      animations.push(t=>{fish.position.x=x+.63*sin(t*.6+i);fish.position.z=z+cos(t*.6+i);fish.rotation.y=t*.6+i+PI/2;});
    }
    for(let i=0;i<18;i++){
      const x=rand(-33,-18),z=rand(-16,-5);
      if(abs(x+25)<2.4&&z>-12) continue;
      const y=ground(x,z),s=rand(.45,2);
      oval(fixed,cream,x,y+s*.54,z,.19*s,.76*s,.19*s);
      oval(fixed,pick([0x36d9ca,0xbca4fc,0x57cab2]),x,y+1.21*s,z,.81*s,.43*s,.81*s);
      for(let j=0;j<8;j++) bead(fixed,mint,x+.58*s*cos(j*.8),y+1.51*s,z+.58*s*sin(j*.8),s*.092,.06,s*.09,bright);
      glow(fixed,mint,x,y+s,z,2.3*s);
    }
    for(const side of [-1,1]){
      stem([[-25+side*4,0,-10],[-25+side*3.3,4,-10],[-25+side*1.6,6,-11],[-25,6.4,-11]],.55,.18,0x669935);
      for(let j=0;j<6;j++) vine(-25+side*rand(.3,3),6,-10,rand(1,2.7));
    }
    function deck(x,y,z,r,floating=false){
      decks.push({x,y,z,r});
      if(floating){
        for(let i=0;i<13;i++){
          const a=i*2.4;
          const depth=rand(1.5,4.4);
          piece(fixed,rock,0x537571,x+cos(a)*r*.54,y-depth-.18,z+sin(a)*r*.54,r*.47,depth,r*.47,moss);
          if(i%2===0) vine(x+cos(a)*r*.88,y-.45,z+sin(a)*r*.88,rand(3,8));
        }
      }
      oval(fixed,0x765039,x,y-.79,z,r,.78,r,wood);
      const turf=oval(fixed,0x8ec953,x,y-.27,z,r,.32,r,moss);
      turf.rotation.y=.45;
      for(let i=0;i<23;i++){
        const a=i*tau/23;
        leaf(fixed,pick(greens),x+r*.78*cos(a),y-.23,z+r*.78*sin(a),r*.13,r*.39,PI/2-a,1.49);
        const bx=x+r*.88*cos(a),bz=z+r*.88*sin(a);
        if(i%3===0) flower(fixed,bx,y-.07,bz,.28,blossoms[i%5],6,1.27);
        for(let k=0;k<5;k++)
          leaf(fixed,greens[(i+k)%6],bx,y-.15,bz,.09,.29+.19*sin(i+k)**2,a+k*2.4,.78);
      }
      ring(fixed,lime,x,y-.12,z,r*.84,bright).rotation.x=PI/2;
    }
    function bridge(start,end){
      const [x,y,z]=start,[tx,ty,tz]=end;
      const len=hypot(tx-x,tz-z),angle=Math.atan2(tx-x,tz-z);
      const at=(u,side,lift)=>[lerp(x,tx,u)+cos(angle)*side,lerp(y,ty,u)-sin(u*PI)*1.15+lift,lerp(z,tz,u)-sin(angle)*side];
      const n=Math.ceil(len/.58);
      for(let j=0;j<=n;j++){
        const u=j/n,p=at(u,0,0);
        oval(fixed,j%2?0xc79b60:0x996840,...p,1.28,.14,.48,wood).rotation.y=angle;
        decks.push({x:p[0],y:p[1],z:p[2],r:1.18});
        if(j%4===0) for(const side of [-1,1]){
          oval(fixed,0x845b34,...at(u,side,.52),.067,.74,.067);
          bead(fixed,lime,...at(u,side,1.24),.12,.18,.12,bright);
          glow(fixed,gold,...at(u,side,1.24),1);
        }
      }
      for(const side of [-1,1]) stem([0,.25,.5,.75,1].map(u=>at(u,side,1)),.083,.083,0x638b38);
    }
    deck(-14,4,5,7);deck(15,7,4,6.7);deck(21,15,-13,5.6,true);
    deck(-18,27,-23,7,true);deck(0,32,-4,7.4);
    bridge([-6,3.2,28],[-14,4,11]);bridge([-8,4,5],[9,7,5]);bridge([19,7,0],[21,15,-8]);
    bridge([-13,27,-19],[-4,32,-9]);
    bridge([15,7,10],[18,1.3,17]);
    flower(fixed,-5,3.22,31,6,0xfffaeb,17,1.83);
    for(let j=0;j<154;j++){
      const u=Math.sqrt(j/154),a=j*2.4;
      bead(fixed,j%3?0xffcb53:0xffe492,-5+cos(a)*u*2.07,3.49+.67*Math.sqrt(1-u*u),31+sin(a)*u*2.07,.129,.098,.129);
    }
    decks.push({x:-5,y:4.12,z:31,r:4.6});
    stem([[-5,0,31],[-5.4,1.4,31],[-5,3.42,31]],.69,.42,0x75af45);
    for(let i=0;i<9;i++) leaf(fixed,pick(greens),-5,1.2,31,1.6,4.6,i*2.4,1.16);
    function home(x,y,z,r,angle,detailed){
      const p=group(fixed,x,y,z);p.scale.setScalar(r);p.rotation.y=angle;
      obstacles.push({x,z,r:r*.92,base:y-r*.84,top:y+r*1.15});
      piece(p,detailed?drop:distantDrop,mint,0,0,0,1,1,1,glass);
      bead(p,0x64944c,0,-.63,0,.87,.15,.87,moss);
      if(detailed) shadow(x,y-r*.74+.04,z,r*2.35);
      ring(p,gold,0,-.54,0,.83,bright).rotation.x=PI/2;
      for(let i=0;i<9;i++) leaf(p,pick(greens),0,-.74,0,.36,1.19,i*tau/9,1.79,petal);
      for(let i=0;i<5;i++) leaf(p,0x8ed65f,0,1.36,0,.19,.61,i*1.26,.49);
      bead(p,lime,0,1.65,0,.085,.14,.085,bright);
      for(const side of [-1,1]){
        bead(p,0x89ce4b,side*.38,-.38,.89,.09,.29,.093).rotation.z=side*-.32;
        leaf(p,lime,side*.45,-.24,.93,.15,.43,side*1.29,.8);
      }
      ring(p,0xb48541,0,-.042,.965,.446).scale.z*=2.7;
      ring(p,cream,0,-.042,.994,.409,bright);
      bead(p,gold,0,.41,.98,.082,.1,.082,bright);
      glow(p,lime,0,.12,0,2.75);
      ring(p,gold,0,.94,0,.536,bright).rotation.x=PI/2;
      bead(p,cream,0,.68,0,.11,.16,.11,bright);
      glow(p,gold,0,.64,0,1.15);
      if(detailed){
        for(let i=0;i<7;i++){
          const a=angle+.66+i*(tau-1.32)/6;
          const points=[[.82,-.56],[1.014,0],[.8,.63],[.46,1.02],[.08,1.51]].map(([w,h])=>
            [x+sin(a+h*.21)*w*r,y+h*r,z+cos(a+h*.21)*w*r]);
          stem(points,.018*r,.008*r,lime,bright);
        }
        oval(p,0xa9774e,-.35,-.29,.02,.4,.086,.52);
        oval(p,cream,-.35,-.2,.02,.35,.082,.5);
        oval(p,0x6cb993,-.35,-.148,.194,.343,.094,.32);
        for(let j=0;j<3;j++) flower(p,-.55+j*.18,-.056,.22,.065,cream,5);
        oval(p,0xffcabe,-.35,-.09,-.24,.27,.09,.17);
        ring(p,gold,.52,.03,.04,.3).rotation.y=-.34;
        oval(p,0xe69685,.52,-.22,.04,.26,.11,.26);
        oval(p,0x8a6442,.53,.38,.04,.015,.35,.015);
        oval(p,0x9c6442,.04,-.23,.41,.18,.042,.16);
        oval(p,0x7e592c,.04,-.38,.41,.04,.14,.04);
        oval(p,lime,.04,-.13,.41,.056,.083,.056,bright);
        flower(p,0,.43,1,.18,0xff9abc,6).rotation.x=1.12;
      }
    }
    home(-14,6.24,2,2.72,.04,true);
    home(-18.6,5.85,5.8,2.22,.98,true);
    home(-9,5.65,4.2,1.95,-.75,true);
    home(-6,1.46,-7,1.83,.4,true);
    home(8,1.7,-9,2.12,-.36,true);
    for(const [cx,cz,height,r] of [[0,-12,25,6.8],[-20,3,18,4.3],[-10,-3,16,3.7],[23,1,19,4.4],[12,-7,15,3.8],[-28,19,21,4.5],[31,20,21,4.3]]){
      for(let j=0;j<(cx===0?24:9);j++){
        const a=j*2.4+cx, y=(cx===0?4:9)+j*(height-3)/(cx===0?24:9);
        const x=cx+sin(a)*r,z=cz+cos(a)*r, size=rand(1.12,1.93);
        stem([[cx,y-.4,cz],[(x+cx)/2,y-1.8,(z+cz)/2],[x,y-size*.72,z]],.46,.24,0x956347);
        home(x,y,z,size,a,false);
      }
    }

    // Market flower awnings, hanging lanterns, vials, seeds and crystals.
    for(let i=-1;i<=1;i++){
      const x=15+i*4.06,z=1.35+abs(i)*2;
      const booth=group(fixed,x,7,z);booth.rotation.y=-i*.64;
      for(const side of [-1,1]){
        oval(booth,0x996039,side*1.45,1.43,0,.09,1.7,.09);
        leaf(booth,0x4fa654,side*1.45,1.64,0,.32,.88,side*PI/2,.7);
        oval(booth,cream,side*1.4,2.39,.24,.18,.28,.18,bright);
        glow(booth,gold,side*1.4,2.39,.24,1.4);
      }
      for(let j=0;j<12;j++){
        const a=j*tau/12;
        leaf(booth,[0xff859a,0xffbd58,0x9c8df4][i+1],0,3.47,0,.64,2.13,a,2.13,petal);
        bead(booth,gold,2.11*sin(a),2.95,2.11*cos(a),.06,.087,.06,bright);
      }
      flower(booth,0,3.54,0,.81,cream);
      oval(booth,0x765839,0,.47,0,1.57,.59,.68,wood);
      shadow(x,7.076,z,3.4);
      for(let j=-4;j<=4;j++){
        const a=j*.298;
        leaf(booth,j%2?0x3e9778:0x61c59b,1.49*sin(a),1,.67*cos(a),.24,.59,0,2.68,petal);
        bead(booth,gold,1.49*sin(a),.78,.67*cos(a)+.18,.06);
      }
      oval(booth,0xf6c179,0,.98,.11,1.83,.12,.85);
      for(let j=-3;j<=3;j++){
        const h=rand(.2,.38);
        const c=pick([mint,lime,0x59ff83,0x29d99b]);
        if(i===0){
          piece(booth,drop,c,j*.38,1.22,.33,.153,.153,.153,glass);
          oval(booth,c,j*.38,1.21,.33,.127,.11,.127,bright);
          bead(booth,0xb67844,j*.38,1.46,.33,.055,.08,.055);
        }else if(i<0) flower(booth,j*.4,1.12,.33,.3,pick(blossoms),6,1.2);
        else piece(booth,rock,pick([0x85faff,0xffc1ec,0xe7b4ff]),j*.4,1.11+h,.33,.18,h,.18,bright);
      }
    }
    for(let j=0;j<19;j++){
      const x=9+j*.65,y=11.95+1.13*cos(j*PI/9);
      leaf(fixed,pick(blossoms),x,y,5,.18,.56,0,PI,petal);
      bead(fixed,cream,x,y,5,.071,.071,.071,bright);
    }
    stem([[9,13,5],[12,11.95,5],[14.85,10.82,5],[18,11.95,5],[20.7,13,5]],.038,.038,0x9c7337);
    for(let i=0;i<10;i++){
      const a=i*tau/10,r=4.86,x=-18+r*cos(a),z=-23+sin(a)*r;
      if(z>-20&&abs(x+18)<2.6) continue;
      flower(fixed,x,27.41,z,1.58,0xffbb26,15,1.68);
      glow(fixed,0xffc641,x,28,z,3.8);
    }
    flower(fixed,-18,27.35,-23,2.64,0xffce47,18,1.63);
    for(let j=0;j<68;j++){
      const a=j*2.4,x=-18+cos(a)*1.36,z=-23+sin(a)*1.36;
      const ray=bead(moving,gold,x,29,z,.025,.089,.025,bright);
      animations.push(t=>{ray.position.y=27.6+(j*.719+6-(t*.61)%6)%6;});
    }
    for(let j=0;j<6;j++){
      const x=21+sin(j*1.18)*3,y=17+j*1.4,z=-17-j*3.45;
      const p=group(moving,x,y,z);
      ring(p,gold,0,0,0,1.68,bright);
      ring(p,0x5eab49,0,0,0,1.81);
      for(let i=0;i<15;i++) leaf(p,i%3?lime:gold,1.8*cos(i*tau/15),1.8*sin(i*tau/15),0,.15,.6,0,.03).rotation.z=i*tau/15-.93;
      glow(p,cream,0,1.65,0,1.6);
      const spark=glow(p,lime,0,0,0,.01);
      gates.push({p,spark,passed:false});
    }
    const nestY=ground(18,19)+.17;
    flower(fixed,18,nestY,19,3.23,0xffb7cd,16,1.64);
    for(let j=-1;j<=1;j++){
      oval(fixed,[0xffe6a1,mint,0xffb6d6][j+1],18+j*.79,nestY+.94,19,.44,.58,.44);
      glow(fixed,cream,18+j*.79,nestY+1.18,19,1.2);
    }
    for(let i=0;i<5;i++) flower(fixed,14+i*2,ground(14+i*2,16),16,1.3,pick(blossoms));
    for(const x of [14,22]){
      stem([[x-1,1,21],[x-1,3,21],[x,3.74,21],[x+1,3,21],[x+1,1,21]],.14,.11,0x658c43);
      for(const side of [-1,1]) stem([[x+.69*side,3.45,21],[x+.57*side,2.51,21],[x+.48*side,1.82,21]],.042,.042,0x799245);
      oval(fixed,0x98c846,x,1.82,21,.84,.11,.48);
    }
    piece(fixed,sphere,mint,0,34.1,-4,7.58,7.58,7.58,glass);
    for(let i=0;i<3;i++){
      const halo=ring(fixed,gold,0,34.1,-4,7.71);
      halo.rotation.set(1.24,0,i*PI/3,'ZXY');
      halo.scale.z*=.54;
    }
    const heart=group(moving,0,34.69,-4);
    piece(heart,drop,mint,0,0,0,1,1,1,glass);
    piece(heart,new T.OctahedronGeometry(.63),lime,0,0,0,.92,1.55,.92,bright);
    glow(heart,0x55ffb7,0,0,0,5);
    for(let j=0;j<3;j++) ring(heart,cream,0,0,0,1.37,bright).rotation.set(j*.82,j*.69,.31);
    animations.push(t=>{heart.rotation.y=t*.55;heart.position.y=34.69+.22*sin(t);heart.scale.setScalar(1+pulse.value*.13);});
    for(let i=0;i<7;i++){
      const a=(i-3)*.77,x=sin(a)*4.72,z=-4-cos(a)*4.72;
      oval(fixed,0x99704a,x,32.54,z,.86,.75,.86,wood);
      leaf(fixed,pick(greens),x+.53*sin(a),32.3,z-.53*cos(a),1.04,3.19,PI-a,.11);
      flower(fixed,x,33.15,z,1.17,blossoms[i%5]);
    }

    const fallMat=shader(`
      varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
      varying vec2 v;
      uniform float clock, night;
      void main(){
        float a=sin(v.x*41.+sin(v.y*13.+clock*3.));
        float b=sin(v.y*16.+clock*6.+a+v.x*12.);
        gl_FragColor=vec4(mix(vec3(.26,.83,.93),vec3(.9,1.,1.),a*.29+.38+b*.18)*(1.-.55*night),
          smoothstep(0.,.13,min(v.x,1.-v.x))*(.73+.12*a+.09*b));`,{side:T.DoubleSide,transparent:true,depthWrite:false});
    const fall=new T.Mesh(surface(28,18,(u,v)=>[5.8+(u-.5)*3.24+3.8*v**3,6.92*v,3.83+2.58*Math.sqrt(1-v)+sin(u*24)*.12]),fallMat);
    scene.add(fall);
    for(let i=0;i<29;i++){
      const x=rand(4.2,7.6),z=rand(6,6.84);
      bead(fixed,0xb8fff7,x,.11,z,rand(.13,.4),rand(.09,.24),.24,bright);
      glow(fixed,mint,x,.26,z,1.4);
    }
    // A ribbon of luminous sap traces each pulse up the trunk and out to the lake.
    for(let i=0;i<6;i++){
      const points=[];
      for(let j=0;j<17;j++){
        const a=i*tau/6+j*.18,r=5.5-j*.19;
        points.push([cos(a)*r,j*1.97,-12+sin(a)*r-j*.18]);
      }
      stem(points,.066,.019,mint,bright,42,5);
    }
    const pulseRing=ring(moving,mint,0,.15,-10,1,bright);
    animations.push(t=>{
      const r=(t%7)*1.52;
      pulseRing.scale.set(r,r,1);
      pulseRing.rotation.x=PI/2;
      pulseRing.position.y=r<9 ? .15 : -1;
    });
    const dustGeometry=new T.BufferGeometry();
    const motes=[];
    for(let i=0;i<(mobile?1300:2600);i++) motes.push(rand(-31,31),rand(0,1)**2*42,rand(-31,36));
    dustGeometry.setAttribute('position',new T.Float32BufferAttribute(motes,3));
    const dust=new T.Points(dustGeometry,shader(`
      uniform float clock,pulse;
      varying float alpha;
      void main(){
        vec3 p=position;
        float t=clock*.55+p.x*11.;
        p+=vec3(sin(t),sin(t*.84),cos(t*.51))*.63;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(79./-mv.z,1.,17.);
        alpha=(.45+.34*sin(t*2.)+.21*pulse)*(1.-smoothstep(14.,36.,-mv.z));
      }`,`
      varying float alpha;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,1.,.47,alpha*(1.-smoothstep(.04,.48,r)));`,
      {transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    dust.renderOrder=5;scene.add(dust);
    const shaftMat=shader(`
      varying vec2 v;
      varying float dist;
      void main(){
        v=uv;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        dist=-mv.z;
        gl_Position=projectionMatrix*mv;
      }`,`
      varying vec2 v;
      varying float dist;
      uniform float clock,night;
      void main(){
        float x=v.x+.013*sin(clock*.35);
        float f=pow(max(0.,sin(v.y*3.14159)),.75)*smoothstep(1.,7.,dist);
        float rays=.52+.14*sin(x*49.)+.12*sin(x*91.)+.15*sin(x*26.);
        float mask=1.-smoothstep(.07,.49,abs(x-.5));
        gl_FragColor=vec4(1.,.92,.55,.21*f*rays*mask*(1.-night));`,
      {side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const shaft=surface(1,1,(u,v)=>[(u-.5)*(7-4*v)-8*v,24*v,4*v]);
    for(const [x,y,z] of [[-10,0,13],[-23,0,-11],[7,0,3],[18,0,16],[-17,25,-24],[3,2,-13]]){
      const beam=new T.Mesh(shaft,shaftMat);
      beam.position.set(x,y,z);beam.renderOrder=2;scene.add(beam);
    }
    game.populateAlpha(T,{moving,group,oval,bead,piece,leaf,flower,glow,ring,drop,glass,bright,
      petal,veins,cream,gold,lime,mint,ground,shadow,animations,characters});
    finishStems();
    animations.push(cullResidents,()=>moving.updateMatrixWorld());
    bake();

    const phases=[
      [0xffdbb8,0x8cbdde,0xffc079,0xffe9df,1.58,1.3,.15],
      [0xc4f1e5,0x429be1,0xffefbd,0xfff9ef,2.15,1.85,0],
      [0xffb284,0x8465c1,0xff9f55,0xffc7c1,1.52,1.34,.35],
      [0x17455b,0x080f36,0x9acfff,0x83c4ff,.65,.72,1]
    ];
    const duskColor=new T.Color();
    function update(t,dt,phase){
      clock.value=t; pulse.value=Math.pow(.5+.5*cos(t*tau/7),5);
      const a=phases[Math.floor(phase)%4],b=phases[(Math.floor(phase)+1)%4],mix=smoothstep(phase%1,0,1);
      [scene.fog.color,skyTop.value,sun.color,skyLight.color].forEach((c,i)=>c.setHex(a[i]).lerp(duskColor.setHex(b[i]),mix));
      night.value=lerp(a[6],b[6],mix);
      sky.position.copy(camera.position);
      fill.position.copy(camera.position);
      fill.position.y+=1.6;
      fill.intensity=9+night.value*3;
      sun.intensity=lerp(a[4],b[4],mix);skyLight.intensity=lerp(a[5],b[5],mix);
      rim.intensity=.78-.49*night.value+pulse.value*.2;
      skyLight.groundColor.setHex(0x82bc92).lerp(duskColor.setHex(0x347174),night.value);
      for(const animate of animations) animate(t,dt);
    }
    function groundAt(x,z,feet=0){
      let floor=max(ground(x,z),0);
      for(const deck of decks){
        if(hypot(x-deck.x,z-deck.z)>deck.r) continue;
        if(feet>=deck.y-.9) floor=max(floor,deck.y+.05);
      }
      return floor;
    }
    function blocked(x,z,y){
      if(hypot(x,z)>41.5) return true;
      for(const o of obstacles){
        if(y<o.base||y>o.top) continue;
        if(hypot(x-o.x,z-o.z)<o.r+.21) return true;
      }
      return false;
    }
    function resolveAvatar(pos,prev){
      if(blocked(pos.x,pos.z,pos.y)){
        if(!blocked(pos.x,prev.z,pos.y)) pos.z=prev.z;
        else if(!blocked(prev.x,pos.z,pos.y)) pos.x=prev.x;
        else pos.copy(prev);
      }
      return pos;
    }
    return {scene,camera,sites,characters,gates,groundAt,resolveAvatar,update};
  };
})(window.GHIBLI_RPG);
