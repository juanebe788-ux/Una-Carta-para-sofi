import { useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import { GENERATED_ASSETS, MUSIC_LINKS } from '../content/letterConfig';

interface MusicToggleProps {
  title: string;
  artist: string;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  hasCustomAudio: boolean;
}

export function MusicToggle({
  title,
  artist,
  isPlaying,
  onPlay,
  onPause,
  hasCustomAudio,
}: MusicToggleProps) {
  const [linksOpen, setLinksOpen] = useState(false);

  return (
    <aside
      aria-label="Reproductor de música"
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-24px)] max-w-[356px] -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-6 sm:w-auto sm:max-w-none sm:translate-x-0"
    >
      {/* Enlaces oficiales desplegables si se desea abrir la pista original */}
      {linksOpen && (
        <div className="mb-2 rounded-xl border border-[#d2b173]/30 bg-[#22040b]/95 px-4 py-3 text-left shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-md">
          <p className="font-display text-xs tracking-wide text-[#f2cdd3]/80">
            {hasCustomAudio
              ? 'Reproduciendo tu pista cargada. También puedes abrir:'
              : 'Escucha la canción original en tu plataforma:'}
          </p>
          <div className="mt-2.5 flex items-center gap-3 text-sm">
            <a
              href={MUSIC_LINKS.spotify}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[36px] items-center gap-1 whitespace-nowrap font-display text-[#ebd29f] underline decoration-[#d2b173]/35 underline-offset-4 transition-colors hover:text-[#faf4ec]"
            >
              Spotify
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span aria-hidden="true" className="text-[#d2b173]/35">
              ·
            </span>
            <a
              href={MUSIC_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[36px] items-center gap-1 whitespace-nowrap font-display text-[#ebd29f] underline decoration-[#d2b173]/35 underline-offset-4 transition-colors hover:text-[#faf4ec]"
            >
              YouTube
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span aria-hidden="true" className="text-[#d2b173]/35">
              ·
            </span>
            <a
              href={MUSIC_LINKS.appleMusic}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[36px] items-center gap-1 whitespace-nowrap font-display text-[#ebd29f] underline decoration-[#d2b173]/35 underline-offset-4 transition-colors hover:text-[#faf4ec]"
            >
              Apple Music
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Barra compacta tipo portada musical */}
      <div className="flex items-center gap-3 rounded-full border border-[#d2b173]/38 bg-[#22040b]/86 py-1.5 pl-2 pr-2.5 shadow-[0_14px_40px_-8px_rgba(0,0,0,0.75)] backdrop-blur-md">
        {/* Miniatura circular estilo vinilo / portada */}
        <div
          aria-hidden="true"
          className={`relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#d2b173]/45 bg-[#3d0614] ${
            isPlaying ? 'animate-slow-spin' : ''
          }`}
        >
          <img
            src={GENERATED_ASSETS.velvetRose}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-125 object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d2b173]/70 bg-[#190308]" />
        </div>

        {/* Título y artista */}
        <div className="min-w-0 flex-1 pr-1 sm:min-w-[128px]">
          <div className="flex items-center gap-2">
            <p className="truncate font-display text-[15px] italic font-medium leading-tight text-[#faf4ec]">
              {title}
            </p>
            {isPlaying && (
              <span
                className="flex h-3 shrink-0 items-end gap-[2px]"
                aria-label="Reproduciendo"
              >
                <span className="h-3 w-[2px] rounded-full bg-[#ebd29f] animate-sound-bar" style={{ animationDelay: '0s' }} />
                <span className="h-2 w-[2px] rounded-full bg-[#ebd29f] animate-sound-bar" style={{ animationDelay: '0.22s' }} />
                <span className="h-3 w-[2px] rounded-full bg-[#ebd29f] animate-sound-bar" style={{ animationDelay: '0.44s' }} />
              </span>
            )}
          </div>
          <p className="truncate font-display text-xs tracking-wide text-[#f2cdd3]/72">
            {artist}
          </p>
        </div>

        {/* Botón oficial externo discreto */}
        <button
          type="button"
          onClick={() => setLinksOpen((prev) => !prev)}
          aria-expanded={linksOpen}
          aria-label="Abrir enlace oficial de la canción"
          title="Escuchar pista original"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#f2cdd3]/70 transition-colors hover:bg-white/5 hover:text-[#ebd29f]"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Botón explícito de Play / Pause */}
        {isPlaying ? (
          <button
            type="button"
            onClick={onPause}
            aria-label={`Pausar ${title} de ${artist}`}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#ebd29f]/55 bg-[#7a0e26] text-[#faf4ec] transition-all duration-200 hover:bg-[#9e1432] active:scale-95"
          >
            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onPlay}
            aria-label={`Reproducir ${title} de ${artist}`}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#ebd29f]/55 bg-[#5a0b1d] text-[#faf4ec] transition-all duration-200 hover:bg-[#8c122e] active:scale-95"
          >
            <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );
}
