import React, { useEffect, useMemo } from 'react';
import { useQuality } from '../../context/PremiumContext';

/**
 * The network assembling itself: nodes appear, then edges connect them.
 *
 * Positions and edge geometry are computed once with a fixed layout so the
 * sequence is identical every time rather than reshuffling per mount.
 */
const Loader = ({ onDone }) => {
  const quality = useQuality();
  const skip = quality.reducedMotion;

  const { nodes, edges } = useMemo(() => {
    const count = 9;
    const pts = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const r = i % 3 === 0 ? 22 : 40;
      return {
        x: 50 + Math.cos(angle) * r,
        y: 50 + Math.sin(angle) * r,
        delay: i * 0.11,
      };
    });

    // Link each node to the next and to the one two ahead — enough crossing
    // to read as a network rather than a ring.
    const links = [];
    pts.forEach((a, i) => {
      [(i + 1) % count, (i + 2) % count].forEach((j) => {
        const b = pts[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        links.push({
          left: `${a.x}%`,
          top: `${a.y}%`,
          width: `${Math.hypot(dx, dy)}%`,
          angle: (Math.atan2(dy, dx) * 180) / Math.PI,
          delay: 1.05 + i * 0.07,
        });
      });
    });

    return { nodes: pts, edges: links };
  }, []);

  useEffect(() => {
    if (skip) {
      onDone();
      return undefined;
    }
    const timer = setTimeout(onDone, 3100);
    return () => clearTimeout(timer);
  }, [onDone, skip]);

  if (skip) return null;

  return (
    <div className="nu-boot" role="status" aria-live="polite">
      <div className="nu-boot__net" aria-hidden="true">
        {edges.map((edge, i) => (
          <span
            key={`e${i}`}
            className="nu-boot__edge"
            style={{
              left: edge.left,
              top: edge.top,
              width: edge.width,
              '--nu-angle': `${edge.angle}deg`,
              animationDelay: `${edge.delay}s`,
            }}
          />
        ))}
        {nodes.map((node, i) => (
          <span
            key={`n${i}`}
            className="nu-boot__node"
            style={{
              left: `calc(${node.x}% - 0.325rem)`,
              top: `calc(${node.y}% - 0.325rem)`,
              animationDelay: `${node.delay}s`,
            }}
          />
        ))}
      </div>
      <p className="nu-boot__label">Initialising weights</p>
    </div>
  );
};

export default Loader;
