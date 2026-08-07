import React from 'react';
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { useQuality } from '../context/PremiumContext';

/**
 * Shared post-processing stack.
 *
 * Post-processing is the first thing that should go on a weak GPU: it is a
 * full-screen pass per effect, so the cost scales with resolution rather than
 * scene complexity and it hits integrated graphics hardest. The whole composer
 * is skipped — not just individual effects — when quality says so, because an
 * EffectComposer with no enabled passes still costs a render target copy.
 *
 * `multisampling={0}` matters: the composer's own MSAA is expensive and
 * redundant once bloom is blurring the result anyway.
 */
const Effects = ({
  bloomIntensity = 0.9,
  bloomThreshold = 0.55,
  bloomSmoothing = 0.4,
  chromatic = 0,
  noise = 0,
  vignette = 0,
}) => {
  const quality = useQuality();

  if (!quality.postprocessing || quality.reducedMotion) return null;

  const wantsBloom = quality.bloom && bloomIntensity > 0;
  const wantsChromatic = chromatic > 0 && quality.tier !== 'low';
  const wantsNoise = noise > 0 && quality.tier !== 'low';
  const wantsVignette = vignette > 0;

  if (!wantsBloom && !wantsChromatic && !wantsNoise && !wantsVignette) return null;

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {wantsBloom ? (
        <Bloom
          intensity={bloomIntensity}
          luminanceThreshold={bloomThreshold}
          luminanceSmoothing={bloomSmoothing}
          mipmapBlur
          // Half-res bloom on medium is visually near-identical and much cheaper.
          resolutionScale={quality.tier === 'ultra' ? 1 : 0.5}
        />
      ) : null}
      {wantsChromatic ? (
        <ChromaticAberration
          offset={[chromatic * 0.001, chromatic * 0.001]}
          blendFunction={BlendFunction.NORMAL}
        />
      ) : null}
      {wantsNoise ? <Noise opacity={noise} blendFunction={BlendFunction.OVERLAY} /> : null}
      {wantsVignette ? <Vignette eskil={false} offset={0.25} darkness={vignette} /> : null}
    </EffectComposer>
  );
};

export default Effects;
