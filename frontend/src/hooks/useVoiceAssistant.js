import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/api/client';

export function useVoiceAssistant(lang = 'en') {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const recognitionRef = useRef(null);
  const supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'sw' ? 'sw-KE' : 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript.toLowerCase();
      setTranscript(text);
      handleVoiceCommand(text);
    };

    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognitionRef.current = recognition;
  }, [lang]);

  const handleVoiceCommand = useCallback(async (text) => {
    if (text.includes('go to dashboard') || text.includes('nenda dashibodi') || text.includes('home')) {
      navigate('/');
      const msg = lang === 'sw' ? 'Inaelekea dashibodi' : 'Going to dashboard';
      setResponse(msg);
      speak(msg);
    } else if (text.includes('go to analytics') || text.includes('nenda uchambuzi')) {
      navigate('/analytics');
      const msg = lang === 'sw' ? 'Inafungua uchambuzi' : 'Opening analytics';
      setResponse(msg);
      speak(msg);
    } else if (text.includes('go to reports') || text.includes('nenda ripoti')) {
      navigate('/reports');
      const msg = lang === 'sw' ? 'Inafungua ripoti' : 'Opening reports';
      setResponse(msg);
      speak(msg);
    } else if (text.includes('go to alerts') || text.includes('nenda tahadhari')) {
      navigate('/alerts');
      const msg = lang === 'sw' ? 'Inafungua tahadhari' : 'Opening alerts';
      setResponse(msg);
      speak(msg);
    } else if (text.includes('go to settings') || text.includes('nenda mipangilio')) {
      navigate('/settings');
      const msg = lang === 'sw' ? 'Inafungua mipangilio' : 'Opening settings';
      setResponse(msg);
      speak(msg);
    } else if (text.includes('battery status') || text.includes('hali ya betri')) {
      try {
        const battery = await api.getBattery();
        const latest = battery?.[0];
        const msg = latest
          ? lang === 'sw'
            ? `Betri yako ni ${latest.charge_level}%. Itaisha baada ya masaa ${(latest.charge_level / 100 * 24).toFixed(1)}.`
            : `Your battery is at ${latest.charge_level}%. Estimated remaining: ${(latest.charge_level / 100 * 24).toFixed(1)} hours.`
          : lang === 'sw'
            ? 'Hakuna data ya betri'
            : 'No battery data available';
        setResponse(msg);
        speak(msg);
      } catch {
        const msg = lang === 'sw' ? 'Imeshindwa kupata data ya betri' : 'Failed to get battery data';
        setResponse(msg);
        speak(msg);
      }
    } else if (text.includes('energy status') || text.includes('hali ya nishati') || text.includes('energy usage')) {
      try {
        const energy = await api.getEnergy();
        const latest = energy?.[0];
        const msg = latest
          ? lang === 'sw'
            ? `Leo umejenga ${latest.consumption_kwh}kWh na kuzalisha ${latest.solar_generation_kwh}kWh.`
            : `Today's consumption: ${latest.consumption_kwh}kWh, Solar generated: ${latest.solar_generation_kwh}kWh.`
          : lang === 'sw'
            ? 'Hakuna data ya nishati'
            : 'No energy data available';
        setResponse(msg);
        speak(msg);
      } catch {
        const msg = lang === 'sw' ? 'Imeshindwa kupata data ya nishati' : 'Failed to get energy data';
        setResponse(msg);
        speak(msg);
      }
    } else if (text.includes('help') || text.includes('msaada')) {
      const msg = lang === 'sw'
        ? 'Amri zinazouziweka: Nenda dashibodi, Nenda uchambuzi, Hali ya betri, Hali ya nishati'
        : 'Commands: Go to dashboard, Go to analytics, Battery status, Energy status';
      setResponse(msg);
      speak(msg);
    } else {
      const msg = lang === 'sw'
        ? 'Amri haielezi. Jaribu: nenda dashibodi au hali ya betri.'
        : 'Command not recognized. Try: go to dashboard or battery status';
      setResponse(msg);
      speak(msg);
    }
  }, [navigate, lang]);

  const speak = useCallback((text, voiceLang) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = (voiceLang || lang) === 'sw' ? 'sw-KE' : 'en-US';
    utterance.rate = 1.1;
    utterance.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, [lang]);

  const startListening = useCallback(() => {
    const r = recognitionRef.current;
    if (r && !isListening) {
      try {
        r.start();
        setIsListening(true);
        setTranscript('');
      } catch (e) {
        console.error('Voice recognition start failed:', e);
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    const r = recognitionRef.current;
    if (r && isListening) {
      r.stop();
      setIsListening(false);
    }
  }, [isListening]);

  return { isListening, transcript, response, startListening, stopListening, speak, supported };
}