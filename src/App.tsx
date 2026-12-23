import { useEffect, useRef, useState } from 'react';
import {
  buildShareUrl,
  DEFAULT_LETTER_CONTENT,
  isSafeAudioUrl,
  loadInitialLetterContent,
  STORAGE_KEY,
  type LetterContent,
} from './content/letterConfig';
import { NightSkyBackdrop } from './components/NightSkyBackdrop';
import { MusicToggle } from './components/MusicToggle';
import { EnvelopeCover } from './components/EnvelopeCover';
import { LetterExperience } from './components/LetterExperience';
import { PersonalizeDrawer } from './components/PersonalizeDrawer';
import { romanticPiano } from './utils/romanticAudio';

export default function App() {
  const [{ content: initialContent }] = useState(() => loadInitialLetterContent());
  const [content, setContent] = useState<LetterContent>(initialContent);
  const [view, setView] = useState<'cover' | 'letter'>('cover');
  const [coverSessionKey, setCoverSessionKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isPersonalizeOpen, setIsPersonalizeOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasCustomAudio = isSafeAudioUrl(content.audioUrl);

  useEffect(() => {
    const audioEl = audioRef.current;

    if (!isMusicPlaying) {
      romanticPiano.stop();
      if (audioEl) {
        audioEl.pause();
      }
      return;
    }

    if (hasCustomAudio && audioEl) {
      romanticPiano.stop();
      audioEl.volume = 0.56;
      void audioEl.play().catch(() => {
        romanticPiano.start();
      });
    } else {
      if (audioEl) {
        audioEl.pause();
      }
      romanticPiano.start();
    }
  }, [isMusicPlaying, hasCustomAudio, content.audioUrl]);

  useEffect(() => {
    return () => {
      romanticPiano.dispose();
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const loaded = loadInitialLetterContent();
      setContent(loaded.content);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const triggerBurst = () => {
    setBurstKey((prev) => prev + 1);
  };

  const handleSaveContent = (next: LetterContent) => {
    setContent(next);
    try {
      const storable: LetterContent = {
        ...next,
        audioUrl: next.audioUrl.startsWith('blob:') ? '' : next.audioUrl,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storable));
    } catch {
      // Ignorar si almacenamiento local está restringido
    }
  };

  const handleResetContent = () => {
    setContent(DEFAULT_LETTER_CONTENT);
    try {
      localStorage.removeItem(STORAGE_KEY);
      if (window.location.hash.includes('sofi=')) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      // Ignorar
    }
  };

  const handleCopyShareLink = async (source: LetterContent = content): Promise<boolean> => {
    const shareUrl = buildShareUrl(source);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
        return true;
      }
    } catch {
      // Fallback manual debajo
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };

  const handleReplayEnvelope = () => {
    setView('cover');
    setCoverSessionKey((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-hidden bg-[#160207] text-[#faf4ec]">
      {/* Integración preparada para pista autorizada de Dream Girl — Crisaunt (sin autoplay) */}
      {hasCustomAudio && (
        <audio
          ref={audioRef}
          src={content.audioUrl}
          loop
          preload="none"
          onError={() => {
            if (isMusicPlaying) {
              romanticPiano.start();
            }
          }}
        />
      )}

      {/* Fondo carmesí editorial con estrellas titilantes y pétalos cayendo */}
      <NightSkyBackdrop
        burstKey={burstKey}
        intensity={view === 'cover' ? 'cover' : 'letter'}
      />

      {/* Reproductor musical discreto: Dream Girl — Crisaunt */}
      <MusicToggle
        title={content.songTitle}
        artist={content.songArtist}
        isPlaying={isMusicPlaying}
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
        hasCustomAudio={hasCustomAudio}
      />

      {/* Portada o Carta desplegada */}
      {view === 'cover' ? (
        <EnvelopeCover
          key={coverSessionKey}
          nickname={content.nickname}
          subtitle={content.coverSubtitle}
          buttonLabel={content.coverButtonLabel}
          onOpened={() => setView('letter')}
          onOpenBurst={triggerBurst}
          onOpenPersonalize={() => setIsPersonalizeOpen(true)}
        />
      ) : (
        <LetterExperience
          content={content}
          onReplayEnvelope={handleReplayEnvelope}
          onOpenPersonalize={() => setIsPersonalizeOpen(true)}
          onCopyShareLink={() => handleCopyShareLink(content)}
          onCelebrationBurst={triggerBurst}
        />
      )}

      {/* Panel discreto para personalizar y compartir */}
      <PersonalizeDrawer
        open={isPersonalizeOpen}
        initialContent={content}
        onClose={() => setIsPersonalizeOpen(false)}
        onSave={handleSaveContent}
        onCopyLink={handleCopyShareLink}
        onReset={handleResetContent}
      />
    </div>
  );
}
