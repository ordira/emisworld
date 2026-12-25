(function (game) {
  'use strict';

  game.createStarGate = function (THREE, scene, { center, radius, zh, en, lang }) {
    const group = new THREE.Group();
    group.position.set(...center);
    group.scale.setScalar(radius);
    group.visible = false;
    scene.add(group);

    const uniforms = { time: { value: 0 }, light: { value: 1 } };
    const hitTarget = new THREE.Mesh(new THREE.CircleGeometry(1, 80), new THREE.ShaderMaterial({
      uniforms, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 p;
        void main(){
          p=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `varying vec2 p; uniform float time,light;
        void main(){
          float r=length(p);
          float angle=atan(p.y,p.x+.00001);
          float spiral=angle*4.+r*15.-time*1.9;
          float ribbons=pow(.5+.5*cos(spiral),4.);
          float waves=pow(.5+.5*cos(r*39.+time*3.5+sin(spiral)),5.);
          vec3 blue=mix(vec3(.02,.06,.28),vec3(.06,.75,1.),ribbons+.33*waves);
          vec3 gold=vec3(1.,.78,.29);
          vec3 glow=mix(blue,gold,pow(r,10.)+.48*ribbons*waves);
          glow+=vec3(.88,.98,1.)*exp(-r*6.);
          gl_FragColor=vec4(glow*light,.86);
        }`
    }));
    group.add(hitTarget);
    const gold = new THREE.MeshBasicMaterial({ color: 0xffd676 });
    const ice = new THREE.MeshBasicMaterial({ color: 0x7cfaff });
    const orbit = new THREE.Group();
    orbit.add(new THREE.Mesh(new THREE.TorusGeometry(1, .026, 8, 96), gold));
    orbit.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, .009, 6, 96), ice));
    const star = new THREE.OctahedronGeometry(.052);
    for (let i=0; i<16; i++) {
      const a=i*Math.PI/8;
      const marker=new THREE.Mesh(star, i%4 ? ice : gold);
      marker.position.set(1.12*Math.cos(a),1.12*Math.sin(a),0);
      marker.rotation.z=a;
      marker.scale.x=i%4 ? 1.2 : 2.7;
      orbit.add(marker);
    }
    group.add(orbit);

    const canvas=document.createElement('canvas');
    canvas.width=640;
    canvas.height=84;
    const ctx=canvas.getContext('2d');
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    const label=new THREE.Sprite(new THREE.SpriteMaterial({ map:texture, depthWrite:false }));
    label.position.y=1.41;
    label.scale.set(2.06,.27,1);
    group.add(label);
    function setLang(language) {
      ctx.clearRect(0,0,640,84);
      ctx.fillStyle='rgba(6,22,55,.91)';
      ctx.strokeStyle='#ffdd91';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.roundRect(4,4,632,76,32);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle='#fff3c8';
      ctx.font='bold 33px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(language==='en'?en:zh,320,42,580);
      texture.needsUpdate=true;
    }
    setLang(lang);
    return {
      group,hitTarget,setLang,
      entryBounds: { centerY:0, radius:.96, depth:.16, circularOnly:true },
      setHovered(active) { uniforms.light.value=active ? 1.42 : 1; },
      update(elapsed) {
        uniforms.time.value=elapsed;
        orbit.rotation.z=elapsed*.18;
      }
    };
  };
})(window.GHIBLI_RPG);
