import { useMemo, type CSSProperties } from 'react';
import { GENERATED_ASSETS } from '../content/letterConfig';

interface NightSkyBackdropProps {
  burstKey: number;
  intensity?: 'cover' | 'letter';
}

interface StarSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  color: string;
  isCross: boolean;
}

interface PetalSpec {
  id: number;
  left: string;
  width: number;
  delay: string;
  duration: string;
  sway: string;
  opacity: number;
  color: string;
}

interface BurstPetalSpec {
  id: number;
  left: string;
  top: string;
  width: number;
  dx: string;
  dy: string;
  rot: string;
  duration: string;
  color: string;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const PETAL_COLORS = ['#9e1432', '#b81d3d', '#6b0b21', '#cf2b4e', '#520819'];

export function NightSkyBackdrop({ burstKey, intensity = 'cover' }: NightSkyBackdropProps) {
  const stars = useMemo<StarSpec[]>(() => {
    const count = 52;
    return Array.from({ length: count }, (_, idx) => {
      const r1 = seededRandom(idx + 3);
      const r2 = seededRandom(idx + 47);
      const r3 = seededRandom(idx + 97);
      const r4 = seededRandom(idx + 149);
      const isCross = idx % 8 === 0;
      const color =
        idx % 3 === 0 ? '#ebd29f' : idx % 5 === 0 ? '#f2cdd3' : '#faf4ec';
      return {
        id: idx,
        left: `${(r1 * 96 + 2).toFixed(2)}%`,
        top: `${(r2 * 94 + 2).toFixed(2)}%`,
        size: isCross ? 7 + r3 * 4.5 : 1.4 + r3 * 2.1,
        delay: `${(r4 * 5.8).toFixed(2)}s`,
        duration: `${(3.2 + r3 * 4.2).toFixed(2)}s`,
        color,
        isCross,
      };
    });
  }, []);

  const petals = useMemo<PetalSpec[]>(() => {
    const count = intensity === 'cover' ? 13 : 9;
    return Array.from({ length: count }, (_, idx) => {
      const r1 = seededRandom(idx + 211);
      const r2 = seededRandom(idx + 271);
      const r3 = seededRandom(idx + 317);
      const r4 = seededRandom(idx + 373);
      return {
        id: idx,
        left: `${(r1 * 94 + 3).toFixed(2)}%`,
        width: 11 + Math.round(r2 * 10),
        delay: `${(r3 * 13).toFixed(2)}s`,
        duration: `${(13 + r4 * 10).toFixed(2)}s`,
        sway: `${Math.round((r1 - 0.5) * 96 + (idx % 2 === 0 ? 34 : -34))}px`,
        opacity: intensity === 'cover' ? 0.48 + r2 * 0.34 : 0.3 + r2 * 0.24,
        color: PETAL_COLORS[idx % PETAL_COLORS.length],
      };
    });
  }, [intensity]);

  const burstPetals = useMemo<BurstPetalSpec[]>(() => {
    if (burstKey === 0) return [];
    return Array.from({ length: 18 }, (_, idx) => {
      const r1 = seededRandom(burstKey * 37 + idx + 11);
      const r2 = seededRandom(burstKey * 53 + idx + 29);
      const r3 = seededRandom(burstKey * 71 + idx + 47);
      return {
        id: idx,
        left: `${(16 + r1 * 68).toFixed(1)}%`,
        top: `${(14 + r2 * 40).toFixed(1)}%`,
        width: 12 + Math.round(r3 * 9),
        dx: `${Math.round((r1 - 0.5) * 280)}px`,
        dy: `${Math.round(180 + r2 * 280)}px`,
        rot: `${Math.round((r3 - 0.5) * 440 + 180)}deg`,
        duration: `${(2.8 + r2 * 1.9).toFixed(2)}s`,
        color: PETAL_COLORS[idx % PETAL_COLORS.length],
      };
    });
  }, [burstKey]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Fondo editorial carmesí intenso inspirado en portada musical */}
      <img
        src={GENERATED_ASSETS.crimsonBackdrop}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-95"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />

      {/* Capas de profundidad en rojo carmesí, vino y burdeos */}
      <div
        className="absolute inset-0"
        style={{
          background:
            intensity === 'cover'
              ? 'radial-gradient(ellipse 80% 65% at 50% 34%, rgba(158, 20, 50, 0.36) 0%, rgba(61, 6, 20, 0.45) 55%, rgba(18, 2, 7, 0.88) 100%)'
              : 'radial-gradient(ellipse 85% 70% at 50% 25%, rgba(122, 14, 38, 0.3) 0%, rgba(44, 5, 14, 0.58) 58%, rgba(16, 2, 7, 0.92) 100%)',
        }}
      />

      {/* Estrellas luminosas titilando */}
      {stars.map((star) => {
        const style = {
          left: star.left,
          top: star.top,
          '--twinkle-delay': star.delay,
          '--twinkle-duration': star.duration,
        } as CSSProperties;

        if (star.isCross) {
          return (
            <svg
              key={star.id}
              viewBox="0 0 16 16"
              width={star.size}
              height={star.size}
              style={style}
              className="absolute animate-twinkle"
              fill={star.color}
            >
              <path d="M8 0 L9.2 6.8 L16 8 L9.2 9.2 L8 16 L6.8 9.2 L0 8 L6.8 6.8 Z" />
            </svg>
          );
        }

        return (
          <span
            key={star.id}
            style={{
              ...style,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
            }}
            className="absolute rounded-full animate-twinkle"
          />
        );
      })}

      {/* Pétalos rojos flotando suavemente */}
      {petals.map((petal) => (
        <svg
          key={`${intensity}-${petal.id}`}
          viewBox="0 0 24 28"
          width={petal.width}
          height={Math.round(petal.width * 1.15)}
          style={
            {
              left: petal.left,
              top: '-40px',
              '--petal-delay': petal.delay,
              '--petal-duration': petal.duration,
              '--petal-sway': petal.sway,
              '--petal-opacity': petal.opacity,
            } as CSSProperties
          }
          className="absolute animate-petal"
        >
          <path
            d="M12 1 C6 3, 1 9, 2 17 C3 23, 8 27, 13 26 C18 25, 22 20, 22 13 C22 7, 18 2, 12 1 Z"
            fill={petal.color}
          />
          <path
            d="M12 3 C9 8, 9 16, 13 24"
            stroke="rgba(242, 205, 211, 0.2)"
            strokeWidth="0.9"
            fill="none"
          />
        </svg>
      ))}

      {/* Lluvia delicada de pétalos al abrir el sobre o desplegar la dedicatoria final */}
      {burstPetals.map((petal) => (
        <svg
          key={`${burstKey}-${petal.id}`}
          viewBox="0 0 24 28"
          width={petal.width}
          height={Math.round(petal.width * 1.15)}
          style={
            {
              left: petal.left,
              top: petal.top,
              '--burst-x': petal.dx,
              '--burst-y': petal.dy,
              '--burst-rot': petal.rot,
              '--burst-duration': petal.duration,
            } as CSSProperties
          }
          className="absolute animate-petal-burst"
        >
          <path
            d="M12 1 C6 3, 1 9, 2 17 C3 23, 8 27, 13 26 C18 25, 22 20, 22 13 C22 7, 18 2, 12 1 Z"
            fill={petal.color}
          />
        </svg>
      ))}
    </div>
  );
}
