import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { LANGUAGES } from './constants';
import LanguageSelector from './components/LanguageSelector';
import { Code2, ArrowRightLeft, Sparkles, Copy, Check, Trash2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [sourceLang, setSourceLang] = useState('Python');
  const [targetLang, setTargetLang] = useState('JavaScript');
  const [inputCode, setInputCode] = useState('');
  const [outputCode, setOutputCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleConvert = async () => {
    if (!inputCode.trim()) return;
    
    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Translate the following code from ${sourceLang} to ${targetLang}. 
        Provide ONLY the translated code. Do not include any explanations, markdown code blocks (like \`\`\`${targetLang.toLowerCase()}), or preamble. 
        Just the raw code.
        
        Code to translate:
        ${inputCode}`,
      });

      const translated = response.text || '';
      // Clean up any accidental markdown formatting if the model still provides it
      const cleanedCode = translated.replace(/^```[\w]*\n/, '').replace(/\n```$/, '');
      setOutputCode(cleanedCode);
    } catch (error) {
      console.error("Translation error:", error);
      setOutputCode("// Error: Failed to translate code. Please check your connection or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInputCode('');
    setOutputCode('');
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputCode(outputCode);
    setOutputCode(inputCode);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-300 selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
              <Code2 className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">CodeVerter</h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">AI-Powered Translation</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={handleClear}
              className="p-2 text-zinc-500 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/10"
              title="Clear all"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end mb-8">
          <LanguageSelector 
            label="Source Language"
            languages={LANGUAGES}
            selected={sourceLang}
            onSelect={setSourceLang}
          />
          
          <div className="flex justify-center pb-1">
            <button 
              onClick={swapLanguages}
              className="p-3 bg-zinc-900 border border-zinc-800 rounded-full hover:border-zinc-600 hover:bg-zinc-800 transition-all group"
            >
              <ArrowRightLeft className="w-5 h-5 text-zinc-500 group-hover:text-emerald-400 transition-colors" />
            </button>
          </div>

          <LanguageSelector 
            label="Target Language"
            languages={LANGUAGES}
            selected={targetLang}
            onSelect={setTargetLang}
          />
        </div>

        {/* Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
          {/* Input Pane */}
          <div className="flex flex-col bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden focus-within:border-emerald-500/50 transition-colors shadow-2xl">
            <div className="px-4 py-2 bg-zinc-950/50 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">Input</span>
              <span className="text-[11px] font-mono text-zinc-400">{sourceLang}</span>
            </div>
            <textarea
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Paste your code here..."
              className="flex-1 p-6 bg-transparent border-none resize-none focus:outline-none font-mono text-sm leading-relaxed text-zinc-200 placeholder:text-zinc-700 custom-scrollbar"
            />
          </div>

          {/* Output Pane */}
          <div className="flex flex-col bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="px-4 py-2 bg-zinc-950/50 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">Output</span>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-zinc-400">{targetLang}</span>
                {outputCode && (
                  <button 
                    onClick={handleCopy}
                    className="p-1 hover:text-emerald-400 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>
            <div className="flex-1 relative overflow-hidden group">
              {isLoading ? (
                <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                  <p className="text-xs font-mono text-emerald-500/70 animate-pulse">Translating logic...</p>
                </div>
              ) : null}
              
              <div className="h-full overflow-auto custom-scrollbar p-2">
                {outputCode ? (
                  <SyntaxHighlighter
                    language={targetLang.toLowerCase()}
                    style={vscDarkPlus}
                    customStyle={{
                      background: 'transparent',
                      padding: '1.5rem',
                      fontSize: '0.875rem',
                      lineHeight: '1.625',
                      margin: 0,
                    }}
                  >
                    {outputCode}
                  </SyntaxHighlighter>
                ) : (
                  <div className="h-full flex items-center justify-center text-zinc-700 italic text-sm font-mono p-6 text-center">
                    Translated code will appear here
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8 flex justify-center">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleConvert}
            disabled={isLoading || !inputCode.trim()}
            className="group relative px-8 py-4 bg-emerald-500 text-black font-bold rounded-xl overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all"
          >
            <div className="relative z-10 flex items-center gap-2">
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              <span>Convert Code</span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.button>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}} />
    </div>
  );
}
