import { useEffect, useRef, useState } from 'react';
import { GENERATED_ASSETS } from '../content/letterConfig';

interface EnvelopeCoverProps {
  nickname: string;
  subtitle: string;
  buttonLabel: string;
  onOpened: () => void;
  onOpenBurst: () => void;
  onOpenPersonalize: () => void;
}

type EnvelopePhase = 'closed' | 'unsealing' | 'opening' | 'rising';

export function EnvelopeCover({
  nickname,
  subtitle,
  buttonLabel,
  onOpened,
  onOpenBurst,
  onOpenPersonalize,
}: EnvelopeCoverProps) {
  const [phase, setPhase] = useState<EnvelopePhase>('closed');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleOpenEnvelope = () => {
    if (phase === 'rising') {
      clearTimers();
      onOpened();
      return;
    }
    if (phase !== 'closed') {
      return;
    }

    setPhase('unsealing');
    onOpenBurst();

    timersRef.current.push(
      window.setTimeout(() => setPhase('opening'), 270),
      window.setTimeout(() => setPhase('rising'), 850),
      window.setTimeout(() => {
        onOpened();
      }, 1780),
    );
  };

  const isFlapOpen = phase === 'opening' || phase === 'rising';
  const isSealHidden = phase !== 'closed';
  const isLetterRising = phase === 'rising';

  return (
    <main className="relative z-10 flex min-h-[100svh] w-full flex-col items-center justify-center px-5 pt-12 pb-28 sm:px-8 sm:pt-14 sm:pb-24">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        {/* Rosa roja editorial con movimiento sutil */}
        <div
          aria-hidden="true"
          className="animate-rose-breathe pointer-events-none relative mb-3 h-28 w-24 sm:mb-4 sm:h-32 sm:w-28"
        >
          <img
            src={GENERATED_ASSETS.velvetRose}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain mix-blend-lighten opacity-95"
            style={{
              maskImage: 'radial-gradient(ellipse 72% 72% at 50% 45%, black 52%, transparent 98%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 72% 72% at 50% 45%, black 52%, transparent 98%)',
            }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        {/* Nombre de la destinataria y frase introductoria */}
        <h1
          className="font-display text-[clamp(2.8rem,9vw,4.6rem)] italic font-normal leading-[1.04] tracking-[0.015em] text-[#faf4ec]"
          style={{ textWrap: 'balance' }}
        >
          {nickname}
        </h1>

        <div className="my-4 flex items-center gap-3 text-[#d2b173]/75" aria-hidden="true">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#d2b173]/75 sm:w-20" />
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor">
            <path d="M8 0 L9.4 6.6 L16 8 L9.4 9.4 L8 16 L6.6 9.4 L0 8 L6.6 6.6 Z" />
          </svg>
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#d2b173]/75 sm:w-20" />
        </div>

        <p className="max-w-md font-display text-xl italic leading-relaxed text-[#f2cdd3] sm:text-[23px]">
          {subtitle}
        </p>

        {/* Sobre rojo vino con detalles dorados y sello de lacre */}
        <div className="envelope-stage relative mt-7 w-full max-w-[330px] sm:mt-9 sm:max-w-[430px]">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-7 left-[7%] right-[7%] h-10 rounded-full bg-black/72 blur-2xl transition-opacity duration-700 ${
              isLetterRising ? 'opacity-85' : 'opacity-65'
            }`}
          />

          <button
            type="button"
            onClick={handleOpenEnvelope}
            aria-label={`${buttonLabel} — abrir el sobre para ${nickname}`}
            className="group relative block aspect-[1.48/1] w-full cursor-pointer rounded-[6px] text-left transition-transform duration-200 active:scale-[0.99] focus-visible:outline-[#ebd29f]"
          >
            {/* Interior del sobre */}
            <div className="envelope-crimson absolute inset-0 rounded-[6px] border border-[#d2b173]/45 shadow-[0_30px_80px_-16px_rgba(0,0,0,0.92)]">
              <div className="absolute inset-2 rounded-[4px] border border-[#d2b173]/18" />
            </div>

            {/* Hoja plegada marfil asomándose al abrirse */}
            <div
              className="envelope-letter-sheet stationery-paper absolute inset-x-[6%] bottom-[6%] h-[86%] overflow-hidden rounded-[4px] border border-[#d2b173]/55 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.55)]"
              style={{
                zIndex: isFlapOpen ? 20 : 10,
                transform: isLetterRising
                  ? 'translate3d(0, -64%, 0) scale(1.02)'
                  : phase === 'opening'
                    ? 'translate3d(0, -16%, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: phase === 'closed' ? 0.96 : 1,
              }}
            >
              <div className="flex h-full flex-col items-center justify-start px-5 pt-5 text-center sm:px-8 sm:pt-7">
                <span className="font-display text-[11px] italic tracking-[0.2em] text-[#9e1432]/85">
                  Una carta para ti
                </span>
                <p className="mt-2 font-handwriting text-3xl leading-snug text-[#2a1015] sm:text-4xl">
                  {nickname}
                </p>
                {/* Pequeñas líneas de doblez insinuadas en la hoja */}
                <div className="mt-4 w-full max-w-[200px] border-t border-[#8a5848]/22 pt-3 opacity-35" aria-hidden="true">
                  <div className="flex flex-col gap-2">
                    <span className="h-[1px] w-full bg-[#6b0b21]" />
                    <span className="h-[1px] w-[78%] self-center bg-[#6b0b21]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Solapas frontales */}
            <svg
              viewBox="0 0 430 290"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full rounded-[6px]"
              style={{ zIndex: 25 }}
            >
              <defs>
                <linearGradient id="leftWineFlap" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#5c0a1d" />
                  <stop offset="100%" stopColor="#370511" />
                </linearGradient>
                <linearGradient id="rightWineFlap" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#54081a" />
                  <stop offset="100%" stopColor="#32040f" />
                </linearGradient>
                <linearGradient id="bottomWineFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#6f0d24" />
                  <stop offset="100%" stopColor="#3e0614" />
                </linearGradient>
              </defs>

              <polygon points="0,0 218,154 0,290" fill="url(#leftWineFlap)" />
              <polygon points="430,0 212,154 430,290" fill="url(#rightWineFlap)" />
              <polygon points="0,290 215,134 430,290" fill="url(#bottomWineFlap)" />

              <polyline
                points="0,290 215,134 430,290"
                fill="none"
                stroke="#d2b173"
                strokeOpacity="0.44"
                strokeWidth="1.05"
              />
              <line
                x1="0"
                y1="0"
                x2="188"
                y2="132"
                stroke="#d2b173"
                strokeOpacity="0.18"
                strokeWidth="0.8"
              />
              <line
                x1="430"
                y1="0"
                x2="242"
                y2="132"
                stroke="#d2b173"
                strokeOpacity="0.18"
                strokeWidth="0.8"
              />
            </svg>

            {/* Solapa superior abrible */}
            <div
              className={`envelope-flap-top pointer-events-none absolute inset-x-0 top-0 h-[58%] ${
                isFlapOpen ? 'is-open' : ''
              }`}
              style={{ zIndex: isFlapOpen ? 12 : 30 }}
            >
              <svg
                viewBox="0 0 430 168"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="h-full w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.48)]"
              >
                <defs>
                  <linearGradient id="topWineFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#7a0e28" />
                    <stop offset="100%" stopColor="#460615" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 430,0 215,164" fill="url(#topWineFlap)" />
                <polyline
                  points="8,3 215,158 422,3"
                  fill="none"
                  stroke="#d2b173"
                  strokeOpacity="0.56"
                  strokeWidth="1.15"
                />
              </svg>
            </div>

            {/* Sello de lacre real */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute left-1/2 top-[53%] h-[68px] w-[68px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-400 sm:h-[78px] sm:w-[78px] ${
                isSealHidden
                  ? 'scale-90 opacity-0 -translate-y-[74%]'
                  : 'opacity-100 group-hover:scale-[1.07]'
              }`}
              style={{ zIndex: 35 }}
            >
              <div className="relative h-full w-full overflow-hidden rounded-full border border-[#ebd29f]/58 bg-[#480616] shadow-[0_12px_26px_rgba(0,0,0,0.72),0_0_24px_rgba(210,177,115,0.28)]">
                <img
                  src={GENERATED_ASSETS.waxSeal}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.18] object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            </div>
          </button>
        </div>

        {/* Botón principal para abrir el sobre */}
        <div className="mt-9 flex flex-col items-center gap-3 text-center sm:mt-11">
          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="min-h-[50px] cursor-pointer rounded-full border border-[#ebd29f]/58 bg-gradient-to-b from-[#6f0c24] to-[#460717] px-9 py-3 font-display text-[19px] italic tracking-[0.03em] text-[#faf4ec] shadow-[0_14px_38px_-12px_rgba(158,20,50,0.7)] transition-all duration-200 hover:border-[#ebd29f] hover:from-[#89102d] hover:to-[#5a091d] active:scale-[0.98]"
          >
            {phase === 'closed' ? buttonLabel : 'Desplegando tu carta...'}
          </button>

          <button
            type="button"
            onClick={onOpenPersonalize}
            className="min-h-[40px] cursor-pointer font-display text-[13px] tracking-[0.12em] text-[#f2cdd3]/48 underline decoration-[#d2b173]/28 underline-offset-4 transition-colors duration-200 hover:text-[#ebd29f] hover:decoration-[#ebd29f]/60"
          >
            Editar texto
          </button>
        </div>
      </div>
    </main>
  );
}
