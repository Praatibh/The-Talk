import React, { useState, useEffect } from 'react';
import { ViewMode, SlideContent } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface PresenterControlsProps {
  currentSlide: SlideContent;
  nextSlide: SlideContent | null;
  currentIndex: number;
  totalSlides: number;
  viewMode: ViewMode;
  onNext: () => void;
  onPrev: () => void;
  onToggleViewMode: () => void;
}

const PresenterControls: React.FC<PresenterControlsProps> = ({
  currentSlide,
  nextSlide,
  currentIndex,
  totalSlides,
  viewMode,
  onNext,
  onPrev,
  onToggleViewMode
}) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isExpanded, setIsExpanded] = useState(viewMode === ViewMode.PRESENTER);

  useEffect(() => {
    const timer = setInterval(() => setElapsedTime(p => p + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
      setIsExpanded(viewMode === ViewMode.PRESENTER);
  }, [viewMode]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      className="fixed bottom-0 left-0 right-0 pointer-events-none flex flex-col items-center justify-end z-50 p-4"
    >
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 200, opacity: 0 }}
            className="w-full max-w-4xl bg-slate-900/90 backdrop-blur-xl border border-slate-700 rounded-t-3xl shadow-2xl p-6 pointer-events-auto flex gap-6 h-64"
          >
            {/* Left: Active Notes */}
            <div className="flex-1 overflow-y-auto pr-2 border-r border-slate-700">
               <h4 className="text-xs uppercase font-mono text-slate-400 mb-2">Speaker Notes</h4>
               <p className="text-lg text-slate-200 leading-relaxed whitespace-pre-wrap font-serif">
                 {currentSlide.speakerNotes || "No notes for this slide."}
               </p>
            </div>

            {/* Middle: Controls & Timer */}
            <div className="w-48 flex flex-col items-center justify-between py-2">
                <div className="text-4xl font-mono text-accent tabular-nums tracking-widest">
                  {formatTime(elapsedTime)}
                </div>
                <div className="flex gap-4">
                  <button onClick={onPrev} className="p-4 hover:bg-slate-800 rounded-full transition-colors border border-slate-700 text-white">
                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button onClick={onNext} className="p-4 hover:bg-slate-800 rounded-full transition-colors border border-slate-700 text-white">
                     <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  SLIDE {currentIndex + 1} / {totalSlides}
                </div>
            </div>

            {/* Right: Next Slide Preview */}
            <div className="w-1/4 flex flex-col opacity-50">
               <h4 className="text-xs uppercase font-mono text-slate-400 mb-2">Up Next</h4>
               {nextSlide ? (
                 <div className="bg-slate-800 rounded-lg p-3 h-full border border-slate-700 overflow-hidden">
                    <div className="text-xs font-bold text-white mb-1 truncate">{nextSlide.title}</div>
                    <div className="text-[8px] text-slate-400 line-clamp-6">{nextSlide.markdownContent}</div>
                 </div>
               ) : (
                 <div className="flex items-center justify-center h-full text-slate-600 italic">End of Talk</div>
               )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimized Control Bar (Always visible floating bar) */}
      {!isExpanded && (
         <div className="pointer-events-auto bg-slate-900/80 backdrop-blur border border-white/10 rounded-full px-6 py-3 flex items-center gap-6 shadow-2xl mb-4">
             <span className="font-mono text-accent text-sm">{formatTime(elapsedTime)}</span>
             <div className="h-4 w-px bg-white/20"></div>
             <button onClick={onPrev} className="text-white hover:text-accent"><svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
             <span className="font-mono text-white text-xs">{currentIndex + 1} / {totalSlides}</span>
             <button onClick={onNext} className="text-white hover:text-accent"><svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
             <div className="h-4 w-px bg-white/20"></div>
             <button onClick={onToggleViewMode} className="text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-3 py-1 rounded uppercase tracking-wider transition-colors">
               Presenter View
             </button>
         </div>
      )}
      
      {/* Toggle View Mode Button if Expanded */}
      {isExpanded && (
         <button 
           onClick={onToggleViewMode} 
           className="absolute top-[-30px] right-8 bg-slate-800 text-slate-300 text-xs px-3 py-1 rounded-t-lg border-t border-x border-slate-700 pointer-events-auto hover:bg-slate-700"
         >
            Collapse View
         </button>
      )}

    </motion.div>
  );
};

export default PresenterControls;