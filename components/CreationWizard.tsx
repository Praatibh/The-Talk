import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface CreationWizardProps {
  onGenerate: (topic: string) => void;
  isLoading: boolean;
}

const CreationWizard: React.FC<CreationWizardProps> = ({ onGenerate, isLoading }) => {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onGenerate(topic);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-canvas">
      {/* Dynamic Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-[40%] -left-[20%] w-[1000px] h-[1000px] rounded-full bg-indigo-900/30 blur-[100px]" />
        <div className="absolute -bottom-[40%] -right-[20%] w-[1000px] h-[1000px] rounded-full bg-sky-900/20 blur-[100px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-xl p-8"
      >
        <div className="text-center mb-12">
          <h1 className="text-7xl font-serif font-bold text-white mb-4 tracking-tighter">The Talk™</h1>
          <p className="text-slate-400 text-lg font-light tracking-wide">
            Next-Generation Academic Presentation Platform
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative group">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What is your talk about?"
              disabled={isLoading}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-2xl text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white/10 transition-all font-serif"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <kbd className="hidden sm:inline-block text-white/20 font-mono text-sm border border-white/10 rounded px-2 py-1">RETURN</kbd>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={!topic.trim() || isLoading}
              className={`
                group relative px-8 py-4 bg-accent text-slate-900 font-bold rounded-full text-lg tracking-wide shadow-[0_0_20px_rgba(56,189,248,0.3)] 
                hover:shadow-[0_0_40px_rgba(56,189,248,0.5)] hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {isLoading ? (
                <span className="flex items-center gap-3">
                  <svg className="animate-spin h-5 w-5 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Thinking...
                </span>
              ) : (
                "Generate Talk"
              )}
            </button>
          </div>
        </form>

        {/* Footer info */}
        <div className="mt-16 text-center text-slate-600 text-xs font-mono">
          <p>POWERED BY GEMINI 2.5 • PHYSICS ENGINE ENABLED • SPATIAL AUDIO READY</p>
        </div>
      </motion.div>
    </div>
  );
};

export default CreationWizard;