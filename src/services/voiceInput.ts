export interface VoiceDictationSession {
  stop: () => void;
}

export function isVoiceDictationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startVoiceDictation(options: {
  language: 'ur' | 'en';
  onTranscript: (textChunk: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}): VoiceDictationSession | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, any>;
  const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

  if (!SpeechRec) {
    options.onError?.(
      options.language === 'ur'
        ? 'اس براؤزر میں وائس ٹائپنگ دستیاب نہیں ہے۔ براہ کرم Chrome یا Edge استعمال کریں۔'
        : 'Voice dictation is not supported in this browser. Please use Chrome or Edge.'
    );
    return null;
  }

  try {
    const recognition = new SpeechRec();
    recognition.lang = options.language === 'ur' ? 'ur-PK' : 'en-PK';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      let combined = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i]?.isFinal) {
          combined += `${event.results[i][0]?.transcript || ''} `;
        }
      }
      const clean = combined.trim();
      if (clean) {
        options.onTranscript(clean);
      }
    };

    recognition.onerror = (event: any) => {
      const code = event?.error || 'unknown';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        options.onError?.(
          options.language === 'ur'
            ? 'مائیکروفون کی اجازت نہیں دی گئی۔ براؤزر سیٹنگز میں مائیک فعال کریں۔'
            : 'Microphone permission denied. Please allow mic access in your browser.'
        );
      } else if (code !== 'aborted' && code !== 'no-speech') {
        options.onError?.(
          options.language === 'ur'
            ? `وائس ٹائپنگ میں مسئلہ پیش آیا (${code})۔`
            : `Voice dictation error (${code}).`
        );
      }
    };

    recognition.onend = () => {
      options.onEnd?.();
    };

    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    options.onError?.(
      options.language === 'ur'
        ? 'وائس ریکگنیشن شروع نہ ہو سکی۔'
        : 'Could not start voice dictation.'
    );
    return null;
  }
}
