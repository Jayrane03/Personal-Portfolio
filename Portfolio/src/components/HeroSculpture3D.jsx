import { useEffect, useRef } from 'react';

/* Minimal 4x4 Matrix Math for Zero-Dependency Procedural WebGL */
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

  // R = Ry * Rx * Rz * Scale
  const m = mat4Identity();
  m[0] = (cy * cz + sinY * sinX * sinZ) * sx;
  m[1] = (cx * sinZ) * sx;
  m[2] = (-sinY * cz + cy * sinX * sinZ) * sx;

  m[4] = (-cy * sinZ + sinY * sinX * cz) * sy;
  m[5] = (cx * cz) * sy;
  m[6] = (sinY * sinZ + cy * sinX * cz) * sy;

  m[8] = (sinY * cx) * sz;
  m[9] = (-sinX) * sz;
  m[10] = (cy * cx) * sz;

  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  return m;
}

/* Procedural Geometry Generators */
function createBoxGeometry() {
  // 24 vertices (4 per face for crisp flat normals)
  const positions = new Float32Array([
    // Front (+Z)
    -1, -1,  1,   1, -1,  1,   1,  1,  1,  -1,  1,  1,
    // Back (-Z)
     1, -1, -1,  -1, -1, -1,  -1,  1, -1,   1,  1, -1,
    // Top (+Y)
    -1,  1,  1,   1,  1,  1,   1,  1, -1,  -1,  1, -1,
    // Bottom (-Y)
    -1, -1, -1,   1, -1, -1,   1, -1,  1,  -1, -1,  1,
    // Right (+X)
     1, -1,  1,   1, -1, -1,   1,  1, -1,   1,  1,  1,
    // Left (-X)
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
  // Architectural bounding prism + inner crossbars
  const lines = [
    // Cube outer edges
    -s,-s,-s,  s,-s,-s,   s,-s,-s,  s, s,-s,   s, s,-s, -s, s,-s,  -s, s,-s, -s,-s,-s,
    -s,-s, s,  s,-s, s,   s,-s, s,  s, s, s,   s, s, s, -s, s, s,  -s, s, s, -s,-s, s,
    -s,-s,-s, -s,-s, s,   s,-s,-s,  s,-s, s,   s, s,-s,  s, s, s,  -s, s,-s, -s, s, s,
    // Octahedral diagonal lattice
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
  void main() {
    vec3 n = normalize(vNormal);
    vec3 l = normalize(uLightDir);
    vec3 v = normalize(vViewPos);
    float diff = max(dot(n, l), 0.0);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.4);
    vec3 col = uBaseColor * (uAmbient + diff * 0.78) + uRimColor * rim * 0.55;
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
    slabMid: [0.95, 0.94, 0.91],
    slabBot: [0.18, 0.83, 0.75],
    core: [1.0, 0.42, 0.29],
    rim: [0.22, 0.74, 0.97],
    wire: [0.65, 0.75, 0.88],
    ambient: 0.36,
  },
  light: {
    slabTop: [0.11, 0.31, 0.85],
    slabMid: [0.16, 0.22, 0.3],
    slabBot: [0.06, 0.46, 0.43],
    core: [0.78, 0.24, 0.11],
    rim: [0.11, 0.31, 0.85],
    wire: [0.18, 0.24, 0.34],
    ambient: 0.44,
  },
};

export default function HeroSculpture3D({ theme, onContextLost }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);
  const onContextLostRef = useRef(onContextLost);
  themeRef.current = theme;
  onContextLostRef.current = onContextLost;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });

    if (!gl) {
      if (onContextLostRef.current) onContextLostRef.current();
      return undefined;
    }

    const solidProg = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    const wireProg = createProgram(gl, WIRE_VERTEX, WIRE_FRAGMENT);
    if (!solidProg || !wireProg) {
      if (onContextLostRef.current) onContextLostRef.current();
      return undefined;
    }

    // Create buffers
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

    // Attribute/Uniform locations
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

    let projection = mat4Perspective((40 * Math.PI) / 180, 1, 0.1, 50);

    const resize = () => {
      const parent = canvas.parentElement;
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

    // Pointer & Scroll tracking via mutable refs (zero React re-renders)
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let scrollFactor = 0;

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

    const handleScroll = () => {
      scrollFactor = Math.min(1, window.scrollY / 650);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Visibility & Viewport Pausing
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId = null;

    const drawSolid = (bufs, mvMatrix, color, rimColor, ambient, alpha) => {
      gl.useProgram(solidProg);
      gl.uniformMatrix4fv(solidLoc.uProjection, false, projection);
      gl.uniformMatrix4fv(solidLoc.uModelView, false, mvMatrix);
      gl.uniform3fv(solidLoc.uBaseColor, color);
      gl.uniform3fv(solidLoc.uRimColor, rimColor);
      gl.uniform3f(solidLoc.uLightDir, 0.65, 0.85, 0.75);
      gl.uniform1f(solidLoc.uAmbient, ambient);
      gl.uniform1f(solidLoc.uAlpha, alpha);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.posBuf);
      gl.enableVertexAttribArray(solidLoc.aPosition);
      gl.vertexAttribPointer(solidLoc.aPosition, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.normBuf);
      gl.enableVertexAttribArray(solidLoc.aNormal);
      gl.vertexAttribPointer(solidLoc.aNormal, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs.idxBuf);
      gl.drawElements(gl.TRIANGLES, bufs.count, gl.UNSIGNED_SHORT, 0);
    };

    const renderFrame = (timeMs) => {
      if (!isInViewport || !isTabVisible) {
        rafId = null;
        return;
      }

      const t = timeMs * 0.001;
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const pal = THEME_PALETTES[themeRef.current] || THEME_PALETTES.dark;
      const baseRotY = t * 0.32 + pointer.x * 0.55 + scrollFactor * 1.1;
      const baseRotX = 0.44 + pointer.y * 0.35 + scrollFactor * 0.25;
      const explodedSpread = 0.58 + scrollFactor * 0.42 + Math.sin(t * 1.1) * 0.04;

      const worldTransform = mat4Transform(0, 0, -6.2, baseRotX, baseRotY, 0.08, 1, 1, 1);

      // Layer 1 (Top UI Slab)
      const topLocal = mat4Transform(0, explodedSpread, 0, 0, t * 0.15, 0, 0.92, 0.075, 0.92);
      drawSolid(boxBufs, mat4Multiply(worldTransform, topLocal), pal.slabTop, pal.rim, pal.ambient, 0.92);

      // Layer 2 (Middle API Ring Frame / Slab)
      const midLocal = mat4Transform(0, 0, 0, 0, -t * 0.22, 0, 0.72, 0.065, 0.72);
      drawSolid(boxBufs, mat4Multiply(worldTransform, midLocal), pal.slabMid, pal.rim, pal.ambient, 0.85);

      // Layer 3 (Bottom Database Foundation)
      const botLocal = mat4Transform(0, -explodedSpread, 0, 0, t * 0.12, 0, 1.05, 0.085, 1.05);
      drawSolid(boxBufs, mat4Multiply(worldTransform, botLocal), pal.slabBot, pal.rim, pal.ambient, 0.92);

      // Central Architectural Core Crystal
      const coreLocal = mat4Transform(0, Math.sin(t * 1.6) * 0.06, 0, t * 0.45, t * 0.7, 0.2, 0.38, 0.44, 0.38);
      drawSolid(octaBufs, mat4Multiply(worldTransform, coreLocal), pal.core, pal.rim, pal.ambient + 0.15, 0.96);

      // Outer Wireframe Architectural Cage
      gl.useProgram(wireProg);
      const wireLocal = mat4Transform(0, 0, 0, 0, -t * 0.12, 0, 1.38, 1.38, 1.38);
      const wireMv = mat4Multiply(worldTransform, wireLocal);
      gl.uniformMatrix4fv(wireLoc.uProjection, false, projection);
      gl.uniformMatrix4fv(wireLoc.uModelView, false, wireMv);
      gl.uniform3fv(wireLoc.uColor, pal.wire);
      gl.uniform1f(wireLoc.uAlpha, themeRef.current === 'dark' ? 0.36 : 0.45);

      gl.bindBuffer(gl.ARRAY_BUFFER, wireBuf);
      gl.enableVertexAttribArray(wireLoc.aPosition);
      gl.vertexAttribPointer(wireLoc.aPosition, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, wireCount);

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
      window.removeEventListener('scroll', handleScroll);

      // Explicit GPU resource disposal
      [boxBufs, octaBufs].forEach((b) => {
        gl.deleteBuffer(b.posBuf);
        gl.deleteBuffer(b.normBuf);
        gl.deleteBuffer(b.idxBuf);
      });
      gl.deleteBuffer(wireBuf);
      gl.deleteProgram(solidProg);
      gl.deleteProgram(wireProg);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="hero-webgl-canvas"
      aria-hidden="true"
    />
  );
}
