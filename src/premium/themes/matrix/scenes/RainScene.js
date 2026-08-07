import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * Digital rain.
 *
 * The glyphs are a procedurally generated atlas drawn once to a canvas, then
 * sampled per-point in a shader. That keeps the whole rain field to a single
 * draw call for tens of thousands of glyphs — a DOM or sprite-per-glyph
 * approach dies at a few hundred.
 *
 * Each point picks its glyph from the atlas by index, falls at its own rate,
 * and brightens toward the head of its column, which is what produces the
 * characteristic bright leading character with a fading tail.
 */

const ATLAS_COLS = 8;
const ATLAS_ROWS = 8;
const GLYPH_COUNT = ATLAS_COLS * ATLAS_ROWS;

/**
 * Build the glyph atlas.
 *
 * Katakana plus digits, which is what the film actually used. Drawn at 64px
 * per cell into a 512x512 texture — enough to stay crisp at the point sizes
 * we render without wasting VRAM.
 */
const createGlyphAtlas = () => {
  const cell = 64;
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * cell;
  canvas.height = ATLAS_ROWS * cell;
  const ctx = canvas.getContext('2d');

  const glyphs = [];
  // Half-width katakana block — the glyphs the film used.
  for (let i = 0xff66; i <= 0xff9d; i += 1) glyphs.push(String.fromCharCode(i));
  for (let i = 0; i <= 9; i += 1) glyphs.push(String(i));

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${cell * 0.78}px "MS Gothic", "Hiragino Kaku Gothic Pro", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';

  for (let i = 0; i < GLYPH_COUNT; i += 1) {
    const glyph = glyphs[i % glyphs.length];
    const x = (i % ATLAS_COLS) * cell + cell / 2;
    const y = Math.floor(i / ATLAS_COLS) * cell + cell / 2;
    ctx.fillText(glyph, x, y);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
};

const rainVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uPointer;

  attribute float aColumn;
  attribute float aOffset;
  attribute float aSpeed;
  attribute float aGlyph;
  attribute float aRow;

  varying float vGlyph;
  varying float vBright;

  void main() {
    vec3 pos = position;

    // Each column scrolls independently and wraps. Adding aRow means glyphs
    // within a column keep their relative spacing as the whole column falls.
    float span = 70.0;
    float fall = mod(uTime * uSpeed * aSpeed + aOffset, 1.0);
    pos.y = 35.0 - fall * span - aRow * 1.35;
    if (pos.y < -35.0) pos.y += span;

    // Columns lean toward the cursor — the rain reacting to attention.
    pos.x += uPointer * 2.5 * (1.0 - abs(pos.z) / 40.0);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    // Head of the column is brightest; brightness falls off down the tail.
    vBright = pow(1.0 - clamp(aRow / 14.0, 0.0, 1.0), 1.6);
    vGlyph = aGlyph;

    gl_PointSize = clamp(46.0 * (14.0 / -mv.z), 2.0, 34.0);
  }
`;

const rainFragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uColor;
  uniform vec3 uHead;

  varying float vGlyph;
  varying float vBright;

  void main() {
    // Map the point sprite's local coord into the glyph's cell in the atlas.
    float cols = ${ATLAS_COLS}.0;
    float rows = ${ATLAS_ROWS}.0;
    float idx = floor(vGlyph);
    vec2 cell = vec2(mod(idx, cols), floor(idx / cols));

    vec2 uv = gl_PointCoord;
    uv.y = 1.0 - uv.y;
    vec2 atlasUv = (cell + uv) / vec2(cols, rows);

    float mask = texture2D(uAtlas, atlasUv).r;
    if (mask < 0.08) discard;

    // The leading glyph goes near-white, the tail stays green.
    vec3 color = mix(uColor, uHead, pow(vBright, 3.0));
    gl_FragColor = vec4(color * (0.35 + vBright), mask * (0.25 + vBright * 0.85));
  }
`;

const Rain = ({ columns, depth }) => {
  const materialRef = useRef();
  const quality = useQuality();
  const atlas = useMemo(() => createGlyphAtlas(), []);
  const smoothed = useRef(0);

  const glyphsPerColumn = 15;

  const geometry = useMemo(() => {
    const count = columns * glyphsPerColumn;
    const positions = new Float32Array(count * 3);
    const aColumn = new Float32Array(count);
    const aOffset = new Float32Array(count);
    const aSpeed = new Float32Array(count);
    const aGlyph = new Float32Array(count);
    const aRow = new Float32Array(count);

    let i = 0;
    for (let c = 0; c < columns; c += 1) {
      // Spread columns across x and stagger them in z for parallax.
      const x = (c / (columns - 1) - 0.5) * 78;
      const z = -6 - Math.random() * depth;
      const offset = Math.random();
      const speed = 0.35 + Math.random() * 0.7;

      for (let r = 0; r < glyphsPerColumn; r += 1) {
        positions[i * 3] = x + (Math.random() - 0.5) * 0.6;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = z;
        aColumn[i] = c;
        aOffset[i] = offset;
        aSpeed[i] = speed;
        aGlyph[i] = Math.floor(Math.random() * GLYPH_COUNT);
        aRow[i] = r;
        i += 1;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColumn', new THREE.BufferAttribute(aColumn, 1));
    geo.setAttribute('aOffset', new THREE.BufferAttribute(aOffset, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(aSpeed, 1));
    geo.setAttribute('aGlyph', new THREE.BufferAttribute(aGlyph, 1));
    geo.setAttribute('aRow', new THREE.BufferAttribute(aRow, 1));
    return geo;
  }, [columns, depth, glyphsPerColumn]);

  React.useEffect(
    () => () => {
      geometry.dispose();
      atlas.dispose();
    },
    [geometry, atlas]
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 1 },
      uPointer: { value: 0 },
      uAtlas: { value: atlas },
      uColor: { value: new THREE.Color('#00c853') },
      uHead: { value: new THREE.Color('#d7ffe4') },
    }),
    [atlas]
  );

  useFrame((state, delta) => {
    const pointer = getPointer();
    smoothed.current += (pointer.x - smoothed.current) * Math.min(1, delta * 2);
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uSpeed.value = quality.animationSpeed;
    uniforms.uPointer.value = smoothed.current;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={rainVertex}
        fragmentShader={rainFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/** Wireframe cubes tumbling through the rain — the structure behind the code. */
const Cubes = ({ count }) => {
  const groupRef = useRef();
  const quality = useQuality();

  const cubes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        position: [
          (Math.random() - 0.5) * 44,
          (Math.random() - 0.5) * 26,
          -4 - Math.random() * 20,
        ],
        scale: 1.2 + Math.random() * 3.4,
        speed: 0.1 + Math.random() * 0.3,
        axis: i % 3,
      })),
    [count]
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const step = delta * quality.animationSpeed;
    groupRef.current.children.forEach((child, index) => {
      const cube = cubes[index];
      child.rotation.x += step * cube.speed;
      child.rotation.y += step * cube.speed * 0.7;
    });
  });

  if (count === 0) return null;

  return (
    <group ref={groupRef}>
      {cubes.map((cube, index) => (
        <mesh key={index} position={cube.position} scale={cube.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#00c853" wireframe transparent opacity={0.18} />
        </mesh>
      ))}
    </group>
  );
};

const RainScene = () => {
  const quality = useQuality();

  const columns = Math.round(
    (quality.tier === 'low' ? 40 : quality.tier === 'medium' ? 80 : 140) * quality.particles
  );
  const cubeCount = quality.ambientEffects ? Math.round(9 * Math.min(1.3, quality.particles)) : 0;

  return (
    <>
      <color attach="background" args={['#000806']} />
      <fog attach="fog" args={['#000806', 20, 60]} />
      <Rain columns={Math.max(20, columns)} depth={quality.tier === 'low' ? 12 : 26} />
      <Cubes count={cubeCount} />
    </>
  );
};

export default RainScene;
