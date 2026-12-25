(function (game) {
  'use strict';

  game.createAtlantisScene = function (THREE, renderer) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(54, 1, 0.09, 205);
    const compact = matchMedia('(pointer:coarse)').matches;
    const { PI, sin, cos, pow, abs, floor, max, min } = Math;
    const circle = PI * 2;
    const vector = (...coords) => new THREE.Vector3(...coords);
    let seed = 2076;
    function random(low = 0, high = 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return low + (high - low) * (seed / 4294967296);
    }
    const pick = array => array[floor(random(0, array.length))];
    const tint = hex => new THREE.Color(hex).convertLinearToSRGB();
    const time = { value: 0 };
    const current = { value: 0 };
    const dusk = { value: 0 };
    let moodKey = 'day', targetDusk = 0, lastSeconds = 0;
    const visitors = [];
    const barriers = [];

    function seaTexture() {
      const size = 512;
      const pixels = new Uint8Array(size * size * 4);
      const lattice = Float32Array.from({ length: size * size }, () => random());
      function noise(horizontal, vertical, period) {
        const column = floor(horizontal), row = floor(vertical);
        const blend = value => value * value * (3 - 2 * value);
        const weightX = blend(horizontal - column), weightY = blend(vertical - row);
        const index = (column, row) => lattice[(column & (period - 1)) + size * (row & (period - 1))];
        const first = index(column, row) * (1 - weightX) + index(column + 1, row) * weightX;
        const second = index(column, row + 1) * (1 - weightX) + index(column + 1, row + 1) * weightX;
        return first * (1 - weightY) + second * weightY;
      }
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          const offset = (row * size + col) * 4;
          const horizontal = col / size, vertical = row / size;
          let cloud = 0, amplitude = 0.49;
          for (let scale = 4; scale <= size; scale *= 2) {
            cloud += noise(horizontal * scale, vertical * scale, scale) * amplitude;
            amplitude *= 0.53;
          }
          const warp = noise(horizontal * 8, vertical * 8, 8);
          const coordX = horizontal * 12 + warp * 1.1;
          const coordY = vertical * 12 + noise(horizontal * 16, vertical * 16, 16) * 0.52;
          let first = 5, second = 5;
          for (let deltaY = -1; deltaY <= 1; deltaY++) {
            for (let deltaX = -1; deltaX <= 1; deltaX++) {
              const baseX = floor(coordX) + deltaX, baseY = floor(coordY) + deltaY;
              const key = ((baseX + 12) % 12 + ((baseY + 12) % 12) * 12) * 2;
              const dist = (coordX - baseX - lattice[key]) ** 2 + (coordY - baseY - lattice[key + 1]) ** 2;
              if (dist < first) { second = first; first = dist; }
              else if (dist < second) second = dist;
            }
          }
          pixels[offset] = min(255, cloud * 250);
          pixels[offset + 1] = 255 * pow(1 - min(1, (Math.sqrt(second) - Math.sqrt(first)) * 3.1), 3);
          pixels[offset + 2] = warp * 255;
          pixels[offset + 3] = random(255, 0);
        }
      }
      const texture = new THREE.DataTexture(pixels, size, size);
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.magFilter = THREE.LinearFilter;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      texture.needsUpdate = true;
      return texture;
    }

    const shadowSize = compact ? 1024 : 2048;
    const lightCamera = new THREE.OrthographicCamera(-39, 39, 39, -39, 1, 140);
    lightCamera.position.set(24, 68, -24);
    lightCamera.lookAt(0, 0, -9);
    lightCamera.updateMatrixWorld();
    const shadowMap = new THREE.WebGLRenderTarget(shadowSize, shadowSize, {
      depthTexture: new THREE.DepthTexture(shadowSize, shadowSize)
    });
    const shared = {
      sea: { value: seaTexture() }, time, current, dusk,
      sunDepth: { value: shadowMap.depthTexture },
      sunMatrix: { value: new THREE.Matrix4().multiplyMatrices(lightCamera.projectionMatrix, lightCamera.matrixWorldInverse) }
    };
    const water = `
      uniform sampler2D sea;
      uniform float time, current, dusk;
      float rays(vec3 dir) {
        vec2 coord = vec2((dir.x - .42 * dir.y) / (1.15 + dir.y), dir.z * .12);
        float wide = texture2D(sea, coord * vec2(4., .35) + time * .009).r;
        float fine = texture2D(sea, coord * vec2(16., .6) - time * .014).r;
        return pow(max(0., wide * .96 + fine * .64 - .37), 2.6);
      }
      vec3 ocean(vec3 dir) {
        float height = smoothstep(-.36, .81, dir.y);
        vec3 sunDir = normalize(mix(vec3(.19, .61, -1.), vec3(-.28, .44, -.96), dusk));
        float sun = pow(max(0., dot(dir, sunDir)), mix(9., 7., dusk));
        vec3 deepCol = mix(vec3(.009,.026,.099), vec3(.021,.015,.084), dusk);
        vec3 topCol = mix(vec3(.012,.33,.59), vec3(.14,.16,.46), dusk);
        vec3 sunTint = mix(vec3(.015,.44,.39), vec3(.58,.27,.24), dusk);
        vec3 rayTint = mix(vec3(.30,.51,.59), vec3(.54,.35,.43), dusk);
        vec3 color = mix(deepCol, topCol, height);
        color += sunTint * sun;
        color += rayTint * rays(dir) * (.24 + height * .76);
        return color;
      }
      vec3 immerse(vec3 color, vec3 world) {
        vec3 path = world - cameraPosition;
        float distanceToEye = length(path);
        vec3 dir = normalize(path);
        float haze = 1. - exp(-.008 * distanceToEye - .00043 * distanceToEye * distanceToEye);
        vec3 deep = ocean(dir) * mix(vec3(.61,.77,.91), vec3(.69,.58,.86), dusk)
          + mix(vec3(.012,.058,.096), vec3(.026,.024,.088), dusk);
        vec3 scatter = mix(vec3(.14,.25,.31), vec3(.29,.19,.24), dusk);
        return mix(color, deep, haze) + scatter * rays(dir) * min(1., distanceToEye / 36.);
      }
    `;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(172, 48, 28), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: shared,
      vertexShader: `varying vec3 ray;
        void main() {
          ray = position;
          gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.);
        }`,
      fragmentShader: `${water}
        varying vec3 ray;
        void main() {
          vec3 dir = normalize(ray);
          vec3 color = ocean(dir);
          vec2 uv = dir.xz / max(.035, dir.y + .065);
          float ceiling = smoothstep(.20, .89, dir.y);
          vec4 swirl = texture2D(sea, uv * .37 + time * .008);
          vec4 ripple = texture2D(sea, (uv + swirl.rb * .22) * vec2(.6,1.75) - time * .012);
          vec3 crownDir = normalize(mix(vec3(.19,.62,-1.), vec3(-.28,.45,-.96), dusk));
          float crown = pow(max(0.,dot(dir,crownDir)), mix(16., 11., dusk));
          vec3 rippleTint = mix(vec3(.42,.72,.87), vec3(.78,.48,.58), dusk);
          vec3 crownTint = mix(vec3(.47,.29,.19), vec3(.88,.45,.22), dusk);
          color += ceiling * (ripple.r * .55 + ripple.g * .31 + swirl.g * .36 - .27) * rippleTint;
          color += crownTint * crown * (.34 + .9 * ceiling * ripple.r);
          gl_FragColor = vec4(color,1.);
        }`
    }));
    sky.frustumCulled = false;
    sky.renderOrder = -5;

    const surfaces = new Map();
    function material(kind) {
      if (surfaces.has(kind)) return surfaces.get(kind);
      const surface = new THREE.ShaderMaterial({
        uniforms: shared, defines: { [kind]: 1 }, side: THREE.DoubleSide,
        vertexShader: `
          uniform float time;
          varying vec3 point, normalW, pigment, local;
          void main() {
            local = position;
            mat4 frame = modelMatrix * instanceMatrix;
            vec3 samplePoint = position;
            #ifdef KELP
              samplePoint.x += sin(time * .9 + frame[3].x + position.y * 3.) * position.y * position.y * .23;
            #endif
            #ifdef FISH
              samplePoint.z += sin(time * 5.2 + frame[3].y * 14. + position.x * 4.) * max(.0, .6 - position.x) * .12;
            #endif
            point = (frame * vec4(samplePoint, 1.)).xyz;
            mat3 axes = mat3(frame);
            normalW = normalize(axes * (normal / vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]))));
            pigment = instanceColor;
            gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
          }`,
        fragmentShader: `${water}
          uniform mat4 sunMatrix;
          uniform sampler2D sunDepth;
          varying vec3 point, normalW, pigment, local;
          float illumination() {
            vec3 shadow = (sunMatrix * vec4(point,1.)).xyz * .5 + .5;
            if(max(abs(shadow.x - .5), abs(shadow.y - .5)) > .499) return 1.;
            vec2 offset = vec2(.61 / ${shadowSize}.0, 0.);
            float limit = shadow.z - .0012;
            return .25 * (step(limit,texture2D(sunDepth,shadow.xy-offset.xy).x)
              + step(limit,texture2D(sunDepth,shadow.xy+offset.xy).x)
              + step(limit,texture2D(sunDepth,shadow.xy-offset.yx).x)
              + step(limit,texture2D(sunDepth,shadow.xy+offset.yx).x));
          }
          void main() {
            vec3 face = normalize(normalW) * (gl_FrontFacing ? 1. : -1.);
            vec3 view = normalize(cameraPosition - point);
            vec3 light = normalize(vec3(.4,.97,-.24));
            vec2 uv = point.xz + vec2(.45, .83) * point.y;
            vec4 mottling = texture2D(sea, uv * .17);
            vec4 grain = texture2D(sea, uv * .81 + mottling.rb * .14);
            float patina = mottling.r * .58 + grain.r * .42;
            float lit = illumination();
            float direct = max(0., dot(light,face)) * lit;
            float rim = pow(1. - clamp(dot(face,view),0.,1.), 3.);
            float gloss = pow(max(0., dot(normalize(light + view), face)), 18.);
            vec2 waveUV = (point.xz - point.y * vec2(.34,-.21)) * .059;
            vec4 tide = texture2D(sea, waveUV + vec2(time*.005,-time*.008));
            float net = min(tide.g,texture2D(sea, waveUV * 1.32 - time * .006 + tide.rb * .08).g);
            float caustic = (.22 * tide.g + net * .58) * lit;
            vec3 color = pigment;
            #if defined(MARBLE) || defined(ROCK) || defined(SAND)
              float age = smoothstep(.32, .74, patina + .028 * grain.a);
              color *= .58 + .60 * age + .16 * grain.a;
              #ifdef MARBLE
                float vein = 1. - smoothstep(.005, .044, abs(fract(patina * 4. + uv.y * .32) - .5));
                color *= 1. - .23 * vein;
                color = mix(color, vec3(.074,.39,.37), smoothstep(.60,.79,patina) * .94);
              #endif
              #ifdef ROCK
                color *= .64 + grain.r * .5 + grain.a * .18;
                color += vec3(.04,.14,.09) * smoothstep(.42,.8,patina) * max(.0,face.y);
              #endif
              #ifdef SAND
                color *= .88 + .12 * sin(uv.y * 12. + sin(uv.x * 2.) + 8. * mottling.r);
              #endif
            #endif
            vec3 fill = mix(vec3(.25,.44,.56), vec3(.22,.28,.49), dusk) + .082 * face.y
              + mix(vec3(.064,.13,.12), vec3(.12,.08,.16), dusk) * max(0.,dot(face,vec3(-.7,.05,.6)));
            vec3 directTint = mix(vec3(.46,.59,.64), vec3(.66,.45,.47), dusk);
            vec3 causticTint = mix(vec3(.30,.78,.84), vec3(.78,.56,.46), dusk);
            vec3 rimTint = mix(vec3(.04,.24,.31), vec3(.16,.21,.36), dusk);
            color *= fill + direct * directTint + causticTint * caustic;
            color += rimTint * rim * (.34 + direct) + gloss * .13 * lit;
            #ifdef GOLD
              color = pigment * (.37 + .28 * face.y + direct * .48 + .24 * grain.r + .18 * sin(12. * face.y));
              color += vec3(1.,.92,.56) * (.42 * gloss + caustic + .31 * rim);
              color = mix(color, vec3(.04,.31,.32), smoothstep(.59,.78,patina));
            #endif
            #ifdef LUMEN
              color = pigment * (.99 + current * .32 + dusk * .28 + .1 * sin(time * 2. + point.y)) + (.36 + dusk * .14) * rim;
            #endif
            #ifdef CORAL
              color = pigment * (.54 + direct * .50 + .20 * grain.r + .09 * face.y + dusk * .18) + pigment * rim * (.4 + dusk * .22);
              color += mix(vec3(.16,.24,.29), vec3(.28,.20,.26), dusk) * caustic;
            #endif
            #ifdef KELP
              color *= .24 + local.y * .57;
              color += pigment * .15 * local.y;
            #endif
            #ifdef FISH
              color = pigment * (.5 + .22 * face.y + .36 * direct + .17 * sin(local.x * 16.)) + rim * .16;
              if (length((local.xy - vec2(.29,.044)) * vec2(1.,1.2)) < .033) color = vec3(.01,.06,.10);
            #endif
            gl_FragColor = vec4(immerse(color,point), 1.);
          }`
      });
      surfaces.set(kind, surface);
      return surface;
    }

    const batches = new Map();
    const pose = new THREE.Object3D();
    const cube = new THREE.BoxGeometry();
    const disk = new THREE.CylinderGeometry(1, 1, 1, 32);
    const cone = new THREE.CylinderGeometry(.035, 1, 1, 16);
    const sphere = new THREE.SphereGeometry(1, 16, 10);
    const gem = new THREE.OctahedronGeometry();
    const twig = new THREE.CylinderGeometry(.61, 1, 1, 5, 1, true);
    const pearl = new THREE.OctahedronGeometry(1);
    const up = vector(0, 1, 0);
    function place(shape, kind, hue, position, scale, rotation = [0, 0, 0]) {
      pose.position.fromArray(position);
      pose.scale.fromArray(scale);
      if (rotation.isQuaternion) pose.quaternion.copy(rotation);
      else pose.rotation.set(...rotation);
      pose.updateMatrix();
      const section = kind === 'CORAL' || kind === 'KELP' || kind === 'ROCK' || shape === pearl
        ? `${floor(position[0] / 14)},${floor(position[2] / 15)}` : '';
      const key = shape.id + kind + section;
      if (!batches.has(key)) batches.set(key, { shape, kind, items: [] });
      batches.get(key).items.push({ matrix: pose.matrix.clone(), color: tint(hue) });
    }
    function flush() {
      for (const { shape, kind, items } of batches.values()) {
        const mesh = new THREE.InstancedMesh(shape, material(kind), items.length);
        items.forEach(({ matrix, color }, index) => {
          mesh.setMatrixAt(index, matrix);
          mesh.setColorAt(index, color);
        });
        scene.add(mesh);
      }
      batches.clear();
    }
    function rod(start, end, radius, kind, hue, shape = twig) {
      const line = vector().subVectors(end, start);
      const length = line.length();
      const rotation = new THREE.Quaternion().setFromUnitVectors(up, line.normalize());
      place(shape, kind, hue, start.clone().lerp(end, .5).toArray(), [radius, length, radius], rotation);
    }
    function grid(columns, rows, sample) {
      const coords = [], indices = [];
      for (let row = 0; row <= rows; row++) {
        for (let column = 0; column <= columns; column++) {
          coords.push(...sample(column / columns, row / rows));
          if (column < columns && row < rows) {
            const slot = row * (columns + 1) + column;
            indices.push(slot, slot + 1, slot + columns + 1, slot + 1, slot + columns + 2, slot + columns + 1);
          }
        }
      }
      const shape = new THREE.BufferGeometry();
      shape.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
      shape.setIndex(indices);
      shape.computeVertexNormals();
      return shape;
    }

    const marble = 0xc6dbd5, ivory = 0xf1e4c7, jade = 0x198a91;
    const bronze = 0xc58346, gold = 0xffcf79, aqua = 0x63fff4;
    const one = [1, 1, 1];
    const stone = () => pick([marble, 0xc7caba, 0x99c5bf, ivory, 0xadc5c1]);
    const block = (hue, position, scale, rotation) => place(cube, 'MARBLE', hue, position, scale, rotation);
    const band = (kind, hue, position, radius, height) => place(disk, kind, hue, position, [radius, height, radius]);
    const shard = (position, size, hue = aqua) => {
      place(gem, 'GOLD', gold, position, [size * .58, size * 1.22, size * .37]);
      place(gem, 'LUMEN', hue, position, [size * .45, size * .95, size * .55]);
    };
    const shaft = grid(96, 5, (around, rise) => {
      const angle = around * circle;
      const radius = (.99 - rise * .13 + .045 * sin(rise * PI)) * (1 - .085 * pow(abs(sin(8 * angle)), .6));
      return [radius * sin(angle), rise, radius * cos(angle)];
    });
    const plain = new THREE.CylinderGeometry(.87, 1, 1, 9,1,true);
    const floret = new THREE.SphereGeometry(1, 8, 6);
    function pillar(horizontal, base, depth, height, radius, broken = false, detailed = true) {
      const collar = (level, width, thickness, color, type = 'MARBLE') => {
        band(type, color, [horizontal, level, depth], radius * width, radius * thickness);
      };
      const top = base + height;
      if (detailed) {
        barriers.push([horizontal, depth, radius * 1.55, top + .4]);
        block(stone(), [horizontal, base + .22 * radius, depth], [radius * 3, radius * .52, radius * 3]);
        collar(base + .55 * radius, 1.46, .23, jade);
        collar(base + .71 * radius, 1.36, .15, gold, 'GOLD');
        collar(base + .92 * radius, 1.22, .29, ivory);
        collar(base + 1.1 * radius, 1.07, .12, bronze, 'GOLD');
        place(shaft, 'MARBLE', stone(), [horizontal, base + radius, depth], [radius, height - radius, radius]);
        for (let part = 1; part < height / (2.4 * radius); part++) {
          const fraction = 2.4 * part * radius / height;
          collar(base + fraction * height, 1.015 - fraction * .13, .038, 0x52817d);
        }
      } else {
        place(plain, 'MARBLE', marble, [horizontal, base + height * .5, depth], [radius, height, radius]);
      }
      if (broken) {
        for (let corner = 0; corner < 8; corner++) {
          const angle = corner * PI / 4;
          place(pearl, 'MARBLE', stone(), [horizontal + cos(angle) * radius * .47, top, depth + sin(angle) * radius * .47],
            [radius * .45, random(.15, .68) * radius, radius * .44], [random(), angle, 0]);
        }
        return;
      }
      if (!detailed) return;
      collar(top - radius * .18, 1.16, .42, marble);
      collar(top, 1.32, .2, gold, 'GOLD');
      collar(top - radius * 1.25, .94, .10, gold, 'GOLD');
      collar(top - radius * .75, 1.02, .76, jade);
      collar(top - radius * 1.05, 1.08, .08, bronze, 'GOLD');
      for (let leaf = 0; leaf < 16; leaf++) {
        const angle = leaf * PI / 8;
        const position = [horizontal + radius * 1.04 * sin(angle), top - radius * .63, depth + radius * 1.04 * cos(angle)];
        place(floret, 'GOLD', leaf % 2 ? gold : bronze, position, [radius * .18, radius * .5, radius * .16],
          new THREE.Quaternion().setFromEuler(new THREE.Euler(.45, angle, 0, 'YXZ')));
      }
      block(ivory, [horizontal, top + radius * .22, depth], [radius * 2.94, radius * .32, radius * 2.94]);
      block(jade, [horizontal, top + radius * .43, depth], [radius * 2.7, radius * .13, radius * 2.7]);
    }

    function arcStone(inner, outer, thickness, extent, bevel) {
      const sector = new THREE.Shape();
      sector.absarc(0, 0, outer, -extent, extent, false);
      sector.absarc(0, 0, inner, extent, -extent, true);
      sector.closePath();
      const arch = new THREE.ExtrudeGeometry(sector, {
        depth: thickness, bevelEnabled: true, bevelSegments: 2, bevelSize: bevel,
        bevelThickness: bevel, curveSegments: 3
      });
      arch.translate(0, 0, -thickness / 2);
      return arch;
    }
    const gateZ = -5, spring = 8.1;
    function gate() {
      for (let row = 0; row < 10; row++) {
        const level = .07 + row * .19;
        const depth = 4.4 - row * .77;
        for (let tile = -3; tile <= 3; tile++) {
          block(stone(), [tile * 1.96, level - .18, depth], [1.945, .38, .81], [0, random(-.01,.01), random(-.013,.013)]);
        }
        for (const side of [-1, 1]) {
          block(marble, [side * 6.93, level, depth], [.71, .67, .79]);
          place(cube, 'GOLD', bronze, [side * 4.9, level + .023, depth], [.1, .035, .78]);
        }
      }
      block(marble, [0, .89, -7.02], [14.6, 1.85, 8.4]);
      for (const side of [-1, 1]) {
        const offset = side * 5.22;
        pillar(offset, 1.82, gateZ, 5.84, .93);
        pillar(side * 6.51, 1.78, gateZ - .55, 5.42, .53);
        for (const sign of [-1,1]) {
          const faceZ = gateZ + 1.035 * sign;
          place(gem, 'GOLD', gold, [offset, 5.23, faceZ], [.32, 1.94, .19]);
          shard([offset, 5.48, faceZ + .15 * sign], .34);
        }
        for (const depth of [3.6, -.15]) {
          const level = depth > 0 ? .23 : 1.19;
          const horizontal = 6.94 * side;
          pillar(horizontal, level, depth, 1.63, .39);
          band('GOLD', gold, [horizontal, level + 1.89, depth], .6, .14);
          shard([horizontal, level + 2.51, depth], .56);
        }
      }
      const count = 33;
      const wedge = arcStone(4.29, 6.05, 1.87, PI / count * .43, .042);
      const frieze = arcStone(4.78, 5.52, .088, PI / count * .445, .02);
      for (let index = 0; index < count; index++) {
        const angle = PI * (index + .5) / count;
        const position = (radius, offset) => [cos(angle) * radius, spring + sin(angle) * radius, gateZ + offset];
        const turn = [0, 0, angle];
        place(wedge, 'MARBLE', stone(), [0, spring, gateZ], one, turn);
        for (const sign of [-1, 1]) {
          place(frieze, 'MARBLE', 0x156a79, [0, spring, gateZ + sign * .99], one, turn);
          place(gem, 'GOLD', gold, position(5.15, 1.08 * sign), [.35, .19, .085], turn);
          place(gem, 'LUMEN', index % 4 ? aqua : 0xffe6a2, position(5.15, 1.16 * sign), [.17, .08, .05], turn);
          for (const radius of [4.52, 5.78]) {
            place(cube, 'GOLD', bronze, position(radius, .994 * sign), [.19, .052, .09], turn);
          }
        }
        if (index % 2 === 0) {
          const height = .23 + pow(sin(angle), 8) * .85;
          place(gem, 'GOLD', gold, position(6.05, 0), [height, .28, .66], turn);
        }
      }
      for (const [radius, thickness, kind, hue] of [
        [4.22,.12,'GOLD',gold], [4.37,.047,'LUMEN',aqua], [4.74,.086,'GOLD',gold],
        [5.55,.09,'GOLD',gold], [5.67,.035,'LUMEN',aqua], [6.08,.145,'GOLD',bronze]
      ]) {
        const arc = new THREE.TorusGeometry(radius, thickness, 8, 92, PI);
        for (const sign of [-1, 1]) place(arc, kind, hue, [0, spring, gateZ + sign * .99], one);
      }
      for (const sign of [-1, 1]) {
        const front = gateZ + 1.23 * sign;
        place(gem, 'GOLD', bronze, [0, 13.47, front], [1.04, 2.06, .51]);
        place(gem, 'MARBLE', jade, [0, 13.47, front + .26 * sign], [.88, 1.69, .38]);
        shard([0, 13.48, front + .47 * sign], 1.01);
        for (const side of [-1, 1]) {
          for (let finger = 0; finger < 5; finger++) {
            place(gem, 'GOLD', gold, [side * (1.04 + .37 * finger), 13.81 - .18 * finger, front],
              [.19, 1.95 - finger * .19, .28], [0,0,-side * (.47 + finger * .16)]);
          }
        }
      }
      for (let step = 0; step < 4; step++) {
        band(step === 2 ? 'GOLD' : 'MARBLE', [marble, jade, gold, ivory][step], [0, 1.95 + .22 * step, -5], 2.7 - .32 * step, .24);
      }
      for (let index = 0; index < 10; index++) {
        const angle = index * PI / 5;
        place(gem, 'GOLD', gold, [sin(angle) * 1.04, 3.03, -5 + cos(angle) * 1.04], [.17, .86, .19],
          new THREE.Quaternion().setFromEuler(new THREE.Euler(.65,angle,0,'YXZ')));
      }
      for (let row = 0; row < 20; row++) {
        for (let side = -2; side <= 2; side++) {
          const width = 1.98;
          const depth = 5.7 + row * 1.74;
          if (abs(side) === 2 && random() < .34) continue;
          const height = -.17 + random(-.05, .036) - .04 * abs(side);
          block(stone(), [width * side, height, depth], [width - .04, .245, 1.71], [random(-.03,.03), random(-.035,.035),random(-.028,.028)]);
          if (abs(side) === 1) {
            place(cube, 'GOLD', bronze, [side * 2.62, height + .134, depth], [.09, .027, 1.67]);
          }
        }
      }
      for (const radius of [2.1, 2.33, 2.96]) {
        const inlay = new THREE.TorusGeometry(radius, .048, 6, 64);
        place(inlay, 'GOLD', gold, [0, .019, 9.23], one, [-PI/2, 0, 0]);
      }
      for (let tooth = 0; tooth < 24; tooth++) {
        const angle = tooth * PI / 12;
        place(gem, 'GOLD', gold, [sin(angle) * 2.63, .026, 9.23 + cos(angle) * 2.63], [.13, .05, tooth % 3 ? .27 : .58], [0,angle,0]);
      }
    }

    const dome = new THREE.SphereGeometry(1, 32, 16, 0, circle, 0, PI / 2);
    function rotunda(horizontal, base, depth, radius, height, detail = false) {
      const roof = base + height;
      const count = detail ? 16 : 10;
      band('ROCK', 0x37647c, [horizontal, base / 2 - 4, depth], radius * 1.12, base + 8);
      band('MARBLE', stone(), [horizontal, base, depth], radius * 1.18, radius * .25);
      band('MARBLE', 0x42757c, [horizontal, base + height * .44, depth], radius * .63, height * .97);
      for (let index = 0; index < count; index++) {
        const angle = index * circle / count;
        const coordX = horizontal + radius * sin(angle), coordZ = depth + radius * cos(angle);
        pillar(coordX, base, coordZ, height, radius * .091, false, detail);
        place(gem, 'LUMEN', 0x94ffe3, [horizontal + radius * .64 * sin(angle), base + height * .55, depth + radius * .64 * cos(angle)],
          [radius * .1, height * .34, radius * .09], [0,angle,0]);
        place(cone, 'GOLD', gold, [coordX, roof + radius * .38, coordZ], [radius * .074,radius * .86,radius * .074]);
      }
      band('MARBLE', ivory, [horizontal, roof + .09 * radius, depth], radius * 1.19, radius * .22);
      band('GOLD', gold, [horizontal, roof + .23 * radius, depth], radius * 1.21, radius * .072);
      place(dome, 'MARBLE', jade, [horizontal, roof + .23 * radius, depth], [radius * 1.09,radius * .95,radius * 1.09]);
      if (detail) {
        for (let rib = 0; rib < 12; rib++) {
          const angle = rib * PI / 12;
          place(dome, 'GOLD', gold, [horizontal, roof + .23 * radius, depth], [radius * 1.108, radius * .971, .071], [0, angle, 0]);
        }
      }
      place(cone, 'GOLD', gold, [horizontal, roof + 1.43 * radius, depth], [radius * .16,radius * .78,radius * .16]);
      shard([horizontal, roof + 1.87 * radius, depth], radius * .13);
    }

    function city() {
      gate();
      rotunda(0, 1.1, -45, 6.5, 7.9, true);
      for (let step = 0; step < 8; step++) {
        band('MARBLE', stone(), [0, -.29 + step * .22, -45], 13.6 - step * .74, .25);
      }
      for (const side of [-1,1]) {
        rotunda(11 * side, 2.7, -48, 2.66, 10.3);
        rotunda(16 * side, .45, -35, 3.18, 7.34);
        rotunda(25 * side, 5.5, -30, 4.15, 12.2);
        for (let row = 0; row < 5; row++) {
          const depth = -12 - row * 4.68;
          const sideX = (5.6 + abs(2 - row) * .42) * side;
          block(marble, [sideX, -1.7, depth], [2.76, 4.4, 4.65]);
          pillar(sideX, .48, depth, random(3, 7.5), .62, random() < .32);
        }
        for (let row = 0; row < 8; row++) {
          const depth = 21 - row * 5.28;
          const sideX = side * (9.75 + sin(row * 1.1) * 1.38);
          const broken = (row + side + 1) % 3 === 0 || (side === 1 && row === 3);
          const height = broken ? random(2.6, 5.9) : random(9.4, 14.8);
          const base = row === 3 ? -.08 : .28;
          block(stone(), [sideX, base - .56, depth], [3.36, 1.16, 3.28]);
          pillar(sideX, base, depth, height, random(.85, 1.08), broken);
          if (!broken) {
            block(stone(), [sideX, base + height + .72, depth], [3.1, .57, random(3.2, 5.51)], [0,random(-.2,.2),0]);
            shard([sideX, base + height + 1.79, depth], .75);
          }
        }
      }
      for (let tower = 0; tower < 20; tower++) {
        const angle = circle * tower / 20;
        const radius = random(47, 73);
        const base = random(-.4, 9);
        rotunda(radius * sin(angle), base, radius * cos(angle) - 8, random(1.85, 4.6), random(7.5, 21));
      }
    }

    function rockShape(detail) {
      const shape = new THREE.DodecahedronGeometry(1, detail);
      const vertices = shape.attributes.position;
      for (let index = 0; index < vertices.count; index++) {
        const point = vector().fromBufferAttribute(vertices, index);
        point.multiplyScalar(1 + .14 * sin(point.x * 7 + point.y * 8) + .12 * cos(point.z * 9 + point.y * 4));
        vertices.setXYZ(index, point.x, point.y, point.z);
      }
      shape.computeVertexNormals();
      return shape;
    }
    const crag = rockShape(1), gravel = rockShape(0);
    const basalt = () => pick([0x244261, 0x244d5b, 0x23334c, 0x1e4256, 0x355661, 0x284055]);
    const rock = (position, scale, small = false) => place(small ? gravel : crag, 'ROCK', basalt(), position, scale,
      [random(-.31,.31), random(-.8,.8), random(-.26,.26)]);
    const blade = grid(2, 9, (across, height) => [
      (across - .5) * (.012 + pow(sin(PI * height), .64)) + .48 * sin(height * 10),
      height, .38 * height * height + sin(height * 7) * .10 - sin(PI * across) * .021
    ]);
    function grasses(horizontal, base, depth, size) {
      if (abs(horizontal) > 13 && abs(horizontal) < 21 && depth > 0 && depth < 14) size *= .31;
      const hue = pick([0x07887e, 0x16c79d, 0x158c96, 0x387eac, 0x52b984]);
      for (let leaf = 0; leaf < (compact ? 5 : 9); leaf++) {
        const angle = random(0, circle);
        place(blade, 'KELP', hue, [horizontal + .13 * sin(angle), base, depth + .13 * cos(angle)],
          [size * random(.042,.115), size * random(.31,.92), size * .68],
          new THREE.Quaternion().setFromEuler(new THREE.Euler(random(-.08,.38),angle,random(-.31,.31),'YXZ')));
      }
    }
    const corals = [[0xf34965,0xffb675], [0xfa784c,0xffdf93], [0xcf307c,0xff88d2], [0x8661dc,0xd9afff], [0xff5a86,0xffc5af]];
    function seafan(horizontal, base, depth, size, palette, angle = random(-.92,.92)) {
      const [stem, tip] = palette;
      const sideways = vector(cos(angle), 0, sin(angle));
      const front = vector(-sin(angle), 0, cos(angle));
      function branch(origin, lean, reach, width, count) {
        const next = origin.clone().addScaledVector(sideways, sin(lean) * reach);
        next.y += cos(lean) * reach;
        next.addScaledVector(front, random(-.27,.27) * reach);
        rod(origin, next, width, 'CORAL', count ? stem : tip);
        if (count === 0) {
          place(pearl, 'LUMEN', tip, next.toArray(), [width,width * 1.37,width]);
          return;
        }
        branch(next, lean * .72 + random(-.41,.41), reach * random(.68,.94), width * .76, count - 1);
        const fork = random() < .5 ? -1 : 1;
        branch(next, lean * .67 + fork * random(.42,1.18), reach * random(.59,.95), width * .66, count - 1);
        if (count >= 3) branch(next, lean * .9 - fork * random(.37,1.27), reach * .77, width * .69, count - 1);
      }
      for (const lean of [-1.07,-.38,.27,1.02]) {
        branch(vector(horizontal, base, depth), lean, size * random(.18,.31), size * .048, size > 1.65 && !compact ? 4 : 3);
      }
    }
    const bowl = grid(12, 5, (round, height) => {
      const angle = round * circle;
      const width = [0.49, .99, .8, 1, .71, .47][Math.round(height * 5)];
      return [width * sin(angle), [0,.43,.81,.99,1,.54][Math.round(height * 5)] + .034 * sin(angle * 4), width * cos(angle)];
    });
    const plate = grid(32, 4, (round, across) => {
      const angle = round * circle;
      const radius = across * (1 + .12 * sin(5 * angle) + .08 * cos(9 * angle));
      return [radius * sin(angle), .1 + across * across * (.18 + .16 * sin(angle * 7)), radius * cos(angle)];
    });
    function sponge(horizontal, base, depth, size) {
      const hue = pick([0x20ecd3, 0x529afa, 0xffac5c, 0x9773ff]);
      for (let tube = 0; tube < 6; tube++) {
        const radius = size * random(.063,.167), height = size * random(.36,1.15);
        const angle = random(0, circle), spread = size * random(0,.38);
        const position = [horizontal + spread * sin(angle), base, depth + spread * cos(angle)];
        place(bowl, 'CORAL', hue, position, [radius,height,radius]);
        place(floret, 'LUMEN', hue, [position[0], base + .81 * height, position[2]], [radius * .62, .034, radius * .62]);
      }
    }
    function reef(horizontal, base, depth, size, style) {
      rock([horizontal, base - .45 * size, depth], [size * 1.1, .68 * size, size * .82]);
      grasses(horizontal - .38 * size, base, depth - .48 * size, size * random(1.17,2.51));
      if (style % 3 !== 1) seafan(horizontal, base, depth, size * 1.18, corals[style % 5]);
      if (style % 3 !== 2) sponge(horizontal + .49 * size, base - .12 * size, depth + .23 * size, size * .62);
      if (style % 2 === 0) {
        for (let layer = 0; layer < 6; layer++) {
          const width = size * (.48 - .058 * layer);
          place(plate, 'CORAL', layer % 2 ? 0xf17451 : 0xf9b253, [horizontal - size * .51, base + size * (.114 * layer - .12), depth + .22 * size],
            [width,width,width], [random(-.23,.2),random(0,3),random(-.29,.27)]);
        }
      }
    }
    function sandLevel(horizontal, depth) {
      const waves = .51 * sin(horizontal * .43 + depth * .21) + .64 * cos(depth * .32) + .14 * sin(horizontal * 1.8 - depth);
      const edge = THREE.MathUtils.smoothstep(abs(horizontal), 3.3, 14);
      const abyss = THREE.MathUtils.smoothstep(-depth, 11, 20) * THREE.MathUtils.smoothstep(depth, -40,-29);
      return -.51 + edge * (.71 + waves) + sin(depth * 1.8) * .08 - abyss * 9.6;
    }
    function seabed() {
      const ground = grid(126, 146, (across, along) => {
        const horizontal = (across - .5) * 138, depth = 53 - 132 * along;
        return [horizontal, sandLevel(horizontal, depth), depth];
      });
      place(ground, 'SAND', 0x749aa3, [0,0,0], one);
      for (let cliff = 0; cliff < 105; cliff++) {
        const angle = cliff * circle / 105;
        const radius = random(44,71);
        const horizontal = radius * sin(angle);
        const depth = radius * cos(angle) - 10;
        const height = random(5,37) * (.42 + .58 * abs(sin(angle * 2)));
        if (abs(horizontal) > 13 || depth > 0) rock([horizontal,-3.2,depth], [random(3,9),height,random(4,11)]);
      }
      for (const side of [-1, 1]) {
        for (let edge = 0; edge < 49; edge++) {
          const depth = random(-40,37), horizontal = random(26, 41) * side;
          const height = random(3,17);
          rock([horizontal, -2, depth], [random(2.5,6.7), height, random(2.4,5.8)]);
        }
        for (let clump = 0; clump < 74; clump++) {
          const depth = random(-13,34), horizontal = side * random(6.81,25);
          const base = sandLevel(horizontal, depth) - .22;
          const size = random(.35,2.21);
          rock([horizontal, base - .55, depth], [size * 1.48,size,size * 1.16]);
          grasses(horizontal,base + size * .64 - .49,depth,random(.71,2.72));
        }
        for (let clump = 0; clump < 19; clump++) {
          const horizontal = side * random(12,24);
          const depth = random(-13,24);
          if (abs(abs(horizontal) - 17) > 3 || depth < 1 || depth > 14) reef(horizontal, sandLevel(horizontal, depth) + .54, depth, random(.76,2.02), clump);
        }
        for (let clump = 0; clump < 13; clump++) {
          const depth = random(-11,5);
          const horizontal = side * random(5.84,9.14);
          reef(horizontal, (depth < -3 ? 1.84 : .45) + random(-.21,.72), depth, random(.66,1.58), clump);
        }
        for (let patch = 0; patch < 9; patch++) {
          const horizontal = side * random(4.46,11.34);
          const depth = random(7.01,14.45);
          reef(horizontal, max(.36,sandLevel(horizontal,depth) + .37), depth, random(.98,2.08), patch);
        }
        for (let clump = 0; clump < 8; clump++) {
          const horizontal = side * random(4.92,10.28);
          reef(horizontal, random(.25,1.36), random(-41,-33), random(.94,2.15), clump);
        }
        for (let patch = 0; patch < 16; patch++) {
          const horizontal = side * random(11,15), depth = random(-10,15);
          grasses(horizontal,sandLevel(horizontal,depth) - .25,depth,random(3,7));
        }
      }
      for (let pebble = 0; pebble < 690; pebble++) {
        const depth = random(-1,25);
        const horizontal = random(-13,13);
        const radius = random(.032,.29) * (abs(horizontal) < 3.8 ? .35 : 1);
        rock([horizontal, abs(horizontal) < 5 && depth > 4.4 ? -.03 : sandLevel(horizontal,depth), depth], [radius,radius * .77,radius * 1.13],true);
      }
      reef(-6.15, .51, 10.2, 2.63, 0);
      reef(7.47, .59, 9.42, 2.46, 2);
      reef(-18.53, 1.21, -.84, 4.1, 0);
      reef(-21.06, .89, 2.83, 2.48, 3);
      reef(-14.8, .55, 2.51, 2.17, 2);
      for (const side of [-1,1]) {
        pillar(side * 19, .2, -7.7, side === 1 ? 9.6 : 6.3, .85, true);
        const yaw = side * .69;
        place(shaft, 'MARBLE', stone(), [side * 11.6,.67,2.64], [.79,5.67,.79],
          new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2,yaw,0,'YXZ')));
      }
    }

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowCanvas.height = 128;
    const context = glowCanvas.getContext('2d');
    const halo = context.createRadialGradient(64,64,0,64,64,64);
    for (const [offset, alpha] of [[0,1],[.09,.73],[.24,.34],[.54,.093],[1,0]]) {
      halo.addColorStop(offset, `rgba(255,255,255,${alpha})`);
    }
    context.fillStyle = halo;
    context.fillRect(0,0,128,128);
    const glowTexture = new THREE.CanvasTexture(glowCanvas);
    function glow(parent, coords, width, hue, opacity) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture, color: hue, blending: THREE.AdditiveBlending, transparent: true, opacity, depthWrite: false
      }));
      sprite.position.fromArray(coords);
      sprite.scale.setScalar(width);
      parent.add(sprite);
      return sprite;
    }
    function heart() {
      const crystal = new THREE.Group();
      crystal.position.set(0,5.32,-5);
      const shape = new THREE.OctahedronGeometry(1);
      const core = new THREE.Mesh(shape,new THREE.MeshBasicMaterial({ color: 0x93fff9 }));
      core.scale.set(.43,1.13,.43);
      crystal.add(core);
      const lines = new THREE.LineSegments(new THREE.EdgesGeometry(shape),new THREE.LineBasicMaterial({ color: 0xffdf86 }));
      lines.scale.set(.71,1.51,.71);
      crystal.add(lines);
      const hoops = [-1, 1].map(side => {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.46, .038, 8, 64), new THREE.MeshBasicMaterial({color: 0xf1c069}));
        hoop.rotation.set(side * .26, side * .83, .34);
        crystal.add(hoop);
        return hoop;
      });
      const gleam = glow(crystal,[0,0,0],7,0x23fff6,.85);
      glow(crystal,[0,0,.61],3,0xd1ffff,.64);
      glow(scene,[0,13.46,-3],4.5,0x25fff9,.69);
      for (const side of [-1,1]) {
        glow(scene,[side * 6.94,2.78,3.68],3.45,0x4cfff8,.72);
        glow(scene,[side * 6.94,3.67,0],3.45,0x4cfff8,.72);
        glow(scene,[side * 5.22,5.49,-3.67],2.3,0x32efef,.63);
      }
      scene.add(crystal);
      visitors.push(seconds => {
        crystal.position.y = 5.32 + .19 * sin(seconds * 1.23);
        crystal.rotation.y = seconds * .36;
        gleam.material.opacity = .72 + .11 * sin(seconds * 2.1) + current.value * .27;
        hoops.forEach((hoop, index) => { hoop.rotation.x = seconds * .34 * (index ? -1 : 1); });
      });
    }

    const bell = grid(80, 25, (round, rise) => {
      const angle = round * circle;
      const slope = (1 - rise) * PI * .603;
      const rim = pow(1 - rise, 7);
      const radius = sin(slope) * (1 + .047 * cos(angle * 16) * rim);
      return [radius * sin(angle), cos(slope) * .76 + .064 * cos(angle * 16) * rim, radius * cos(angle)];
    });
    const tentacles = new THREE.BufferGeometry();
    const thread = [], brightness = [];
    for (let strand = 0; strand < 42; strand++) {
      const angle = strand * 2.39996;
      const radius = strand < 14 ? random(.08,.48) : random(.68,.92);
      const length = strand < 14 ? random(1.6,3.46) : random(.62,2.5);
      for (let step = 0; step <= 26; step++) {
        const fraction = step / 26;
        const width = radius + sin(angle + fraction * 14) * .075 * fraction;
        const point = [width * sin(angle) + .091 * sin(fraction * 7 + angle), -.17 - fraction * length, width * cos(angle)];
        for (let copy = 0; copy < (step === 0 || step === 26 ? 1 : 2); copy++) {
          thread.push(...point);
          brightness.push((1 - .87 * fraction) * (.43 + .29 * sin(angle + fraction * 12) + (strand < 14 ? .22 : 0)));
        }
      }
    }
    tentacles.setAttribute('position', new THREE.Float32BufferAttribute(thread, 3));
    tentacles.setAttribute('strength', new THREE.Float32BufferAttribute(brightness, 1));
    const frill = grid(44, 28, (round, rise) => {
      const angle = round * circle;
      const radius = (.33 + sin(angle * 7 + rise * 12) * .11 + cos(angle * 12 - rise * 18) * .064) * (.2 + rise * .8);
      return [sin(angle) * radius, (rise - 1) * (1.67 + .4 * sin(angle * 4)), cos(angle) * radius];
    });
    function jelly(horizontal, height, depth, size, hue, phase) {
      const animal = new THREE.Group();
      const uniforms = { ...shared, hue: { value: tint(hue) }, phase: { value: phase } };
      const translucent = { uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
      const flesh = new THREE.ShaderMaterial({
        ...translucent, side: THREE.DoubleSide, forceSinglePass: true,
        vertexShader: `
          varying vec3 local, world, facing;
          uniform float time, phase;
          void main() {
            local = position;
            vec3 point = position;
            point.x += .135 * sin(time * 1.7 + phase + point.y * 4.) * min(point.y,0.);
            facing = normalize(normalMatrix * normal);
            world = (modelMatrix * vec4(point,1.)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
          }`,
        fragmentShader: `
          uniform vec3 hue;
          uniform float dusk;
          uniform sampler2D sea;
          varying vec3 local, world, facing;
          void main() {
            float phi = atan(local.x,local.z);
            float ribs = pow(abs(cos(phi * 8.)),34.) * .34;
            float edge = pow(1. - abs(normalize(facing).z), 2.);
            float hem = 1. - smoothstep(.0,.065,abs(local.y + .246 - .064 * cos(phi * 16.)));
            float beads = smoothstep(.82,.98,texture2D(sea,local.xy * .71).b);
            float fade = exp(-distance(world, cameraPosition) * .027);
            float light = (.073 + .59 * ribs + .39 * edge + hem * .53 + .55 * beads) * (1. + dusk * .26) * fade;
            gl_FragColor = vec4(mix(hue,vec3(.79,.99,1.),hem * .79 + .36 * edge), light);
          }`
      });
      const strands = new THREE.ShaderMaterial({
        ...translucent,
        vertexShader: `
          attribute float strength;
          varying float intensity;
          uniform float phase, time;
          void main() {
            vec3 point = position;
            point.x += .19 * point.y * sin(time * 1.17 + phase + point.y * 2.2) - point.y * .17;
            point.z += .14 * point.y * cos(time + phase + point.y * 3.);
            vec4 eye = modelViewMatrix * vec4(point, 1.);
            intensity = strength * exp(eye.z * .036);
            gl_Position = projectionMatrix * eye;
          }`,
        fragmentShader: `uniform vec3 hue; varying float intensity;
          void main(){ gl_FragColor = vec4(hue + vec3(.13), intensity); }`
      });
      const cap = new THREE.Mesh(bell, flesh);
      animal.add(cap, new THREE.LineSegments(tentacles, strands));
      if (size > .57) animal.add(new THREE.Mesh(frill, flesh));
      glow(animal, [0,.08,0], 4.83, hue, .37);
      glow(animal, [0,.03,0], 1.46, hue, .45);
      animal.rotation.z = .23 * sin(phase * 1.6);
      animal.scale.setScalar(size);
      scene.add(animal);
      visitors.push(seconds => {
        const pulse = 1.59 * seconds + phase;
        animal.position.set(horizontal + sin(pulse * .33) * .63, height + sin(pulse * .39) * .5 + .095 * sin(pulse), depth + .36 * cos(pulse * .38));
        cap.scale.set(1 + .092 * sin(pulse), .93 - .16 * sin(pulse), 1 + .092 * sin(pulse));
        animal.rotation.y = sin(phase + seconds * .34) * .46;
      });
    }
    function bloom() {
      jelly(6.3, 6.68, 10.6, 1.08, 0xe764ff, 1.62);
      jelly(5.16, 5.74, 9.1, .55, 0x88ceff, 3.35);
      jelly(9.65, 8.68, 7.1, .64, 0xe196ff, 2.3);
      jelly(-6.83, 4.46, 7.41, .67, 0x5cffe8, 3.78);
      jelly(-8.1, 5.25, 5.86, .42, 0x77e7ff, .2);
      for (let index = 0; index < (compact ? 9 : 15); index++) {
        jelly(random(13.8,24), random(2.5,12), random(-9,2), random(.34,.93), pick([0xd083ff,0xff92ee,0x70faff]), index);
      }
      jelly(17.82, 5.66, 3.74, 1.65, 0x83eeff, 2.17);
    }

    function school(horizontal, height, depth, count, size, speed, colors) {
      const profile = grid(18, 14, (around, along) => {
        const angle = around * circle;
        const width = pow(max(0, sin(PI * (along - .19) / .81)), .86);
        const fin = max(0, .29 - along) * (.94 - along * 3.2);
        return [along * 1.21 - .72 + fin * .42 * cos(angle) ** 2, (.221 * width + fin + .038 * (1 - along)) * sin(angle), (.094 * width + fin * .11 + .012 * (1 - along)) * cos(angle)];
      });
      const fish = new THREE.InstancedMesh(profile, material('FISH'), count);
      const shoal = [];
      for (let index = 0; index < count; index++) {
        const offset = random(-1,1);
        shoal.push([offset * 5, random(-1,1) * (1.38 - abs(offset)), random(-1.4,1.4), random(.48,1.45) * size]);
        fish.setColorAt(index,tint(pick(colors)));
      }
      fish.frustumCulled = false;
      scene.add(fish);
      visitors.push(seconds => {
        const phase = seconds * speed;
        shoal.forEach(([offset,rise,layer,width], index) => {
          const angle = phase + offset * .085;
          pose.position.set(horizontal + 8.8 * sin(phase) + offset, height + rise + .44 * sin(2.2 * angle + layer) + .14 * sin(seconds * 2 + index), depth + layer + 3.4 * (cos(angle) - 1));
          pose.rotation.set(0, Math.atan2(3.4 * sin(angle), 8.8 * cos(angle)) + (speed < 0 ? PI : 0), .11 * sin(angle * 3.1 + index));
          pose.scale.setScalar(width);
          pose.updateMatrix();
          fish.setMatrixAt(index, pose.matrix);
        });
        fish.instanceMatrix.needsUpdate = true;
      });
    }
    function manta() {
      const body = grid(68, 36, (across, along) => {
        const span = across * 2 - 1;
        const wing = abs(span);
        const belly = Math.exp(-70 * span * span);
        const leading = -.93 + 1.36 * pow(wing,.68) - .31 * Math.exp(-420 * (wing - .102) ** 2);
        const trailing = 1.06 - .59 * wing + .62 * belly;
        return [span * 3.28, sin(PI * along) * (.42 * belly + .15) + .24 * wing, leading * (1 - along) + trailing * along];
      });
      const swimmer = new THREE.Group();
      const wing = new THREE.Mesh(body,new THREE.ShaderMaterial({
        uniforms: shared, side: THREE.DoubleSide,
        vertexShader: `uniform float time; varying vec3 local, world;
          void main(){
            local = position;
            vec3 point = position;
            point.y += .156 * point.x * point.x * sin(time * 1.28 - .59 * abs(point.x) + point.z * .7);
            world = (modelMatrix * vec4(point,1.)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
          }`,
        fragmentShader: `${water}
          varying vec3 local,world;
          void main(){
            float spots = smoothstep(.78, .93, texture2D(sea,local.xz * .83).b);
            vec3 skin = mix(vec3(.018,.115,.19),vec3(.44,.72,.73), 1. - smoothstep(.04,.35,abs(local.x) * .48 + local.z * .16));
            skin += vec3(.22,.6,.66) * spots;
            gl_FragColor = vec4(immerse(skin,world),1.);
          }`
      }));
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(.008,.048,3.63,6),new THREE.MeshBasicMaterial({color:0x176083}));
      tail.rotation.x = PI / 2 + .14;
      tail.position.set(0,-.16,3.08);
      swimmer.add(wing,tail);
      swimmer.scale.setScalar(1.13);
      scene.add(swimmer);
      visitors.push(seconds => {
        const angle = seconds * .088 - .76;
        swimmer.position.set(15.2 * sin(angle), 11.9 + 1.07 * cos(angle * 2), -6.6 + 6.1 * cos(angle));
        swimmer.rotation.set(.13, -PI / 2 - angle, -.19, 'YXZ');
      });
    }
    function plankton() {
      const coordinates = [], seeds = [];
      for (let mote = 0; mote < (compact ? 2500 : 5200); mote++) {
        coordinates.push(random(-32,32),random(-2,22),random(-49,35));
        seeds.push(random());
      }
      const shape = new THREE.BufferGeometry();
      shape.setAttribute('position',new THREE.Float32BufferAttribute(coordinates,3));
      shape.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,1));
      const particles = new THREE.Points(shape,new THREE.ShaderMaterial({
        uniforms: shared, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
        vertexShader: `uniform float time; attribute float seed; varying float intensity, bubble;
          void main() {
            vec3 point = position;
            bubble = step(.96,seed);
            point.y = mod(point.y + time * (.14 * seed + bubble * .55),24.) - 2.;
            point.x += .62 * sin(time * .37 + point.z + seed) + .08 * sin(time * 2.);
            vec4 eye = modelViewMatrix * vec4(point,1.);
            gl_Position = projectionMatrix * eye;
            intensity = (.31 + seed * .48 + .19 * sin(time * .94 + point.x * 4.)) * smoothstep(.45,3.,-eye.z) * exp(.054 * eye.z);
            gl_PointSize = clamp((12. + seed * 25. + bubble * 62.) / max(.1,-eye.z),1.,18.);
          }`,
        fragmentShader: `varying float intensity,bubble;
          void main(){
            vec2 point = gl_PointCoord - .5;
            float radius = length(point);
            float ring = (1. - smoothstep(.0,.08,abs(radius - .36))) * (.51 - point.y);
            float power = mix(1. - smoothstep(.0,.5,radius),ring,bubble);
            gl_FragColor = vec4(.63,.97,1.,power * intensity);
          }`
      }));
      scene.add(particles);
    }

    city();
    seabed();
    flush();
    const depthMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    scene.overrideMaterial = depthMaterial;
    renderer.setRenderTarget(shadowMap);
    renderer.render(scene, lightCamera);
    renderer.setRenderTarget(null);
    scene.overrideMaterial = null;
    depthMaterial.dispose();
    scene.add(sky);
    heart();
    bloom();
    school(-7,7.35,3,21,.61,.122,[0xffbf57,0xff9145,0xffdd74]);
    school(7.6,11,-8.5,44,.69,-.116,[0x287590,0x1d4a6a,0x7fb4ba]);
    school(3.6,3.08,6.6,12,.55,-.13,[0x53f8db,0x1baac1,0x2d86b4]);
    school(-18,4,-3,25,.58,.16,[0xffc575,0xf88267]);
    school(1.7,6.7,-34.1,24,.73,-.14,[0xffb760,0x6af2dd]);
    manta();
    plankton();

    // Scene lights illuminate 3D player avatars & equipped gear without affecting custom ShaderMaterials
    const hemiSkyDay = new THREE.Color(0x7be8ff), hemiSkyDusk = new THREE.Color(0xffb48f);
    const hemiGroundDay = new THREE.Color(0x164158), hemiGroundDusk = new THREE.Color(0x282154);
    const dirColDay = new THREE.Color(0xc4f8ff), dirColDusk = new THREE.Color(0xffca99);
    const hemiLight = new THREE.HemisphereLight(hemiSkyDay.getHex(), hemiGroundDay.getHex(), 1.35);
    const dirLight = new THREE.DirectionalLight(dirColDay.getHex(), 1.55);
    dirLight.position.set(18, 44, -14);
    scene.add(hemiLight, dirLight);

    function groundAt(x, z) {
      let floorY = sandLevel(x, z);
      // Paved marble avenue leading north toward the Jade Gate
      if (abs(x) <= 5.1 && z >= 4.8 && z <= 39.5) {
        floorY = max(floorY, -0.04 - 0.03 * min(2, abs(x) / 2));
      }
      // Grand staircase rising to the Jade Gate terrace
      if (abs(x) <= 6.85 && z >= -2.82 && z < 4.8) {
        const t = THREE.MathUtils.clamp((4.8 - z) / (4.8 - (-2.82)), 0, 1);
        floorY = max(floorY, t * 1.82);
      }
      // Jade Gate upper marble platform & central altar steps
      if (abs(x) <= 7.3 && z >= -11.22 && z < -2.82) {
        floorY = max(floorY, 1.82);
        const rAltar = Math.hypot(x, z + 5);
        if (rAltar <= 2.75) {
          floorY = max(floorY, 1.82 + THREE.MathUtils.clamp((2.75 - rAltar) / 1.15, 0, 1) * 0.9);
        }
      }
      // Star Temple rotunda steps & floor
      const rTemple = Math.hypot(x, z + 45);
      if (rTemple <= 13.6) {
        const t = THREE.MathUtils.clamp((13.6 - rTemple) / (13.6 - 7.6), 0, 1);
        floorY = max(floorY, -0.15 + t * 1.53);
      }
      // Buoyant current across the deep central chasm so walking avatars glide smoothly
      if (z < -11.22 && z > -34.5 && floorY < 1.1) {
        const t = THREE.MathUtils.clamp((-11.22 - z) / (-11.22 - (-34.5)), 0, 1);
        floorY = max(floorY, 1.82 * (1 - t) + 1.25 * t);
      }
      return floorY;
    }

    function pushOutBarriers(position, pad = .32, eyeLift = 0) {
      const topCheckY = position.y - eyeLift;
      for (const [horizontal, depth, radius, top] of barriers) {
        if (topCheckY > top + .69) continue;
        const deltaX = position.x - horizontal, deltaZ = position.z - depth;
        const distance = Math.hypot(deltaX, deltaZ);
        if (distance < radius + pad) {
          const angle = distance > 1e-5 ? Math.atan2(deltaX, deltaZ) : 0;
          position.x = horizontal + sin(angle) * (radius + pad);
          position.z = depth + cos(angle) * (radius + pad);
        }
      }
    }

    function constrain(position) {
      position.x = THREE.MathUtils.clamp(position.x, -26, 26);
      position.z = THREE.MathUtils.clamp(position.z, -49, 34);
      let bottom = max(1.48, sandLevel(position.x,position.z) + 1.27);
      if (abs(position.x) < 7.4 && position.z < 5 && position.z > -11.2) bottom = max(bottom, min(3.42, 1.55 + .25 * (5 - position.z)));
      if (position.z < -32) bottom = max(bottom, 2.82);
      position.y = THREE.MathUtils.clamp(position.y, bottom, 22);
      pushOutBarriers(position, .32, 0);
      if (abs(position.z - gateZ) < 1.64 && position.y > spring - .3) {
        const radius = Math.hypot(position.x,position.y - spring);
        if (radius > 3.87 && radius < 6.55) position.z = gateZ + (position.z < gateZ ? -1.64 : 1.64);
      }
    }

    function resolveAvatar(position) {
      position.x = THREE.MathUtils.clamp(position.x, -25.5, 25.5);
      position.z = THREE.MathUtils.clamp(position.z, -49, 33);
      pushOutBarriers(position, .48, 1.6);
      return position;
    }

    function setMood(nextMood, instant = false) {
      moodKey = (nextMood === 'dusk' || nextMood === 'sunset') ? 'dusk' : 'day';
      targetDusk = moodKey === 'dusk' ? 1 : 0;
      if (instant) dusk.value = targetDusk;
    }

    return {
      scene,
      camera,
      constrain,
      groundAt,
      resolveAvatar,
      setMood,
      getMood: () => moodKey,
      render(seconds, complete) {
        const dt = max(0, min(.1, seconds - lastSeconds));
        lastSeconds = seconds;
        time.value = seconds;
        current.value = complete ? 1 : 0;
        if (abs(dusk.value - targetDusk) > 1e-4) {
          dusk.value += (targetDusk - dusk.value) * min(1, dt * 3.2 || .08);
        } else {
          dusk.value = targetDusk;
        }
        hemiLight.color.copy(hemiSkyDay).lerp(hemiSkyDusk, dusk.value);
        hemiLight.groundColor.copy(hemiGroundDay).lerp(hemiGroundDusk, dusk.value);
        dirLight.color.copy(dirColDay).lerp(dirColDusk, dusk.value);
        dirLight.intensity = 1.55 - 0.25 * dusk.value;
        for (const update of visitors) update(seconds);
        renderer.render(scene, camera);
      }
    };
  };
})(window.GHIBLI_RPG = window.GHIBLI_RPG || {});
