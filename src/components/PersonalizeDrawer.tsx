import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { X, Check, Copy, RotateCcw, Music } from 'lucide-react';
import {
  DEFAULT_LETTER_CONTENT,
  DEFAULT_PANELS,
  isSafeAudioUrl,
  type LetterContent,
} from '../content/letterConfig';

interface PersonalizeDrawerProps {
  open: boolean;
  initialContent: LetterContent;
  onClose: () => void;
  onSave: (next: LetterContent) => void;
  onCopyLink: (next: LetterContent) => Promise<boolean>;
  onReset: () => void;
}

export function PersonalizeDrawer({
  open,
  initialContent,
  onClose,
  onSave,
  onCopyLink,
  onReset,
}: PersonalizeDrawerProps) {
  const [draft, setDraft] = useState<LetterContent>(initialContent);
  const [localAudioName, setLocalAudioName] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (open) {
      setDraft(initialContent);
      setFeedback('');
    }
  }, [open, initialContent]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const sanitizeDraft = (): LetterContent => ({
    ...draft,
    recipientName: draft.recipientName.trim() || DEFAULT_LETTER_CONTENT.recipientName,
    nickname: draft.nickname.trim() || DEFAULT_LETTER_CONTENT.nickname,
    coverSubtitle: draft.coverSubtitle.trim() || DEFAULT_LETTER_CONTENT.coverSubtitle,
    panels: DEFAULT_PANELS.map((panel, idx) => ({
      ...panel,
      text: draft.panels[idx]?.text?.trim() || panel.text,
    })),
    postscript: draft.postscript.trim() || DEFAULT_LETTER_CONTENT.postscript,
    finalStarMessage:
      draft.finalStarMessage.trim() || DEFAULT_LETTER_CONTENT.finalStarMessage,
    audioUrl: draft.audioUrl.trim() && isSafeAudioUrl(draft.audioUrl) ? draft.audioUrl.trim() : '',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(sanitizeDraft());
    setFeedback('Cambios guardados en esta carta.');
    window.setTimeout(() => {
      onClose();
    }, 520);
  };

  const handleCopy = async () => {
    const cleaned = sanitizeDraft();
    onSave(cleaned);
    const ok = await onCopyLink(cleaned);
    setFeedback(
      ok
        ? 'Enlace copiado. Ya puedes compartirlo con Sofi.'
        : 'No se pudo copiar automáticamente el enlace.',
    );
  };

  const handleAudioFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setFeedback('Selecciona un archivo de audio válido (.mp3, .m4a, .ogg).');
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    setLocalAudioName(file.name);
    setDraft((prev) => ({ ...prev, audioUrl: blobUrl }));
    setFeedback(`Pista cargada para probar en esta sesión: ${file.name}`);
  };

  const updatePanelText = (index: number, value: string) => {
    setDraft((prev) => {
      const nextPanels = [...prev.panels];
      nextPanels[index] = {
        ...nextPanels[index],
        text: value,
      };
      return { ...prev, panels: nextPanels };
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalize-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90svh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-[#d2b173]/38 bg-[#1f040a] text-[#faf4ec] shadow-[0_30px_90px_rgba(0,0,0,0.9)] sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-[#d2b173]/22 px-6 py-4">
          <div>
            <h2 id="personalize-title" className="font-display text-2xl italic font-medium text-[#faf4ec]">
              Editar carta desplegable
            </h2>
            <p className="font-display text-sm text-[#f2cdd3]/65">
              Ajusta cada panel de papel, la posdata o el audio antes de compartir
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de edición"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#f2cdd3]/75 transition-colors hover:bg-white/5 hover:text-[#ebd29f]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col space-y-5 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="field-nick" className="block font-display text-sm tracking-wide text-[#ebd29f]">
                Nombre en portada
              </label>
              <input
                id="field-nick"
                type="text"
                value={draft.nickname}
                onChange={(e) => setDraft((prev) => ({ ...prev, nickname: e.target.value }))}
                className="mt-1.5 w-full rounded-[6px] border border-[#d2b173]/32 bg-[#130206]/85 px-4 py-2 font-display text-lg text-[#faf4ec] focus:border-[#ebd29f]"
              />
            </div>

            <div>
              <label htmlFor="field-name" className="block font-display text-sm tracking-wide text-[#ebd29f]">
                Nombre en encabezado
              </label>
              <input
                id="field-name"
                type="text"
                value={draft.recipientName}
                onChange={(e) => setDraft((prev) => ({ ...prev, recipientName: e.target.value }))}
                className="mt-1.5 w-full rounded-[6px] border border-[#d2b173]/32 bg-[#130206]/85 px-4 py-2 font-display text-lg text-[#faf4ec] focus:border-[#ebd29f]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="field-subtitle" className="block font-display text-sm tracking-wide text-[#ebd29f]">
              Frase de portada
            </label>
            <input
              id="field-subtitle"
              type="text"
              value={draft.coverSubtitle}
              onChange={(e) => setDraft((prev) => ({ ...prev, coverSubtitle: e.target.value }))}
              className="mt-1.5 w-full rounded-[6px] border border-[#d2b173]/32 bg-[#130206]/85 px-4 py-2 font-display text-base italic text-[#faf4ec] focus:border-[#ebd29f]"
            />
          </div>

          {/* 4 paneles desplegables */}
          <div className="space-y-4">
            {draft.panels.map((panel, idx) => (
              <div key={panel.id}>
                <label
                  htmlFor={`field-${panel.id}`}
                  className="block font-display text-sm tracking-wide text-[#ebd29f]"
                >
                  Panel {idx + 1} de {draft.panels.length}
                </label>
                <textarea
                  id={`field-${panel.id}`}
                  rows={idx === 0 || idx === 3 ? 3 : 4}
                  value={panel.text}
                  onChange={(e) => updatePanelText(idx, e.target.value)}
                  className="mt-1.5 w-full rounded-[6px] border border-[#d2b173]/32 bg-[#130206]/85 px-4 py-2.5 font-display text-[16px] leading-relaxed text-[#faf4ec] focus:border-[#ebd29f]"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="field-postscript" className="block font-display text-sm tracking-wide text-[#ebd29f]">
              Posdata
            </label>
            <textarea
              id="field-postscript"
              rows={2}
              value={draft.postscript}
              onChange={(e) => setDraft((prev) => ({ ...prev, postscript: e.target.value }))}
              className="mt-1.5 w-full rounded-[6px] border border-[#d2b173]/32 bg-[#130206]/85 px-4 py-2 font-display text-base italic leading-relaxed text-[#faf4ec] focus:border-[#ebd29f]"
            />
          </div>

          <div>
            <label htmlFor="field-star-final" className="block font-display text-sm tracking-wide text-[#ebd29f]">
              Mensaje de la estrella dorada final
            </label>
            <textarea
              id="field-star-final"
              rows={2}
              value={draft.finalStarMessage}
              onChange={(e) => setDraft((prev) => ({ ...prev, finalStarMessage: e.target.value }))}
              className="mt-1.5 w-full rounded-[6px] border border-[#d2b173]/32 bg-[#130206]/85 px-4 py-2 font-display text-base italic leading-relaxed text-[#faf4ec] focus:border-[#ebd29f]"
            />
          </div>

          {/* Audio Dream Girl — Crisaunt */}
          <div className="space-y-2.5 rounded-[6px] border border-[#d2b173]/24 bg-[#140207]/75 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm text-[#ebd29f]">
                <Music className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-display italic">Dream Girl — Crisaunt</span>
              </div>
              <label className="flex min-h-[36px] cursor-pointer items-center whitespace-nowrap rounded-full border border-[#d2b173]/35 px-3 py-1.5 font-display text-xs text-[#ebd29f] transition-colors hover:border-[#ebd29f] hover:bg-white/5">
                Probar archivo
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioFileChange}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              type="url"
              value={draft.audioUrl.startsWith('blob:') ? '' : draft.audioUrl}
              onChange={(e) => {
                setLocalAudioName('');
                setDraft((prev) => ({ ...prev, audioUrl: e.target.value }));
              }}
              placeholder="URL de audio autorizado (.mp3 / .m4a)"
              aria-label="URL de audio autorizado para Dream Girl"
              className="w-full rounded-[6px] border border-[#d2b173]/28 bg-[#0f0105]/85 px-3.5 py-2 font-display text-sm text-[#faf4ec] placeholder:text-[#f2cdd3]/30 focus:border-[#ebd29f]"
            />
            <p className="font-display text-xs text-[#f2cdd3]/55">
              {localAudioName
                ? `Pista local en prueba: ${localAudioName}`
                : draft.audioUrl
                  ? 'Se reproducirá tu pista personalizada al pulsar Play.'
                  : 'Sin archivo cargado: suena una melodía suave de piano y se muestran enlaces directos a Spotify, YouTube y Apple Music.'}
            </p>
          </div>

          {feedback && (
            <p className="flex items-center gap-2 font-display text-sm text-[#ebd29f]">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{feedback}</span>
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-[#d2b173]/22 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => {
                onReset();
                setLocalAudioName('');
                setDraft(DEFAULT_LETTER_CONTENT);
                setFeedback('Texto restablecido a la versión original.');
              }}
              className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 px-3 font-display text-sm text-[#f2cdd3]/60 transition-colors hover:text-[#faf4ec]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restablecer</span>
            </button>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleCopy}
                className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#d2b173]/48 px-5 py-2 font-display text-[15px] text-[#ebd29f] transition-colors hover:border-[#ebd29f] hover:bg-white/5"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar enlace</span>
              </button>
              <button
                type="submit"
                className="flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-[#8c122e] px-6 py-2 font-display text-[15px] text-[#faf4ec] transition-colors hover:bg-[#a81b39]"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
