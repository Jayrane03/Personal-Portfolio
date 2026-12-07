import { useEffect, useRef } from 'react';

/* Minimal 4x4 Matrix Math for Zero-Dependency Watermark-Free WebGL 3D */
function mat4Identity() {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]);
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function mat4Transform(tx, ty, tz, rx, ry, rz, sx, sy, sz) {
  const cx = Math.cos(rx), sinX = Math.sin(rx);
  const cy = Math.cos(ry), sinY = Math.sin(ry);
  const cz = Math.cos(rz), sinZ = Math.sin(rz);

  const m = mat4Identity();
  m[0] = (cy * cz + sinY * sinX * sinZ) * sx;
  m[1] = cx * sinZ * sx;
  m[2] = (-sinY * cz + cy * sinX * sinZ) * sx;

  m[4] = (-cy * sinZ + sinY * sinX * cz) * sy;
  m[5] = cx * cz * sy;
  m[6] = (sinY * sinZ + cy * sinX * cz) * sy;

  m[8] = sinY * cx * sz;
  m[9] = -sinX * sz;
  m[10] = cy * cx * sz;

  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  return m;
}

function createBoxGeometry() {
  const positions = new Float32Array([
    -1, -1,  1,   1, -1,  1,   1,  1,  1,  -1,  1,  1,
     1, -1, -1,  -1, -1, -1,  -1,  1, -1,   1,  1, -1,
    -1,  1,  1,   1,  1,  1,   1,  1, -1,  -1,  1, -1,
    -1, -1, -1,   1, -1, -1,   1, -1,  1,  -1, -1,  1,
     1, -1,  1,   1, -1, -1,   1,  1, -1,   1,  1,  1,
    -1, -1, -1,  -1, -1,  1,  -1,  1,  1,  -1,  1, -1,
  ]);
  const normals = new Float32Array([
     0,  0,  1,   0,  0,  1,   0,  0,  1,   0,  0,  1,
     0,  0, -1,   0,  0, -1,   0,  0, -1,   0,  0, -1,
     0,  1,  0,   0,  1,  0,   0,  1,  0,   0,  1,  0,
     0, -1,  0,   0, -1,  0,   0, -1,  0,   0, -1,  0,
     1,  0,  0,   1,  0,  0,   1,  0,  0,   1,  0,  0,
    -1,  0,  0,  -1,  0,  0,  -1,  0,  0,  -1,  0,  0,
  ]);
  const indices = new Uint16Array([
    0, 1, 2, 0, 2, 3,
    4, 5, 6, 4, 6, 7,
    8, 9, 10, 8, 10, 11,
    12, 13, 14, 12, 14, 15,
    16, 17, 18, 16, 18, 19,
    20, 21, 22, 20, 22, 23,
  ]);
  return { positions, normals, indices };
}

function createOctahedronGeometry() {
  const rawVerts = [
    [0, 1, 0], [1, 0, 0], [0, 0, 1],
    [-1, 0, 0], [0, 0, -1], [0, -1, 0],
  ];
  const faces = [
    [0, 2, 1], [0, 1, 4], [0, 4, 3], [0, 3, 2],
    [5, 1, 2], [5, 4, 1], [5, 3, 4], [5, 2, 3],
  ];
  const positions = [];
  const normals = [];
  const indices = [];
  faces.forEach((f, idx) => {
    const a = rawVerts[f[0]];
    const b = rawVerts[f[1]];
    const c = rawVerts[f[2]];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    positions.push(...a, ...b, ...c);
    normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    const base = idx * 3;
    indices.push(base, base + 1, base + 2);
  });
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint16Array(indices),
  };
}

function createWireframeFrameGeometry() {
  const s = 1.0;
  const lines = [
    -s,-s,-s,  s,-s,-s,   s,-s,-s,  s, s,-s,   s, s,-s, -s, s,-s,  -s, s,-s, -s,-s,-s,
    -s,-s, s,  s,-s, s,   s,-s, s,  s, s, s,   s, s, s, -s, s, s,  -s, s, s, -s,-s, s,
    -s,-s,-s, -s,-s, s,   s,-s,-s,  s,-s, s,   s, s,-s,  s, s, s,  -s, s,-s, -s, s, s,
     0, 1.35, 0,  s, 0, s,   0, 1.35, 0, -s, 0, s,   0, 1.35, 0,  s, 0,-s,   0, 1.35, 0, -s, 0,-s,
     0,-1.35, 0,  s, 0, s,   0,-1.35, 0, -s, 0, s,   0,-1.35, 0,  s, 0,-s,   0,-1.35, 0, -s, 0,-s,
  ];
  return new Float32Array(lines);
}

const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  uniform mat4 uProjection;
  uniform mat4 uModelView;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec4 mvPos = uModelView * vec4(aPosition, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = mat3(uModelView) * aNormal;
    gl_Position = uProjection * mvPos;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform vec3 uBaseColor;
  uniform vec3 uRimColor;
  uniform vec3 uLightDir;
  uniform float uAmbient;
  uniform float uAlpha;
  uniform float uEmissive;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 l = normalize(uLightDir);
    vec3 v = normalize(vViewPos);
    float diff = max(dot(n, l), 0.0);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.3);
    vec3 col = uBaseColor * (uAmbient + diff * 0.78 + uEmissive) + uRimColor * rim * 0.55;
    gl_FragColor = vec4(col, uAlpha);
  }
`;

const WIRE_VERTEX = `
  attribute vec3 aPosition;
  uniform mat4 uProjection;
  uniform mat4 uModelView;
  void main() {
    gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
  }
`;

const WIRE_FRAGMENT = `
  precision mediump float;
  uniform vec3 uColor;
  uniform float uAlpha;
  void main() {
    gl_FragColor = vec4(uColor, uAlpha);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vsSource, fsSource) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

const THEME_PALETTES = {
  dark: {
    slabTop: [0.22, 0.74, 0.97],
    slabMid: [0.92, 0.93, 0.96],
    slabBot: [0.18, 0.83, 0.75],
    robotShell: [0.85, 0.89, 0.96],
    robotJoint: [0.24, 0.3, 0.42],
    robotVisor: [0.06, 0.09, 0.14],
    robotEye: [0.22, 0.82, 1.0],
    core: [1.0, 0.42, 0.29],
    rim: [0.22, 0.74, 0.97],
    wire: [0.65, 0.75, 0.88],
    ambient: 0.38,
  },
  light: {
    slabTop: [0.11, 0.31, 0.85],
    slabMid: [0.16, 0.22, 0.3],
    slabBot: [0.06, 0.46, 0.43],
    robotShell: [0.22, 0.27, 0.36],
    robotJoint: [0.46, 0.52, 0.62],
    robotVisor: [0.08, 0.11, 0.16],
    robotEye: [0.22, 0.76, 0.98],
    core: [0.82, 0.25, 0.12],
    rim: [0.11, 0.31, 0.85],
    wire: [0.18, 0.24, 0.34],
    ambient: 0.44,
  },
};

const ACCENT_COLORS = {
  coral: { dark: [1.0, 0.42, 0.29], light: [0.82, 0.25, 0.12], eye: [0.22, 0.82, 1.0] },
  cobalt: { dark: [0.38, 0.65, 0.98], light: [0.11, 0.31, 0.85], eye: [0.38, 0.85, 1.0] },
  emerald: { dark: [0.18, 0.83, 0.75], light: [0.06, 0.46, 0.43], eye: [0.35, 0.95, 0.82] },
  amber: { dark: [0.98, 0.75, 0.14], light: [0.71, 0.33, 0.04], eye: [1.0, 0.82, 0.32] },
};

export default function HeroSculpture3D({ theme, accent = 'coral', mode = 'robot', onContextLost }) {
  const hostRef = useRef(null);
  const themeRef = useRef(theme);
  const accentRef = useRef(accent);
  const modeRef = useRef(mode);
  const onContextLostRef = useRef(onContextLost);
  themeRef.current = theme;
  accentRef.current = accent;
  modeRef.current = mode;
  onContextLostRef.current = onContextLost;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const canvas = document.createElement('canvas');
    canvas.className = 'hero-webgl-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });

    if (!gl) {
      canvas.remove();
      if (onContextLostRef.current) onContextLostRef.current();
      return undefined;
    }

    const solidProg = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    const wireProg = createProgram(gl, WIRE_VERTEX, WIRE_FRAGMENT);
    if (!solidProg || !wireProg) {
      canvas.remove();
      if (onContextLostRef.current) onContextLostRef.current();
      return undefined;
    }

    const box = createBoxGeometry();
    const octa = createOctahedronGeometry();
    const wireVerts = createWireframeFrameGeometry();

    const makeMeshBuffers = (geom) => {
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geom.positions, gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geom.normals, gl.STATIC_DRAW);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

      return { posBuf, normBuf, idxBuf, count: geom.indices.length };
    };

    const boxBufs = makeMeshBuffers(box);
    const octaBufs = makeMeshBuffers(octa);
    const wireBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, wireBuf);
    gl.bufferData(gl.ARRAY_BUFFER, wireVerts, gl.STATIC_DRAW);
    const wireCount = wireVerts.length / 3;

    const solidLoc = {
      aPosition: gl.getAttribLocation(solidProg, 'aPosition'),
      aNormal: gl.getAttribLocation(solidProg, 'aNormal'),
      uProjection: gl.getUniformLocation(solidProg, 'uProjection'),
      uModelView: gl.getUniformLocation(solidProg, 'uModelView'),
      uBaseColor: gl.getUniformLocation(solidProg, 'uBaseColor'),
      uRimColor: gl.getUniformLocation(solidProg, 'uRimColor'),
      uLightDir: gl.getUniformLocation(solidProg, 'uLightDir'),
      uAmbient: gl.getUniformLocation(solidProg, 'uAmbient'),
      uAlpha: gl.getUniformLocation(solidProg, 'uAlpha'),
      uEmissive: gl.getUniformLocation(solidProg, 'uEmissive'),
    };

    const wireLoc = {
      aPosition: gl.getAttribLocation(wireProg, 'aPosition'),
      uProjection: gl.getUniformLocation(wireProg, 'uProjection'),
      uModelView: gl.getUniformLocation(wireProg, 'uModelView'),
      uColor: gl.getUniformLocation(wireProg, 'uColor'),
      uAlpha: gl.getUniformLocation(wireProg, 'uAlpha'),
    };

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let projection = mat4Perspective((38 * Math.PI) / 180, 1, 0.1, 50);

    const resize = () => {
      const parent = host.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, parent.clientWidth);
      const h = Math.max(1, parent.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      projection = mat4Perspective((38 * Math.PI) / 180, w / h, 0.1, 50);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let scrollFactor = 0;
    let spinBoost = 0;

    const handlePointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const handleCanvasClick = () => {
      spinBoost = Math.PI * 2;
    };

    const handleScroll = () => {
      scrollFactor = Math.min(1, window.scrollY / 650);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    canvas.addEventListener('click', handleCanvasClick, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId = null;

    const drawSolid = (bufs, mvMatrix, color, rimColor, ambient, alpha, emissive = 0.0) => {
      gl.useProgram(solidProg);
      gl.uniformMatrix4fv(solidLoc.uProjection, false, projection);
      gl.uniformMatrix4fv(solidLoc.uModelView, false, mvMatrix);
      gl.uniform3fv(solidLoc.uBaseColor, color);
      gl.uniform3fv(solidLoc.uRimColor, rimColor);
      gl.uniform3f(solidLoc.uLightDir, 0.65, 0.85, 0.75);
      gl.uniform1f(solidLoc.uAmbient, ambient);
      gl.uniform1f(solidLoc.uAlpha, alpha);
      gl.uniform1f(solidLoc.uEmissive, emissive);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.posBuf);
      gl.enableVertexAttribArray(solidLoc.aPosition);
      gl.vertexAttribPointer(solidLoc.aPosition, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.normBuf);
      gl.enableVertexAttribArray(solidLoc.aNormal);
      gl.vertexAttribPointer(solidLoc.aNormal, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs.idxBuf);
      gl.drawElements(gl.TRIANGLES, bufs.count, gl.UNSIGNED_SHORT, 0);
    };

    const drawRobotScene = (t, pal) => {
      const hoverY = Math.sin(t * 2.1) * 0.09;
      spinBoost *= 0.92;

      const bodyRotY = pointer.x * 0.42 + Math.sin(t * 0.7) * 0.14 + spinBoost;
      const bodyRotX = 0.16 + pointer.y * 0.18;
      const root = mat4Transform(0, hoverY - 0.12, -6.3, bodyRotX, bodyRotY, 0, 1, 1, 1);

      // Articulated Head (tracks cursor more strongly)
      const headRoot = mat4Multiply(
        root,
        mat4Transform(0, 0.95, 0.05, pointer.y * 0.28, pointer.x * 0.45, 0, 1, 1, 1)
      );
      // Head Casing
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0, 0, 0, 0, 0, 0, 0.62, 0.44, 0.52)), pal.robotShell, pal.rim, pal.ambient, 0.98);
      // Dark Visor Plate
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0, 0.02, 0.5, 0, 0, 0, 0.48, 0.24, 0.07)), pal.robotVisor, pal.rim, 0.2, 0.98);
      // Twin Glowing Eyes (blink every ~4s)
      const blink = Math.sin(t * 1.5) > 0.97 ? 0.18 : 1.0;
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(-0.18, 0.03, 0.57, 0, 0, 0, 0.1, 0.08 * blink, 0.04)), pal.robotEye, pal.robotEye, 0.6, 1.0, 0.65);
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0.18, 0.03, 0.57, 0, 0, 0, 0.1, 0.08 * blink, 0.04)), pal.robotEye, pal.robotEye, 0.6, 1.0, 0.65);
      // Side Ear Pods
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(-0.68, 0, 0, 0, 0, 0, 0.09, 0.2, 0.2)), pal.core, pal.rim, pal.ambient, 0.95);
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0.68, 0, 0, 0, 0, 0, 0.09, 0.2, 0.2)), pal.core, pal.rim, pal.ambient, 0.95);
      // Antenna Stem + Rotating Crystal Beacon
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0, 0.56, 0, 0, 0, 0, 0.05, 0.16, 0.05)), pal.robotJoint, pal.rim, pal.ambient, 0.95);
      drawSolid(octaBufs, mat4Multiply(headRoot, mat4Transform(0, 0.82, 0, 0, t * 2.2, 0, 0.15, 0.18, 0.15)), pal.core, pal.rim, 0.5, 1.0, 0.4);

      // Neck Joint
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0, 0.42, 0, 0, 0, 0, 0.18, 0.12, 0.18)), pal.robotJoint, pal.rim, pal.ambient, 0.95);

      // Torso Armor + Glowing Reactor Core
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0, -0.22, 0, 0, 0, 0, 0.58, 0.55, 0.42)), pal.robotShell, pal.rim, pal.ambient, 0.96);
      drawSolid(octaBufs, mat4Multiply(root, mat4Transform(0, -0.18, 0.44, 0, t * 1.8, 0, 0.22, 0.22, 0.12)), pal.core, pal.rim, 0.55, 1.0, 0.5);

      // Left & Right Floating Articulated Arms (gentle wave)
      const wave = Math.sin(t * 2.4) * 0.16 + (spinBoost > 0.1 ? 0.55 : 0);
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(-0.86, -0.12 + wave * 0.4, 0.05, 0, 0, 0.22 + wave, 0.16, 0.42, 0.18)), pal.slabTop, pal.rim, pal.ambient, 0.95);
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0.86, -0.12 - wave * 0.2, 0.05, 0, 0, -0.22, 0.16, 0.42, 0.18)), pal.slabTop, pal.rim, pal.ambient, 0.95);

      // Hover Thruster Base Ring
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0, -0.98, 0, 0, t * 0.9, 0, 0.48, 0.08, 0.48)), pal.slabBot, pal.rim, pal.ambient, 0.92, 0.2);

      // Subtle Outer Architectural Wireframe Aura
      gl.useProgram(wireProg);
      const wireMv = mat4Multiply(root, mat4Transform(0, -0.05, 0, 0, -t * 0.2, 0, 1.5, 1.45, 1.5));
      gl.uniformMatrix4fv(wireLoc.uProjection, false, projection);
      gl.uniformMatrix4fv(wireLoc.uModelView, false, wireMv);
      gl.uniform3fv(wireLoc.uColor, pal.wire);
      gl.uniform1f(wireLoc.uAlpha, themeRef.current === 'dark' ? 0.22 : 0.28);

      gl.bindBuffer(gl.ARRAY_BUFFER, wireBuf);
      gl.enableVertexAttribArray(wireLoc.aPosition);
      gl.vertexAttribPointer(wireLoc.aPosition, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, wireCount);
    };

    const drawLostBotScene = (t, pal) => {
      const hoverY = Math.sin(t * 1.9) * 0.1;
      spinBoost *= 0.92;

      // Confused head-tilt & searching yaw
      const searchYaw = Math.sin(t * 0.95) * 0.45 + pointer.x * 0.45 + spinBoost;
      const confusedTilt = Math.sin(t * 1.2) * 0.14;
      const root = mat4Transform(0, hoverY - 0.1, -6.4, 0.14 + pointer.y * 0.16, searchYaw, confusedTilt * 0.35, 1, 1, 1);

      // Cyclops Scout Head (wider rounded-box silhouette + brow visor + sweeping scanner eye)
      const headRoot = mat4Multiply(
        root,
        mat4Transform(0, 0.92, 0.04, pointer.y * 0.25, Math.sin(t * 1.6) * 0.28 + pointer.x * 0.35, confusedTilt, 1, 1, 1)
      );
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0, 0, 0, 0, 0, 0, 0.68, 0.38, 0.48)), pal.robotShell, pal.rim, pal.ambient, 0.98);
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0, 0.44, 0, 0, 0, 0, 0.44, 0.12, 0.36)), pal.slabTop, pal.rim, pal.ambient, 0.95);
      // Horizontal Scanner Slot
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(0, 0.02, 0.48, 0, 0, 0, 0.54, 0.16, 0.06)), pal.robotVisor, pal.rim, 0.2, 0.98);
      // Sweeping Cyclops Eye
      const scanX = Math.sin(t * 2.8) * 0.28;
      drawSolid(boxBufs, mat4Multiply(headRoot, mat4Transform(scanX, 0.02, 0.54, 0, 0, 0, 0.12, 0.09, 0.04)), pal.core, pal.core, 0.65, 1.0, 0.75);

      // Shoulder Radar Dish (spinning)
      const dishRoot = mat4Multiply(root, mat4Transform(0.76, 0.48, -0.05, -0.35, t * 2.4, 0.25, 1, 1, 1));
      drawSolid(boxBufs, mat4Multiply(dishRoot, mat4Transform(0, -0.15, 0, 0, 0, 0, 0.06, 0.18, 0.06)), pal.robotJoint, pal.rim, pal.ambient, 0.95);
      drawSolid(boxBufs, mat4Multiply(dishRoot, mat4Transform(0, 0.06, 0, 0.45, 0, 0, 0.3, 0.05, 0.24)), pal.slabBot, pal.rim, pal.ambient, 0.96);
      drawSolid(octaBufs, mat4Multiply(dishRoot, mat4Transform(0, 0.22, 0.08, 0, t * 3.0, 0, 0.08, 0.08, 0.08)), pal.core, pal.rim, 0.6, 1.0, 0.5);

      // Compact Barrel Torso + Dual Thrusters
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0, -0.18, 0, 0, 0, 0, 0.5, 0.5, 0.42)), pal.robotJoint, pal.rim, pal.ambient, 0.96);
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0, -0.18, 0.44, 0, 0, 0, 0.3, 0.22, 0.05)), pal.slabTop, pal.rim, pal.ambient, 0.94, 0.25);

      // Left & Right Claw Pods
      const podBob = Math.cos(t * 2.2) * 0.12;
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(-0.78, -0.22 + podBob, 0.1, 0.3, 0, 0.28, 0.14, 0.36, 0.16)), pal.robotShell, pal.rim, pal.ambient, 0.95);
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0.78, -0.22 - podBob, 0.1, -0.2, 0, -0.28, 0.14, 0.36, 0.16)), pal.robotShell, pal.rim, pal.ambient, 0.95);

      // Dual Floating Hover Pods
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(-0.28, -0.92, 0, 0, t * 1.1, 0, 0.22, 0.1, 0.26)), pal.slabBot, pal.rim, pal.ambient, 0.94, 0.25);
      drawSolid(boxBufs, mat4Multiply(root, mat4Transform(0.28, -0.92, 0, 0, -t * 1.1, 0, 0.22, 0.1, 0.26)), pal.slabBot, pal.rim, pal.ambient, 0.94, 0.25);

      // Orbiting Lost Signal Data Cubes
      const orb1 = mat4Transform(Math.cos(t * 1.4) * 1.35, 0.45 + Math.sin(t * 2.0) * 0.22, Math.sin(t * 1.4) * 0.85, t, t * 1.3, 0, 0.11, 0.11, 0.11);
      const orb2 = mat4Transform(Math.cos(t * 1.4 + 3.14) * 1.3, -0.35 + Math.cos(t * 1.8) * 0.2, Math.sin(t * 1.4 + 3.14) * 0.8, -t, t * 0.9, 0.4, 0.09, 0.09, 0.09);
      drawSolid(octaBufs, mat4Multiply(root, orb1), pal.robotEye, pal.rim, 0.55, 0.95, 0.45);
      drawSolid(octaBufs, mat4Multiply(root, orb2), pal.core, pal.rim, 0.55, 0.95, 0.45);

      // Wireframe Signal Cage
      gl.useProgram(wireProg);
      const wireMv = mat4Multiply(root, mat4Transform(0, 0, 0, 0, -t * 0.25, 0, 1.48, 1.42, 1.48));
      gl.uniformMatrix4fv(wireLoc.uProjection, false, projection);
      gl.uniformMatrix4fv(wireLoc.uModelView, false, wireMv);
      gl.uniform3fv(wireLoc.uColor, pal.wire);
      gl.uniform1f(wireLoc.uAlpha, themeRef.current === 'dark' ? 0.22 : 0.28);

      gl.bindBuffer(gl.ARRAY_BUFFER, wireBuf);
      gl.enableVertexAttribArray(wireLoc.aPosition);
      gl.vertexAttribPointer(wireLoc.aPosition, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, wireCount);
    };

    const drawStackScene = (t, pal) => {
      const baseRotY = t * 0.32 + pointer.x * 0.55 + scrollFactor * 1.1;
      const baseRotX = 0.44 + pointer.y * 0.35 + scrollFactor * 0.25;
      const explodedSpread = 0.58 + scrollFactor * 0.42 + Math.sin(t * 1.1) * 0.04;
      const worldTransform = mat4Transform(0, 0, -6.2, baseRotX, baseRotY, 0.08, 1, 1, 1);

      drawSolid(boxBufs, mat4Multiply(worldTransform, mat4Transform(0, explodedSpread, 0, 0, t * 0.15, 0, 0.92, 0.075, 0.92)), pal.slabTop, pal.rim, pal.ambient, 0.92);
      drawSolid(boxBufs, mat4Multiply(worldTransform, mat4Transform(0, 0, 0, 0, -t * 0.22, 0, 0.72, 0.065, 0.72)), pal.slabMid, pal.rim, pal.ambient, 0.85);
      drawSolid(boxBufs, mat4Multiply(worldTransform, mat4Transform(0, -explodedSpread, 0, 0, t * 0.12, 0, 1.05, 0.085, 1.05)), pal.slabBot, pal.rim, pal.ambient, 0.92);
      drawSolid(octaBufs, mat4Multiply(worldTransform, mat4Transform(0, Math.sin(t * 1.6) * 0.06, 0, t * 0.45, t * 0.7, 0.2, 0.38, 0.44, 0.38)), pal.core, pal.rim, pal.ambient + 0.15, 0.96, 0.25);

      gl.useProgram(wireProg);
      const wireMv = mat4Multiply(worldTransform, mat4Transform(0, 0, 0, 0, -t * 0.12, 0, 1.38, 1.38, 1.38));
      gl.uniformMatrix4fv(wireLoc.uProjection, false, projection);
      gl.uniformMatrix4fv(wireLoc.uModelView, false, wireMv);
      gl.uniform3fv(wireLoc.uColor, pal.wire);
      gl.uniform1f(wireLoc.uAlpha, themeRef.current === 'dark' ? 0.36 : 0.45);

      gl.bindBuffer(gl.ARRAY_BUFFER, wireBuf);
      gl.enableVertexAttribArray(wireLoc.aPosition);
      gl.vertexAttribPointer(wireLoc.aPosition, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, wireCount);
    };

    const renderFrame = (timeMs) => {
      if (!isInViewport || !isTabVisible) {
        rafId = null;
        return;
      }

      const t = timeMs * 0.001;
      pointer.x += (pointer.targetX - pointer.x) * 0.07;
      pointer.y += (pointer.targetY - pointer.y) * 0.07;

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const basePal = THEME_PALETTES[themeRef.current] || THEME_PALETTES.dark;
      const accentSet = ACCENT_COLORS[accentRef.current] || ACCENT_COLORS.coral;
      const accentVec = themeRef.current === 'light' ? accentSet.light : accentSet.dark;
      const pal = {
        ...basePal,
        core: accentVec,
        rim: accentVec,
        robotEye: accentSet.eye,
      };

      if (modeRef.current === 'stack') {
        drawStackScene(t, pal);
      } else if (modeRef.current === 'lostbot') {
        drawLostBotScene(t, pal);
      } else {
        drawRobotScene(t, pal);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (rafId === null && isInViewport && isTabVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
        if (isInViewport) {
          startLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    startLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('scroll', handleScroll);

      [boxBufs, octaBufs].forEach((b) => {
        gl.deleteBuffer(b.posBuf);
        gl.deleteBuffer(b.normBuf);
        gl.deleteBuffer(b.idxBuf);
      });
      gl.deleteBuffer(wireBuf);
      gl.deleteProgram(solidProg);
      gl.deleteProgram(wireProg);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="hero-webgl-host" aria-hidden="true" />;
}
