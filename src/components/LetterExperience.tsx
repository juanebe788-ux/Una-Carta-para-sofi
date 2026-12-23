import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  PenLine,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { GENERATED_ASSETS, type LetterContent } from '../content/letterConfig';

interface LetterExperienceProps {
  content: LetterContent;
  onReplayEnvelope: () => void;
  onOpenPersonalize: () => void;
  onCopyShareLink: () => Promise<boolean>;
  onCelebrationBurst: () => void;
}

function CornerGoldOrnament({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`pointer-events-none h-7 w-7 text-[#d2b173]/62 sm:h-9 sm:w-9 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M2 34 V6 Q2 2 6 2 H34" />
      <path d="M7 22 V10 Q7 7 10 7 H22" strokeOpacity="0.52" />
      <circle cx="11" cy="11" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RoseDividerMark() {
  return (
    <div className="my-6 flex items-center justify-center gap-3 text-[#9e1432]/55" aria-hidden="true">
      <span className="h-px w-10 bg-[#d2b173]/48 sm:w-14" />
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M12 2.5 C9.4 4.2, 8.6 7.4, 12 9.4 C15.4 7.4, 14.6 4.2, 12 2.5 Z" opacity="0.88" />
        <path d="M4.2 10.6 C6.5 9.1, 9.6 9.8, 10.8 12.6 C7.6 14.5, 4.9 13.5, 4.2 10.6 Z" opacity="0.72" />
        <path d="M19.8 10.6 C17.5 9.1, 14.4 9.8, 13.2 12.6 C16.4 14.5, 19.1 13.5, 19.8 10.6 Z" opacity="0.72" />
        <path d="M12 11.4 C10.4 14.1, 10.6 17.6, 12 21.5 C13.4 17.6, 13.6 14.1, 12 11.4 Z" opacity="0.55" />
      </svg>
      <span className="h-px w-10 bg-[#d2b173]/48 sm:w-14" />
    </div>
  );
}

export function LetterExperience({
  content,
  onReplayEnvelope,
  onOpenPersonalize,
  onCopyShareLink,
  onCelebrationBurst,
}: LetterExperienceProps) {
  const totalPanels = content.panels.length;
  const [unfoldedCount, setUnfoldedCount] = useState(1);
  const [starRevealed, setStarRevealed] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'error'>('idle');

  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const starRevealRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleUnfoldNext = (currentIndex: number) => {
    const nextCount = Math.min(totalPanels, currentIndex + 2);
    setUnfoldedCount(nextCount);
    if (nextCount === totalPanels) {
      onCelebrationBurst();
    }
    window.setTimeout(() => {
      const target = panelRefs.current[nextCount - 1];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 240);
  };

  const handleRefoldPrev = (targetCount: number) => {
    const safeCount = Math.max(1, targetCount);
    setUnfoldedCount(safeCount);
    if (safeCount < totalPanels) {
      setStarRevealed(false);
    }
    window.setTimeout(() => {
      const target = panelRefs.current[safeCount - 1];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 200);
  };

  const handleToggleFinalStar = () => {
    const next = !starRevealed;
    setStarRevealed(next);
    if (next) {
      onCelebrationBurst();
      window.setTimeout(() => {
        starRevealRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 180);
    }
  };

  const handleShare = async () => {
    const ok = await onCopyShareLink();
    setShareState(ok ? 'copied' : 'error');
    window.setTimeout(() => setShareState('idle'), 2800);
  };

  const remainingFolds = Math.max(0, totalPanels - unfoldedCount);
  const progressPercent = Math.round((unfoldedCount / totalPanels) * 100);

  return (
    <main className="relative z-10 w-full px-4 pt-10 pb-28 sm:px-8 sm:pt-14 sm:pb-32">
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        {/* Indicador discreto de progreso de lectura (pliegues abiertos) */}
        <div className="mb-6 flex w-full max-w-[700px] items-center justify-between gap-4 px-1">
          <p className="font-display text-lg italic text-[#f2cdd3]/92 sm:text-xl">
            Para {content.nickname}
          </p>
          <div className="flex items-center gap-3">
            <span className="font-display text-[13px] tracking-[0.08em] tabular-nums text-[#ebd29f]/85">
              Parte {unfoldedCount} de {totalPanels}
            </span>
            <div
              role="progressbar"
              aria-valuenow={unfoldedCount}
              aria-valuemin={1}
              aria-valuemax={totalPanels}
              aria-label="Progreso de lectura de la carta"
              className="h-[2px] w-20 overflow-hidden rounded-full bg-[#d2b173]/24 sm:w-28"
            >
              <div
                className="h-full bg-[#ebd29f] transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* UNA SOLA CARTA FÍSICA DESPLEGABLE (ACORDEÓN DE 4 PANELES CONECTADOS) */}
        <article
          aria-label="Carta desplegable de cumpleaños para Sofi"
          className="animate-rise-fade fold-perspective relative w-full max-w-[700px] overflow-hidden rounded-[6px] border border-[#d2b173]/52 bg-[#faf4ec] text-[#2a1015] shadow-[0_34px_95px_-22px_rgba(0,0,0,0.88)]"
        >
          {/* Detalle botánico superior en el primer doblez */}
          <div aria-hidden="true" className="accordion-panel-even pointer-events-none relative w-full overflow-hidden">
            <img
              src={GENERATED_ASSETS.botanicalSpray}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full object-cover object-top mix-blend-multiply opacity-95"
              style={{
                maxHeight: '195px',
                maskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <CornerGoldOrnament className="absolute left-3 top-3 sm:left-5 sm:top-5" />
            <CornerGoldOrnament className="absolute right-3 top-3 -scale-x-100 sm:right-5 sm:top-5" />
          </div>

          {/* Contenedor físico de paneles unidos por líneas de pliegue */}
          <div className="relative -mt-12 sm:-mt-16">
            {content.panels.map((panel, index) => {
              const isFirst = index === 0;
              const isLast = index === totalPanels - 1;
              const isUnfolded = index < unfoldedCount;
              const isActiveEdge = index === unfoldedCount - 1;
              const panelSurface = index % 2 === 0 ? 'accordion-panel-even' : 'accordion-panel-odd';
              const paragraphs = panel.text
                .split(/\n{2,}/)
                .map((p) => p.trim())
                .filter(Boolean);

              const panelBody = (
                <div
                  ref={(el) => {
                    panelRefs.current[index] = el;
                  }}
                  className={`relative ${panelSurface} px-7 sm:px-14 ${
                    isFirst ? 'pb-10 pt-2 sm:pb-12 sm:pt-4' : 'py-10 sm:py-12'
                  } ${isLast ? 'pb-14 sm:pb-16' : ''}`}
                >
                  {/* Encabezado sutil solo en el primer panel */}
                  {isFirst && (
                    <header className="mb-7 text-center sm:mb-8">
                      <p className="font-display text-[13px] italic tracking-[0.18em] text-[#9e1432]">
                        Feliz cumpleaños
                      </p>
                      <h1
                        className="mt-1 font-display text-[clamp(2.1rem,5.2vw,3.1rem)] italic font-medium leading-[1.08] text-[#3d0614]"
                        style={{ textWrap: 'balance' }}
                      >
                        {content.recipientName}
                      </h1>
                      <div className="mx-auto mt-4 h-px w-20 bg-[#d2b173]/55" aria-hidden="true" />
                    </header>
                  )}

                  {/* Número discreto del doblez */}
                  {!isFirst && (
                    <div className="mb-5 flex items-center justify-center" aria-hidden="true">
                      <span className="h-px w-8 bg-[#d2b173]/40" />
                      <span className="mx-3 font-display text-xs italic tracking-[0.18em] text-[#8c4352]/70">
                        {index + 1} / {totalPanels}
                      </span>
                      <span className="h-px w-8 bg-[#d2b173]/40" />
                    </div>
                  )}

                  {/* Texto del panel en escritura manuscrita legible */}
                  <div className="mx-auto max-w-[56ch] space-y-5 font-handwriting text-[25px] font-normal leading-[1.64] text-[#2a1015] sm:text-[28px] sm:leading-[1.68]">
                    {paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {/* Decoración floral suave en el tercer panel */}
                  {index === 2 && <RoseDividerMark />}

                  {/* Recuadro decorado de Posdata en el último panel */}
                  {isLast && (
                    <div className="mx-auto mt-9 max-w-[54ch] rounded-[6px] border border-[#d2b173]/55 bg-[#fbf4ee]/90 px-6 py-5 text-center shadow-[inset_0_0_0_3px_rgba(250,244,236,0.9),inset_0_0_0_4px_rgba(210,177,115,0.28)] sm:px-8 sm:py-6">
                      <p className="font-display text-[17px] italic leading-relaxed text-[#5c1626] sm:text-[19px]">
                        {content.postscript}
                      </p>
                    </div>
                  )}

                  {/* Controles integrados sobre la propia hoja en el borde activo */}
                  {isActiveEdge && (
                    <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-5">
                      {!isFirst && (
                        <button
                          type="button"
                          onClick={() => handleRefoldPrev(index)}
                          className="flex min-h-[44px] cursor-pointer items-center gap-1.5 px-4 font-display text-[15px] italic text-[#7a3f4a] transition-colors duration-200 hover:text-[#3d0614]"
                        >
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          <span>Doblez anterior</span>
                        </button>
                      )}

                      {!isLast && panel.nextButtonLabel && (
                        <button
                          type="button"
                          onClick={() => handleUnfoldNext(index)}
                          className="group flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#9e1432]/40 bg-[#460717] px-7 py-2.5 font-display text-[18px] italic tracking-[0.02em] text-[#faf4ec] shadow-[0_10px_26px_-10px_rgba(70,7,23,0.65)] transition-all duration-200 hover:border-[#d2b173]/80 hover:bg-[#640b21] active:scale-[0.98]"
                        >
                          <span>{panel.nextButtonLabel}</span>
                          <ChevronDown
                            className="h-4 w-4 text-[#ebd29f] transition-transform duration-200 group-hover:translate-y-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Esquineros inferiores cuando el último panel está desplegado */}
                  {isLast && (
                    <>
                      <CornerGoldOrnament className="absolute bottom-3 left-3 -scale-y-100 sm:bottom-5 sm:left-5" />
                      <CornerGoldOrnament className="absolute bottom-3 right-3 -scale-x-100 -scale-y-100 sm:bottom-5 sm:right-5" />
                    </>
                  )}
                </div>
              );

              if (isFirst) {
                return <div key={panel.id}>{panelBody}</div>;
              }

              return (
                <div
                  key={panel.id}
                  className={`fold-slot ${isUnfolded ? 'is-unfolded' : ''}`}
                  aria-hidden={!isUnfolded}
                >
                  <div className="fold-slot-inner">
                    <div className="fold-leaf relative">
                      {/* Pliegue físico que conecta ambos paneles */}
                      <div className="paper-crease" aria-hidden="true" />
                      {panelBody}
                      {/* Sombra dinámica de doblez que se desvanece al abrirse */}
                      <div
                        className="fold-leaf-shadow pointer-events-none absolute inset-0"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Capas inferiores de papel doblado aún pendientes por abrir */}
          {remainingFolds > 0 && (
            <div aria-hidden="true" className="relative bg-[#ede1d2]">
              {Array.from({ length: Math.min(remainingFolds, 3) }).map((_, i) => (
                <div
                  key={i}
                  className="folded-paper-stack border-t border-[#c9a98e]/45"
                  style={{
                    height: `${7 - i}px`,
                    opacity: 1 - i * 0.14,
                  }}
                />
              ))}
            </div>
          )}
        </article>

        {/* 6. SORPRESA FINAL: Estrella dorada interactiva cuando la carta está abierta */}
        {unfoldedCount === totalPanels && (
          <section
            aria-label="Sorpresa final"
            className="animate-rise-fade mt-12 flex w-full max-w-[620px] flex-col items-center text-center sm:mt-16"
          >
            <button
              type="button"
              onClick={handleToggleFinalStar}
              aria-expanded={starRevealed}
              aria-label={
                starRevealed
                  ? 'Ocultar mensaje final de la estrella'
                  : 'Tocar la estrella dorada para descubrir el mensaje final'
              }
              className="group flex cursor-pointer flex-col items-center gap-2.5 rounded-full px-5 py-3 transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97]"
            >
              <span className="relative flex h-[78px] w-[78px] items-center justify-center sm:h-[88px] sm:w-[88px]">
                <span
                  aria-hidden="true"
                  className="animate-star-halo pointer-events-none absolute -inset-1 rounded-full bg-[radial-gradient(circle,rgba(235,210,159,0.38)_0%,transparent_72%)]"
                />
                <svg
                  viewBox="0 0 64 64"
                  aria-hidden="true"
                  className={`relative h-14 w-14 text-[#ebd29f] transition-transform duration-500 sm:h-16 sm:w-16 ${
                    starRevealed ? 'rotate-45 scale-105' : 'group-hover:rotate-12'
                  }`}
                  fill="currentColor"
                >
                  <path d="M32 3 L37.4 25.2 L59 32 L37.4 38.8 L32 61 L26.6 38.8 L5 32 L26.6 25.2 Z" />
                  <path
                    d="M32 16 L34.6 28.4 L47 32 L34.6 35.6 L32 48 L29.4 35.6 L17 32 L29.4 28.4 Z"
                    fill="#faf4ec"
                    fillOpacity={starRevealed ? '0.92' : '0.62'}
                  />
                </svg>
              </span>
              <span className="font-display text-lg italic tracking-[0.03em] text-[#ebd29f] transition-colors group-hover:text-[#faf4ec] sm:text-xl">
                {starRevealed ? 'Un último deseo para ti' : 'Toca esta estrella...'}
              </span>
            </button>

            <div
              ref={starRevealRef}
              className={`grid w-full transition-all duration-700 ease-out ${
                starRevealed ? 'mt-6 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="mx-auto max-w-[540px] rounded-[8px] border border-[#d2b173]/44 bg-gradient-to-b from-[#460616]/92 to-[#1d030a]/95 px-7 py-9 text-center shadow-[0_24px_70px_-18px_rgba(0,0,0,0.85)] backdrop-blur-sm sm:px-10 sm:py-11">
                  <div aria-hidden="true" className="animate-rose-breathe mx-auto mb-5 h-20 w-40">
                    <img
                      src={GENERATED_ASSETS.rosesCluster}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain mix-blend-lighten opacity-95"
                      style={{
                        maskImage:
                          'radial-gradient(ellipse 76% 74% at 50% 50%, black 52%, transparent 98%)',
                        WebkitMaskImage:
                          'radial-gradient(ellipse 76% 74% at 50% 50%, black 52%, transparent 98%)',
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <p className="font-display text-[21px] italic leading-[1.6] text-[#faf4ec] sm:text-[24px]">
                    «{content.finalStarMessage}»
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Pie discreto con controles reales */}
        <footer className="mt-16 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#d2b173]/22 pt-8 text-[14px] text-[#f2cdd3]/70 sm:mt-20">
          <button
            type="button"
            onClick={onReplayEnvelope}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap transition-colors hover:text-[#ebd29f]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver al sobre</span>
          </button>

          {unfoldedCount > 1 && (
            <>
              <span aria-hidden="true" className="text-[#d2b173]/35">
                ·
              </span>
              <button
                type="button"
                onClick={() => handleRefoldPrev(1)}
                className="flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#ebd29f]"
              >
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replegar carta</span>
              </button>
            </>
          )}

          <span aria-hidden="true" className="text-[#d2b173]/35">
            ·
          </span>

          <button
            type="button"
            onClick={onOpenPersonalize}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap transition-colors hover:text-[#ebd29f]"
          >
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Editar</span>
          </button>

          <span aria-hidden="true" className="text-[#d2b173]/35">
            ·
          </span>

          <button
            type="button"
            onClick={handleShare}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap transition-colors hover:text-[#ebd29f]"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#ebd29f]" aria-hidden="true" />
                <span className="text-[#ebd29f]">Enlace copiado</span>
              </>
            ) : shareState === 'error' ? (
              <span>No se pudo copiar</span>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Compartir</span>
              </>
            )}
          </button>
        </footer>
      </div>
    </main>
  );
}
