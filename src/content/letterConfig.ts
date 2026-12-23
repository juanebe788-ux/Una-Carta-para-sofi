export interface LetterPanel {
  id: string;
  text: string;
  nextButtonLabel?: string;
}

export interface LetterContent {
  recipientName: string;
  nickname: string;
  coverSubtitle: string;
  coverButtonLabel: string;
  panels: LetterPanel[];
  postscript: string;
  finalStarMessage: string;
  songTitle: string;
  songArtist: string;
  /**
   * Enlace directo a un archivo de audio autorizado (.mp3 / .m4a) de "Dream Girl" — Crisaunt.
   * Si se deja vacío, el reproductor usa una melodía instrumental suave generada localmente
   * y mantiene enlaces rápidos para escuchar la canción original en Spotify y YouTube.
   */
  audioUrl: string;
}

export const GENERATED_ASSETS = {
  crimsonBackdrop: '/src/assets/images/crimson_album_backdrop_1798002936281.jpg',
  rosesCluster: '/src/assets/images/crimson_roses_cluster_1798002936295.jpg',
  velvetRose: '/src/assets/images/velvet_red_rose_1798002152202.jpg',
  waxSeal: '/src/assets/images/rose_wax_seal_1798002152426.jpg',
  botanicalSpray: '/src/assets/images/botanical_rose_spray_1798002152657.jpg',
  skyBackdrop: '/src/assets/images/nocturnal_sky_backdrop_1798002152071.jpg',
} as const;

export const MUSIC_LINKS = {
  spotify: 'https://open.spotify.com/search/Dream%20Girl%20Crisaunt',
  youtube: 'https://music.youtube.com/search?q=Dream+Girl+Crisaunt',
  appleMusic: 'https://music.apple.com/search?term=Dream%20Girl%20Crisaunt',
} as const;

export const DEFAULT_PANELS: LetterPanel[] = [
  {
    id: 'panel-1',
    text: 'A pesar de que nos conocemos desde hace poco tiempo, lograste robarte mi atención en menos días que cualquier otra persona, y creo que eso se debe a algo. Quizás sea tu forma tan genuina de ser, tu sencillez o esa manera tan educada y bonita con la que me hablas.',
    nextButtonLabel: 'Seguir leyendo',
  },
  {
    id: 'panel-2',
    text: 'Y pensar que tú me ganaste esta pequeña carrera de conquistar mi atención... Jajaja.\n\nTe pido un poquito de paciencia, corazón. No quiero ir a máxima velocidad y después no saber cómo frenar. No es que no quiera avanzar, simplemente quiero disfrutar el camino y dejar que las cosas sucedan a su tiempo. Quizás sea el miedo a que algo salga mal o simplemente las ganas de hacer las cosas bien.',
    nextButtonLabel: 'Quiero seguir leyendo',
  },
  {
    id: 'panel-3',
    text: 'Y aunque llevemos poquito tiempo conociéndonos, no quería dejar pasar tu cumpleaños sin hacerte un detalle. Si nadie se ha tomado el tiempo de celebrar tus 15 como mereces, al menos quiero que esta pequeña carta te recuerde que hay alguien que hoy se alegra de que estés cumpliendo un año más.\n\nEres una niña maravillosa y espero que nunca dejes de ser esa persona tan genuina que me llamó la atención desde el principio.',
    nextButtonLabel: 'Una última parte...',
  },
  {
    id: 'panel-4',
    text: 'Y recuerda que, con esta carta, oficialmente te hago un pequeño espacio en mi vida. Espero que sea el comienzo de algo bonito.\n\nTe quiero mucho. ❤️',
  },
];

export const DEFAULT_LETTER_CONTENT: LetterContent = {
  recipientName: 'Sofía',
  nickname: 'Sofi',
  coverSubtitle: 'Para alguien que merece un detalle especial',
  coverButtonLabel: 'Abrir mi sorpresa',
  panels: DEFAULT_PANELS,
  postscript:
    'Posdata: Perdón por la tardanza de un día. Jajaja. Pero dicen que los detalles bonitos no tienen fecha de vencimiento.',
  finalStarMessage:
    'Y por si no te lo había dicho suficiente... me alegra que nuestros caminos se hayan cruzado. Feliz cumpleaños, Sofi. 🌹',
  songTitle: 'Dream Girl',
  songArtist: 'Crisaunt',
  audioUrl: '',
};

export const STORAGE_KEY = 'carta-sofi-accordion-v3';

interface SharePayload {
  n?: string;
  k?: string;
  cs?: string;
  p?: string[];
  pd?: string;
  fs?: string;
  a?: string;
}

function base64UrlEncode(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(input: string): string | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function isSafeAudioUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('blob:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildShareUrl(content: LetterContent): string {
  const payload: SharePayload = {
    n: content.recipientName,
    k: content.nickname,
    cs: content.coverSubtitle,
    p: content.panels.map((panel) => panel.text),
    pd: content.postscript,
    fs: content.finalStarMessage,
  };

  if (content.audioUrl && !content.audioUrl.startsWith('blob:') && isSafeAudioUrl(content.audioUrl)) {
    payload.a = content.audioUrl.trim();
  }

  const encoded = base64UrlEncode(JSON.stringify(payload));
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#sofi=${encoded}`;
}

function mergePanels(texts?: string[]): LetterPanel[] {
  if (!Array.isArray(texts) || texts.length === 0) {
    return DEFAULT_PANELS;
  }
  return DEFAULT_PANELS.map((panel, idx) => ({
    ...panel,
    text: typeof texts[idx] === 'string' && texts[idx].trim() ? texts[idx] : panel.text,
  }));
}

export function loadInitialLetterContent(): { content: LetterContent; fromShareLink: boolean } {
  const hash = window.location.hash;
  if (hash.includes('sofi=')) {
    const match = hash.match(/sofi=([^&]+)/);
    if (match?.[1]) {
      const decoded = base64UrlDecode(match[1]);
      if (decoded) {
        try {
          const parsed = JSON.parse(decoded) as SharePayload;
          return {
            fromShareLink: true,
            content: {
              ...DEFAULT_LETTER_CONTENT,
              recipientName:
                typeof parsed.n === 'string' && parsed.n.trim() ? parsed.n : DEFAULT_LETTER_CONTENT.recipientName,
              nickname:
                typeof parsed.k === 'string' && parsed.k.trim() ? parsed.k : DEFAULT_LETTER_CONTENT.nickname,
              coverSubtitle:
                typeof parsed.cs === 'string' && parsed.cs.trim()
                  ? parsed.cs
                  : DEFAULT_LETTER_CONTENT.coverSubtitle,
              panels: mergePanels(parsed.p),
              postscript:
                typeof parsed.pd === 'string' && parsed.pd.trim()
                  ? parsed.pd
                  : DEFAULT_LETTER_CONTENT.postscript,
              finalStarMessage:
                typeof parsed.fs === 'string' && parsed.fs.trim()
                  ? parsed.fs
                  : DEFAULT_LETTER_CONTENT.finalStarMessage,
              audioUrl: typeof parsed.a === 'string' && isSafeAudioUrl(parsed.a) ? parsed.a : '',
            },
          };
        } catch {
          // Continuar al fallback
        }
      }
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LetterContent>;
      return {
        fromShareLink: false,
        content: {
          ...DEFAULT_LETTER_CONTENT,
          recipientName: parsed.recipientName?.trim() || DEFAULT_LETTER_CONTENT.recipientName,
          nickname: parsed.nickname?.trim() || DEFAULT_LETTER_CONTENT.nickname,
          coverSubtitle: parsed.coverSubtitle?.trim() || DEFAULT_LETTER_CONTENT.coverSubtitle,
          panels:
            Array.isArray(parsed.panels) && parsed.panels.length > 0
              ? DEFAULT_PANELS.map((panel, idx) => ({
                  ...panel,
                  text: parsed.panels?.[idx]?.text?.trim() || panel.text,
                }))
              : DEFAULT_PANELS,
          postscript: parsed.postscript?.trim() || DEFAULT_LETTER_CONTENT.postscript,
          finalStarMessage:
            parsed.finalStarMessage?.trim() || DEFAULT_LETTER_CONTENT.finalStarMessage,
          audioUrl:
            parsed.audioUrl && isSafeAudioUrl(parsed.audioUrl) && !parsed.audioUrl.startsWith('blob:')
              ? parsed.audioUrl
              : '',
        },
      };
    }
  } catch {
    // Ignorar errores de almacenamiento
  }

  return { fromShareLink: false, content: DEFAULT_LETTER_CONTENT };
}
