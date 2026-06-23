import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';

export default function VoiceAssistantButton({ lang = 'en' }) {
  const [open, setOpen] = useState(false);
  const micBtnRef = useRef(null);
  const openBtnRef = useRef(null);

  const { isListening, transcript, response, supported, startListening, stopListening } =
    useVoiceAssistant(lang);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey && e.key === 'v') {
        e.preventDefault();
        setOpen(o => !o);
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
        openBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => micBtnRef.current?.focus(), 150);
    }
  }, [open]);

  if (!supported) return null;

  const toggleLabel = lang === 'sw'
    ? `Msaidizi wa Sauti${open ? ' - Fungua' : ' - Funga'}. Bonyeza Alt+V`
    : `Voice Assistant${open ? ' - Open' : ' - Closed'}. Press Alt+V`;

  const micLabel = isListening
    ? (lang === 'sw' ? 'Simama kusikiliza' : 'Stop listening')
    : (lang === 'sw' ? 'Anza kusikiliza' : 'Start listening — press Space or Enter');

  return (
    <>
      <button
        ref={openBtnRef}
        onClick={() => setOpen(o => !o)}
        aria-label={toggleLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={lang === 'sw' ? 'Msaidizi wa Sauti (Alt+V)' : 'Voice Assistant (Alt+V)'}
        className="fixed bottom-24 right-5 z-40 w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500 focus-visible:ring-offset-2 transition-colors speak-on-hover border-2 border-orange-500"
      >
        <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center">
          <Volume2 className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <span className="sr-only">{toggleLabel}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'sw' ? 'Msaidizi wa Sauti' : 'Voice Assistant'}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-44 right-5 z-40 w-80 bg-card border-2 border-orange-500/40 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-orange-500/10 border-b border-border">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                <span className="font-heading font-semibold text-sm speak-on-hover" id="va-title">
                  {lang === 'sw' ? 'Msaidizi wa Sauti' : 'Voice Assistant'}
                </span>
              </div>
              <button
                onClick={() => { setOpen(false); openBtnRef.current?.focus(); }}
                aria-label={lang === 'sw' ? 'Funga msaidizi wa sauti' : 'Close voice assistant'}
                className="text-muted-foreground hover:text-foreground rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 p-1 speak-on-hover"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <p className="text-xs text-muted-foreground bg-muted rounded px-2 py-1 text-center speak-on-hover" aria-live="polite">
                {lang === 'sw'
                  ? '⌨️ Tumia Alt+V kufungua/kufunga · Space/Enter kurekodi'
                  : '⌨️ Alt+V to open/close · Space or Enter to record'}
              </p>

              <div className="flex flex-col items-center gap-3">
                <button
                  ref={micBtnRef}
                  onClick={isListening ? stopListening : startListening}
                  aria-label={micLabel}
                  aria-pressed={isListening}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg
                    focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2
                    ${isListening
                      ? 'bg-red-500 text-white animate-pulse focus-visible:ring-red-500'
                      : 'bg-orange-500 text-white hover:bg-orange-600 focus-visible:ring-orange-500'
                    }`}
                >
                  {isListening
                    ? <MicOff className="w-9 h-9" aria-hidden="true" />
                    : <Mic className="w-9 h-9" aria-hidden="true" />
                  }
                  <span className="sr-only">{micLabel}</span>
                </button>

                <p
                  className={`text-sm font-semibold text-center ${isListening ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}
                  aria-live="assertive"
                  aria-atomic="true"
                >
                  {isListening
                    ? (lang === 'sw' ? '🔴 Sikiliza... Sema amri yako' : '🔴 Listening... Say your command')
                    : (lang === 'sw' ? 'Bonyeza ili kuanza' : 'Press to start')}
                </p>
              </div>

              <div aria-live="polite" aria-atomic="true" aria-relevant="additions text" className="space-y-2">
                {transcript && (
                  <div className="bg-muted rounded-lg px-3 py-2 border border-border">
                    <p className="text-xs text-muted-foreground mb-1 font-semibold speak-on-hover">
                      {lang === 'sw' ? 'Ulisema:' : 'You said:'}
                    </p>
                    <p className="text-sm font-medium speak-on-hover">"{transcript}"</p>
                  </div>
                )}

                {response && (
                  <div className="bg-orange-500/10 border-2 border-orange-500/30 rounded-lg px-3 py-2">
                    <p className="text-xs text-orange-700 dark:text-orange-300 mb-1 font-semibold speak-on-hover">
                      {lang === 'sw' ? 'Jibu:' : 'Response:'}
                    </p>
                    <p className="text-sm font-medium speak-on-hover">{response}</p>
                  </div>
                )}
              </div>

              <div className="border-t border-border pt-3">
                <p className="text-xs font-semibold text-foreground mb-2 speak-on-hover">
                  {lang === 'sw' ? 'Amri zinazoungwa mkono:' : 'Supported commands:'}
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 list-none speak-on-hover" role="list" aria-label={lang === 'sw' ? 'Orodha ya amri' : 'Command list'}>
                  {(lang === 'sw' ? [
                    '"Hali ya betri"',
                    '"Nenda dashibodi"',
                    '"Fungua uchambuzi"',
                    '"Onyesha ripoti"',
                    '"Nenda tahadhari"',
                    '"Msaada"',
                  ] : [
                    '"Battery status"',
                    '"Go to dashboard"',
                    '"Open analytics"',
                    '"Show reports"',
                    '"Go to alerts"',
                    '"Help"',
                  ]).map((cmd) => (
                    <li key={cmd} className="flex items-center gap-1">
                      <span aria-hidden="true">•</span>
                      <span>{cmd}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
