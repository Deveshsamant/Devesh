import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../../../context/PremiumContext';
import { getPointer } from '../../../engine/usePointer';

/**
 * The lobby stage.
 *
 * A game main menu is a set dressed for one camera angle, so this scene is
 * built the same way: a lit podium, volumetric shafts from above, slow drifting
 * motes, and a hard rim light. Nothing is modelled that the camera never sees.
 *
 * The camera dollies between framings on route change — `focus` is driven by
 * the Shell, which is what makes navigation feel like a menu transition rather
 * than a page load.
 */

const FRAMINGS = {
  home: { position: [0, 3.2, 11], target: [0, 2.2, 0] },
  wide: { position: [5.5, 4.6, 13], target: [0, 1.8, 0] },
  close: { position: [-3.2, 2.6, 8.5], target: [0, 2.4, 0] },
};

/** Rotating hero podium — the character-select plinth. */
const Podium = () => {
  const ringRef = useRef();
  const innerRef = useRef();
  const quality = useQuality();
  const segments = Math.max(24, Math.round(64 * quality.geometryDetail));

  useFrame((state, delta) => {
    const speed = quality.animationSpeed;
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.12 * speed;
    if (innerRef.current) innerRef.current.rotation.y -= delta * 0.28 * speed;
    // Subtle breathing on the emissive so the plinth never looks like a still.
    if (innerRef.current) {
      const pulse = 0.55 + Math.sin(state.clock.elapsedTime * 1.4 * speed) * 0.18;
      innerRef.current.material.emissiveIntensity = pulse;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh receiveShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[4.2, 4.6, 0.16, segments]} />
        <meshStandardMaterial color="#12151d" roughness={0.42} metalness={0.85} />
      </mesh>

      <mesh ref={ringRef} position={[0, 0.22, 0]}>
        <torusGeometry args={[3.6, 0.035, 8, segments]} />
        <meshStandardMaterial
          color="#ff7a1a"
          emissive="#ff7a1a"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={innerRef} position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.9, 2.5, segments]} />
        <meshStandardMaterial
          color="#ff7a1a"
          emissive="#ff7a1a"
          emissiveIntensity={0.6}
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/**
 * Volumetric shafts.
 *
 * Cones with an additive, depth-write-disabled material and a soft falloff.
 * Real god rays need a radial blur pass keyed off a light-space depth buffer,
 * which is a lot of GPU for a background element — this reads the same at a
 * fraction of the cost and degrades cleanly by simply dropping shafts.
 */
const Shafts = ({ count }) => {
  const groupRef = useRef();
  const quality = useQuality();

  const shafts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + 0.4;
        const radius = 5 + (i % 3) * 1.6;
        return {
          position: [Math.cos(angle) * radius, 7.5, Math.sin(angle) * radius],
          rotation: [Math.PI, (i * 0.6) % Math.PI, 0.12 * (i % 2 === 0 ? 1 : -1)],
          scale: 0.8 + (i % 4) * 0.22,
          phase: i * 1.3,
        };
      }),
    [count]
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * quality.animationSpeed;
    groupRef.current.children.forEach((child, index) => {
      // Slow independent flicker, like dust catching a moving light.
      const flicker = 0.16 + Math.sin(t * 0.7 + shafts[index].phase) * 0.06;
      child.material.opacity = Math.max(0.04, flicker);
    });
  });

  if (count === 0) return null;

  return (
    <group ref={groupRef}>
      {shafts.map((shaft, index) => (
        <mesh
          key={index}
          position={shaft.position}
          rotation={shaft.rotation}
          scale={[shaft.scale, 1, shaft.scale]}
        >
          <coneGeometry args={[2.2, 15, 14, 1, true]} />
          <meshBasicMaterial
            color="#ffb066"
            transparent
            opacity={0.16}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Drifting motes. One InstancedMesh, positions advanced on the CPU but only
 *  a few hundred instances, which is far cheaper than a shader for this count. */
const Motes = ({ count }) => {
  const meshRef = useRef();
  const quality = useQuality();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const motes = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 26,
        y: Math.random() * 12,
        z: (Math.random() - 0.5) * 22,
        speed: 0.16 + Math.random() * 0.4,
        drift: (Math.random() - 0.5) * 0.35,
        scale: 0.012 + Math.random() * 0.03,
      })),
    [count]
  );

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const step = delta * quality.animationSpeed;
    const t = state.clock.elapsedTime * quality.animationSpeed;

    motes.forEach((mote, index) => {
      mote.y += mote.speed * step;
      // Recycle at the top rather than allocating new motes.
      if (mote.y > 12) mote.y = -1;
      dummy.position.set(mote.x + Math.sin(t * 0.3 + index) * mote.drift, mote.y, mote.z);
      dummy.scale.setScalar(mote.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#ffd9a8" transparent opacity={0.55} depthWrite={false} />
    </instancedMesh>
  );
};

/** Back wall of angled panels — the hangar the podium sits in. */
const Backdrop = () => {
  const meshRef = useRef();
  const quality = useQuality();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const panels = useMemo(() => {
    const items = [];
    const columns = 14;
    for (let i = 0; i < columns; i += 1) {
      const angle = (i / columns) * Math.PI * 1.35 - Math.PI * 0.68;
      items.push({
        position: [Math.sin(angle) * 15, 4 + ((i * 37) % 5) * 0.7, Math.cos(angle) * -15],
        rotation: [0, -angle + Math.PI, 0],
        scale: [2.1, 5 + ((i * 53) % 4) * 1.4, 0.25],
      });
    }
    return items;
  }, []);

  React.useLayoutEffect(() => {
    if (!meshRef.current) return;
    panels.forEach((panel, index) => {
      dummy.position.set(...panel.position);
      dummy.rotation.set(...panel.rotation);
      dummy.scale.set(...panel.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(index, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [panels, dummy]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, panels.length]}
      castShadow={quality.shadows}
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#0d1017" roughness={0.65} metalness={0.6} />
    </instancedMesh>
  );
};

/**
 * Camera rig.
 *
 * Eases toward the framing the current route asked for, with a small
 * pointer-driven offset on top so the shot always has a little life. Both are
 * applied in useFrame against the live camera — never through React state.
 */
const Rig = ({ focus }) => {
  const { camera } = useThree();
  const quality = useQuality();
  const target = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const framing = FRAMINGS[focus] || FRAMINGS.home;
    const pointer = getPointer();
    const ease = Math.min(1, delta * 1.6);

    desired.set(
      framing.position[0] + pointer.x * 1.4,
      framing.position[1] - pointer.y * 0.8,
      framing.position[2]
    );
    camera.position.lerp(desired, ease);

    target.set(...framing.target);
    camera.lookAt(target);

    // Very slight roll keeps handheld energy without inducing motion sickness.
    camera.rotation.z = Math.sin(state.clock.elapsedTime * 0.25 * quality.animationSpeed) * 0.006;
  });

  return null;
};

const LobbyScene = ({ focus = 'home' }) => {
  const quality = useQuality();

  const shaftCount = quality.ambientEffects ? Math.round(7 * Math.min(1.4, quality.particles)) : 0;
  const moteCount = Math.round(
    (quality.tier === 'low' ? 60 : quality.tier === 'medium' ? 160 : 320) * quality.particles
  );

  return (
    <>
      <color attach="background" args={['#070911']} />
      <fog attach="fog" args={['#070911', 14, 44]} />

      <Rig focus={focus} />

      <ambientLight intensity={0.18} color="#4a5a86" />
      {/* Key light from above the podium — the menu's hero light. */}
      <spotLight
        position={[0, 12, 3]}
        angle={0.55}
        penumbra={0.85}
        intensity={quality.tier === 'low' ? 400 : 900}
        color="#ffd0a0"
        castShadow={quality.shadows}
        shadow-mapSize={[quality.shadowMapSize || 512, quality.shadowMapSize || 512]}
        shadow-bias={-0.0006}
      />
      {/* Cold rim from behind separates the podium from the backdrop. */}
      <directionalLight position={[-8, 6, -10]} intensity={1.4} color="#4d8dff" />
      <pointLight position={[6, 2, 6]} intensity={90} distance={30} color="#ff7a1a" />

      <Backdrop />
      <Podium />
      <Shafts count={shaftCount} />
      <Motes count={moteCount} />

      {/* Floor. Kept simple and dark; the podium is the subject. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#080a11" roughness={0.5} metalness={0.7} />
      </mesh>
    </>
  );
};

export default LobbyScene;
