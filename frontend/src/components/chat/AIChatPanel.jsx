import React, { useState, useEffect, useRef } from 'react';
import { X, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { api } from '@/api/client';

async function getWeatherContext() {
  try {
    const data = await api.getWeather();
    const main = data.main || {};
    const clouds = data.clouds || {};
    const rain = data.rain || {};
    const weatherCond = data.weather?.[0] || {};
    return {
      temp: Math.round(main.temp ?? 0),
      feelsLike: Math.round(main.feels_like ?? main.temp ?? 0),
      humidity: main.humidity ?? '--',
      wind: Math.round(main.wind?.speed ?? 0),
      clouds: clouds.all ?? 0,
      rain: rain['1h'] ?? rain['3h'] ?? 0,
      condition: weatherCond.main ?? 'unknown',
    };
  } catch {
    return null;
  }
}

function localReply(text, weather, lang) {
  const t = text.toLowerCase();
  const isSw = lang === 'sw';

  if (!weather) {
    return isSw
      ? 'Samahani, siwezi kupata hali ya hewa kwa sasa. Jaribu tena baadaye.'
      : 'Sorry, I cannot access weather data right now. Please try again later.';
  }

  if (t.includes('battery') || t.includes('betri') || t.includes('last') || t.includes('night') || t.includes('leo') || t.includes('itaisha')) {
    const clouds = weather.clouds;
    const factor = clouds < 30 ? 1 : clouds < 70 ? 0.85 : 0.6;
    const hours = Math.round(18 * factor);
    return isSw
      ? `Kwa hali ya hewa ya sasa (${weather.condition}, ${weather.clouds}% mawingu), betri inaweza kudumu takriban masaa ${hours}. Usitumie vifaa vinavyotumia nguvu nyingi usiku.`
      : `Based on current weather (${weather.condition}, ${weather.clouds}% clouds), your battery should last about ${hours} hours. Avoid high-drain appliances overnight.`;
  }

  if (t.includes('save') || t.includes('punguza') || t.includes('energy') || t.includes('nishati') || t.includes('tips') || t.includes('vidokezo')) {
    const tips = isSw
      ? ['Zima vifaa usipotumia — hii inaongeza muda wa betri.', 'Punga vifaa vya jua wakati wa mawingu mengi.', 'Rutubisha betri kwa kujaza kabla ya kufika 20%.', 'Weka programu ya kupunguza matumizi ya usiku.']
      : ['Turn off appliances when idle — this extends battery life.', 'Shift heavy loads to sunny hours when generation is high.', 'Keep battery above 20% to avoid deep discharge damage.', 'Use timers for night-time loads to minimize drainage.'];
    return tips.join(' ');
  }

  if (t.includes('solar') || t.includes('jua') || t.includes('forecast') || t.includes('utabiri') || t.includes('tomorrow') || t.includes('kesho')) {
    if (weather.rain > 0.5) {
      return isSw
        ? `Kuna mvua inatarajiwa. Uzalishaji wa jua utapungua. Hakikisha betri imewekwa vizuri leo.`
        : `Rain is expected. Solar generation will drop. Make sure your battery is well charged today.`;
    }
    if (weather.clouds < 30) {
      return isSw
        ? `Hali ya hewa inaonekana nzuri. Uzalishaji wa jua utaweza kufikia kiwango cha kilele. Tumia vifaa vya kuzidisha usiku.`
        : `Weather looks clear. Solar generation should reach peak levels. Use this window to run heavy appliances and top up the battery.`;
    }
    return isSw
      ? `Uzalishaji wa jua utaweza kuwa wa kati kutokana na mawingu. Tumia vifaa muhimu tu.`
      : `Solar generation may be moderate due to cloud cover. Prioritize essential appliances today.`;
  }

  return isSw
    ? 'Ninaweza kukusaidia kuhusu hali ya betri, jinsi ya kuhifadhi nishati, na utabiri wa jua. Uliza maombi yoyote kuhusu mfumo wako wa nishati.'
    : 'I can help with battery status, energy-saving tips, and solar forecasts. Ask me anything about your solar system.';
}

export default function AIChatPanel({ lang = 'en', onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [serviceDown, setServiceDown] = useState(false);
  const [weatherCtx, setWeatherCtx] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    getWeatherContext().then(setWeatherCtx);
  }, []);

  const quickActions = lang === 'sw' ? [
    { label: 'Hali ya betri?', prompt: 'Je, hali ya betri yangu ni ipi?' },
    { label: 'Kupunguza matumizi?', prompt: 'Napenda kupunguza matumizi ya nishati.' },
    { label: 'Utabiri wa jua?', prompt: 'Utabiri wa uzalishaji wa jua ni?' },
    { label: 'Vidokezo vya matengenezo?', prompt: 'Vidokezo gani vya matengenezo?' },
  ] : [
    { label: 'Battery status?', prompt: 'What is my battery status?' },
    { label: 'How to save energy?', prompt: 'How can I save more energy?' },
    { label: 'Solar forecast?', prompt: 'What is the solar forecast?' },
    { label: 'Maintenance tips?', prompt: 'What are maintenance tips?' },
  ];

  const followUpQuestions = lang === 'sw' ? [
    'Je, betri yangu itaisha leo?',
    'Ninaweza kupunguza matumizi gani?',
    'Vidokezo vya jua vya kesho?',
  ] : [
    'Will my battery last tonight?',
    'What can I do to save energy?',
    'Any solar tips for tomorrow?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (prompt = null) => {
    const messageText = prompt || input;
    if (!messageText?.trim()) return;
    if (serviceDown) return;

    const userMsg = { id: Date.now(), role: 'user', text: messageText };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const weather = await getWeatherContext();
      if (weather) setWeatherCtx(weather);

      const response = await api.aiChat([
        {
          role: 'system',
          content: `You are SolarSense AI, an expert solar energy advisor for Kenya. Use this live weather context when relevant: ${weather ? `${weather.temp}°C, ${weather.condition}, ${weather.clouds}% clouds, ${weather.rain}mm rain` : 'Weather unavailable'}. Give practical advice about solar panels, batteries, and energy optimization. Keep responses concise and helpful. Respond in the same language the user writes in.`,
        },
        { role: 'user', content: messageText },
      ]);

      const data = await response;
      if (data?.error) {
        throw new Error(data.error);
      }
      const reply = data?.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
      const botMsg = { id: Date.now() + 1, role: 'assistant', text: reply };
      setMessages((m) => [...m, botMsg]);
    } catch {
      const fallback = localReply(messageText, weatherCtx, lang);
      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        text: fallback,
      };
      setMessages((m) => [...m, botMsg]);
      setServiceDown(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-6 w-96 h-[500px] bg-white dark:bg-slate-800 rounded-lg shadow-xl dark:shadow-slate-900/50 z-50 flex flex-col" role="dialog" aria-label="AI Chat Panel">
      <div className="flex items-center justify-between p-3 border-b dark:border-slate-700">
        <h3 className="font-semibold text-orange-600 speak-on-hover">SolarSense AI</h3>
        <button onClick={onClose} aria-label={lang === 'sw' ? 'Funga chat' : 'Close chat'} className="speak-on-hover"><X size={18} /></button>
      </div>

      <div className="flex-1 overflow-auto p-2 space-y-2">
        {messages.length === 0 && !loading && (
          <div className="flex flex-wrap gap-2 p-2">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => handleSend(action.prompt)}
                className="text-xs px-3 py-1 bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 rounded-full hover:bg-orange-200 dark:hover:bg-orange-900/60 speak-on-hover"
                aria-label={action.label}
                disabled={serviceDown}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === 'user' ? 'bg-orange-500 dark:bg-orange-600 text-white' : 'bg-gray-100 dark:bg-slate-700'}`}>
              <ReactMarkdown>{msg.text}</ReactMarkdown>
            </div>
            {msg.role === 'assistant' && messages.indexOf(msg) === messages.length - 1 && !loading && (
              <div className="flex flex-wrap gap-1 mt-2 max-w-[80%]">
                {followUpQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(q)}
                    className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 speak-on-hover"
                    aria-label={q}
                    disabled={serviceDown}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-slate-700 p-2 rounded">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t dark:border-slate-700">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={lang === 'sw' ? 'Uliza kuhusu nishati ya jua...' : 'Ask about solar energy...'}
            className="flex-1 border dark:border-slate-600 rounded px-3 py-2 text-sm speak-on-hover bg-white dark:bg-slate-800"
            aria-label={lang === 'sw' ? 'Ingiza ujumbe' : 'Chat input'}
            disabled={serviceDown}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim() || serviceDown}
            className="bg-orange-500 dark:bg-orange-600 text-white px-3 rounded hover:bg-orange-600 disabled:opacity-50 speak-on-hover"
            aria-label={lang === 'sw' ? 'Tuma ujumbe' : 'Send message'}
          >
            <Send size={16} />
          </button>
        </div>
        {serviceDown && (
          <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1.5 text-center">
            {lang === 'sw' ? 'Huduma ya AI haipatikani kwa sasa. Unaweza kuuliza maswali ya msingi bila mtandao.' : 'AI assistant is currently unavailable. You can still ask basic questions offline.'}
          </p>
        )}
      </div>
    </div>
  );
}
