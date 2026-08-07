import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * Neural graph.
 *
 * Nodes are one instanced mesh; every edge between them is one continuous
 * LineSegments buffer. The important detail is that edges are computed *once*
 * from proximity at build time — recomputing neighbours per frame would be
 * O(n²) on the CPU and is the usual reason these scenes stutter.
 *
 * Signals travel along edges: rather than animating geometry, a per-vertex
 * attribute carries each edge's phase and the shader lights a moving band along
 * it. All motion is on the GPU.
 */

const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const edgeVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;

  attribute float aT;      // 0..1 position along this edge
  attribute float aPhase;  // per-edge offset so signals do not fire in unison
  attribute float aActive; // whether this edge carries signal at all

  varying float vGlow;

  void main() {
    // A narrow travelling band. fract() makes it loop; the pow() sharpens it
    // from a smooth gradient into a distinct pulse.
    float head = fract(uTime * uSpeed * 0.22 + aPhase);
    float d = abs(aT - head);
    d = min(d, 1.0 - d); // wrap-around distance so the pulse crosses the seam
    vGlow = pow(1.0 - clamp(d * 7.0, 0.0, 1.0), 3.0) * aActive;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const edgeFragment = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uPulse;
  varying float vGlow;

  void main() {
    vec3 color = mix(uBase, uPulse, vGlow);
    // Resting edges stay faint so the graph reads as structure, not noise.
    gl_FragColor = vec4(color, 0.09 + vGlow * 0.85);
  }
`;

const Graph = ({ nodeCount, radius }) => {
  const nodesRef = useRef();
  const groupRef = useRef();
  const quality = useQuality();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Node positions on a fibonacci sphere — even coverage without clustering
  // at the poles, which random spherical sampling produces.
  const nodes = useMemo(() => {
    const random = mulberry32(4242);
    const golden = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: nodeCount }, (_, i) => {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      // Jitter the shell thickness so it is a volume, not a hollow surface.
      const shell = radius * (0.72 + random() * 0.35);
      return {
        position: new THREE.Vector3(Math.cos(theta) * r * shell, y * shell, Math.sin(theta) * r * shell),
        scale: 0.09 + random() * 0.19,
        phase: random() * Math.PI * 2,
      };
    });
  }, [nodeCount, radius]);

  /**
   * Edge buffer.
   *
   * Each node links to its nearest few neighbours. Built once; the cost is
   * O(n²) but it happens a single time at mount, not per frame.
   */
  const edgeGeometry = useMemo(() => {
    const random = mulberry32(999);
    const pairs = [];
    const linkLimit = 3;

    nodes.forEach((node, i) => {
      const distances = [];
      nodes.forEach((other, j) => {
        if (i === j) return;
        distances.push({ j, d: node.position.distanceTo(other.position) });
      });
      distances.sort((a, b) => a.d - b.d);
      for (let k = 0; k < linkLimit; k += 1) {
        const target = distances[k];
        if (!target) break;
        // Dedupe: only keep each undirected pair once.
        if (i < target.j) pairs.push([i, target.j]);
      }
    });

    const positions = new Float32Array(pairs.length * 6);
    const aT = new Float32Array(pairs.length * 2);
    const aPhase = new Float32Array(pairs.length * 2);
    const aActive = new Float32Array(pairs.length * 2);

    pairs.forEach(([a, b], index) => {
      const pa = nodes[a].position;
      const pb = nodes[b].position;
      positions.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], index * 6);
      aT.set([0, 1], index * 2);
      const phase = random();
      aPhase.set([phase, phase], index * 2);
      // Only ~55% of edges ever fire, so the graph has quiet regions.
      const active = random() > 0.45 ? 1 : 0;
      aActive.set([active, active], index * 2);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(aPhase, 1));
    geo.setAttribute('aActive', new THREE.BufferAttribute(aActive, 1));
    return geo;
  }, [nodes]);

  React.useEffect(() => () => edgeGeometry.dispose(), [edgeGeometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 1 },
      uBase: { value: new THREE.Color('#5b4bff') },
      uPulse: { value: new THREE.Color('#7df9ff') },
    }),
    []
  );

  React.useLayoutEffect(() => {
    if (!nodesRef.current) return;
    nodes.forEach((node, i) => {
      dummy.position.copy(node.position);
      dummy.scale.setScalar(node.scale);
      dummy.updateMatrix();
      nodesRef.current.setMatrixAt(i, dummy.matrix);
    });
    nodesRef.current.instanceMatrix.needsUpdate = true;
  }, [nodes, dummy]);

  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uSpeed.value = quality.animationSpeed;

    if (groupRef.current) {
      const pointer = getPointer();
      const ease = Math.min(1, delta * 1.6);
      // The whole brain rotates toward wherever you are looking.
      groupRef.current.rotation.y += delta * 0.035 * quality.animationSpeed;
      groupRef.current.rotation.x += (pointer.y * 0.3 - groupRef.current.rotation.x) * ease;
      groupRef.current.rotation.z += (-pointer.x * 0.18 - groupRef.current.rotation.z) * ease;
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={edgeGeometry}>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={edgeVertex}
          fragmentShader={edgeFragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      <instancedMesh ref={nodesRef} args={[undefined, undefined, nodes.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#a9b4ff" toneMapped={false} transparent opacity={0.9} />
      </instancedMesh>
    </group>
  );
};

/**
 * Morphing core.
 *
 * An icosahedron displaced in the vertex shader by layered trig — cheap
 * pseudo-noise that gives a continuously reshaping organic blob without
 * touching the vertex buffer from JavaScript.
 */
const coreVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  varying float vDisp;
  varying vec3 vNormal;

  void main() {
    vec3 p = position;
    float t = uTime * uSpeed * 0.5;

    // Three octaves of trig noise. Not real simplex, but at this scale and
    // with this much motion the difference is invisible and it costs nothing.
    float n = sin(p.x * 2.1 + t) * cos(p.y * 1.7 - t * 0.8) * 0.5
            + sin(p.y * 3.3 - t * 1.2) * cos(p.z * 2.6 + t) * 0.3
            + sin(p.z * 4.7 + t * 1.6) * 0.2;

    vDisp = n;
    vNormal = normalize(normalMatrix * normal);
    p += normal * n * 0.34;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const coreFragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vDisp;
  varying vec3 vNormal;

  void main() {
    // Fresnel-ish rim from the view-space normal's Z, so edges glow.
    float rim = pow(1.0 - abs(vNormal.z), 2.2);
    vec3 color = mix(uColorA, uColorB, vDisp * 0.5 + 0.5);
    gl_FragColor = vec4(color, 0.16 + rim * 0.6);
  }
`;

const Core = ({ detail }) => {
  const meshRef = useRef();
  const quality = useQuality();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 1 },
      uColorA: { value: new THREE.Color('#5b4bff') },
      uColorB: { value: new THREE.Color('#7df9ff') },
    }),
    []
  );

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uSpeed.value = quality.animationSpeed;
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.06 * quality.animationSpeed;
    }
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[2.6, detail]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={coreVertex}
        fragmentShader={coreFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

const NeuralScene = () => {
  const quality = useQuality();

  const nodeCount =
    quality.tier === 'low' ? 90 : quality.tier === 'medium' ? 180 : quality.tier === 'ultra' ? 380 : 260;
  const coreDetail = quality.tier === 'low' ? 2 : quality.tier === 'ultra' ? 5 : 4;

  return (
    <>
      <color attach="background" args={['#06040f']} />
      <fog attach="fog" args={['#06040f', 22, 60]} />
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 0, 0]} intensity={30} distance={30} color="#7df9ff" />

      <Core detail={coreDetail} />
      <Graph nodeCount={Math.round(nodeCount * Math.min(1.4, quality.particles))} radius={11} />
    </>
  );
};

export default NeuralScene;
