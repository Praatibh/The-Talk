import React, { useState, useEffect } from 'react';
import { SlideContent } from '../types';
import { motion } from 'framer-motion';

interface SlideEditorProps {
  slide: SlideContent;
  isOpen: boolean;
  onSave: (updatedSlide: SlideContent) => void;
  onCancel: () => void;
  onDelete: () => void;
}

const SlideEditor: React.FC<SlideEditorProps> = ({ slide, isOpen, onSave, onCancel, onDelete }) => {
  const [editedSlide, setEditedSlide] = useState<SlideContent>(slide);

  useEffect(() => {
    setEditedSlide(slide);
  }, [slide]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800">
          <h2 className="text-xl font-serif font-bold text-white">Edit Slide</h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-white">
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <div>
            <label className="block text-xs uppercase font-mono text-slate-400 mb-2">Title</label>
            <input 
              type="text" 
              value={editedSlide.title}
              onChange={(e) => setEditedSlide({ ...editedSlide, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-accent outline-none font-serif text-lg"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-mono text-slate-400 mb-2">Content (Markdown + LaTeX supported)</label>
            <textarea 
              value={editedSlide.markdownContent}
              onChange={(e) => setEditedSlide({ ...editedSlide, markdownContent: e.target.value })}
              rows={8}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-300 focus:ring-2 focus:ring-accent outline-none font-mono text-sm leading-relaxed"
            />
            <p className="text-[10px] text-slate-500 mt-1">Tip: Use $$ equation $$ for math.</p>
          </div>

          <div>
            <label className="block text-xs uppercase font-mono text-slate-400 mb-2">Speaker Notes</label>
            <textarea 
              value={editedSlide.speakerNotes}
              onChange={(e) => setEditedSlide({ ...editedSlide, speakerNotes: e.target.value })}
              rows={4}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-300 focus:ring-2 focus:ring-accent outline-none"
            />
          </div>
        </div>

        <div className="p-6 border-t border-slate-700 bg-slate-800 flex justify-between items-center">
            <button 
                onClick={onDelete}
                className="text-red-400 hover:text-red-300 text-sm font-semibold px-4 py-2 hover:bg-red-900/20 rounded-lg transition-colors"
            >
                Delete Slide
            </button>
            <div className="flex gap-3">
                <button 
                    onClick={onCancel}
                    className="px-6 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-700 transition-colors font-medium"
                >
                    Cancel
                </button>
                <button 
                    onClick={() => onSave(editedSlide)}
                    className="px-6 py-2 rounded-lg bg-accent text-slate-900 hover:bg-sky-300 transition-colors font-bold shadow-[0_0_15px_rgba(56,189,248,0.3)]"
                >
                    Save Changes
                </button>
            </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SlideEditor;