import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LanguageSelectorProps {
  languages: string[];
  selected: string;
  onSelect: (lang: string) => void;
  label: string;
}

export default function LanguageSelector({ languages, selected, onSelect, label }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredLanguages = languages.filter(lang =>
    lang.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="block text-[10px] uppercase tracking-widest text-zinc-500 mb-1.5 font-mono">
        {label}
      </label>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-200 hover:border-zinc-700 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
      >
        <span className="font-medium">{selected}</span>
        <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl overflow-hidden"
          >
            <div className="p-2 border-bottom border-zinc-800 flex items-center gap-2 bg-zinc-950/50">
              <Search className="w-4 h-4 text-zinc-500" />
              <input
                autoFocus
                type="text"
                placeholder="Search language..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent border-none text-sm text-zinc-200 focus:outline-none py-1"
              />
            </div>
            <div className="max-h-60 overflow-y-auto custom-scrollbar">
              {filteredLanguages.length > 0 ? (
                filteredLanguages.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      onSelect(lang);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className="w-full flex items-center justify-between px-4 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-emerald-400 transition-colors"
                  >
                    <span>{lang}</span>
                    {selected === lang && <Check className="w-4 h-4 text-emerald-500" />}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-zinc-600 italic">No languages found</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
