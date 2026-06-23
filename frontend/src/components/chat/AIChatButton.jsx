import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import AIChatPanel from './AIChatPanel';

export default function AIChatButton({ lang = 'en' }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 bg-orange-500 p-3 rounded-full shadow-lg z-40 speak-on-hover"
        aria-label="Open AI Assistant"
      >
        <MessageCircle size={24} className="text-white" />
      </button>
      {open && <AIChatPanel lang={lang} onClose={() => setOpen(false)} />}
    </>
  );
}
