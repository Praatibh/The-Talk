import React, { useState, useEffect, useCallback, useReducer } from 'react';
import { Presentation, ViewMode, SlideContent } from './types';
import { generatePresentation, generateSingleSlide } from './services/geminiService';
import CreationWizard from './components/CreationWizard';
import CanvasView from './components/CanvasView';
import PresenterControls from './components/PresenterControls';
import SlideEditor from './components/SlideEditor';

// --- History & State Management ---

type HistoryState = {
  past: Presentation[];
  present: Presentation | null;
  future: Presentation[];
};

type Action = 
  | { type: 'INIT', payload: Presentation }
  | { type: 'UPDATE', payload: Presentation }
  | { type: 'UNDO' }
  | { type: 'REDO' };

const historyReducer = (state: HistoryState, action: Action): HistoryState => {
  switch (action.type) {
    case 'INIT':
      return { past: [], present: action.payload, future: [] };
    case 'UPDATE':
      if (!state.present) return state;
      return {
        past: [...state.past, state.present],
        present: action.payload,
        future: []
      };
    case 'UNDO':
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [state.present!, ...state.future]
      };
    case 'REDO':
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const newFuture = state.future.slice(1);
      return {
        past: [...state.past, state.present!],
        present: next,
        future: newFuture
      };
    default:
      return state;
  }
};

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CREATION);
  const [history, dispatch] = useReducer(historyReducer, { past: [], present: null, future: [] });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  // Editor State
  const [editingSlide, setEditingSlide] = useState<SlideContent | null>(null);
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [newSlidePrompt, setNewSlidePrompt] = useState('');
  const [isGeneratingSlide, setIsGeneratingSlide] = useState(false);

  const presentation = history.present;

  const handleGenerate = async (topic: string) => {
    setIsLoading(true);
    const data = await generatePresentation(topic);
    dispatch({ type: 'INIT', payload: data });
    setIsLoading(false);
    setViewMode(ViewMode.AUDIENCE);
  };

  const updatePresentation = (newPres: Presentation) => {
    dispatch({ type: 'UPDATE', payload: newPres });
  };

  // --- Slide Operations ---

  const handleSaveSlide = (updatedSlide: SlideContent) => {
    if (!presentation) return;
    const newSlides = presentation.slides.map(s => s.id === updatedSlide.id ? updatedSlide : s);
    updatePresentation({ ...presentation, slides: newSlides });
    setEditingSlide(null);
  };

  const handleDeleteSlide = () => {
    if (!presentation || !editingSlide) return;
    const newSlides = presentation.slides.filter(s => s.id !== editingSlide.id);
    updatePresentation({ ...presentation, slides: newSlides });
    if (currentIndex >= newSlides.length) setCurrentIndex(Math.max(0, newSlides.length - 1));
    setEditingSlide(null);
  };

  const handlePositionChange = (id: string, x: number, y: number) => {
    if (!presentation) return;
    // We update state for drag. 
    // To prevent flooding history stack with every pixel drag, 
    // real implementations might debounce this or only save on DragEnd (which we do in SlideNode).
    const newSlides = presentation.slides.map(s => s.id === id ? { ...s, position: { x, y } } : s);
    updatePresentation({ ...presentation, slides: newSlides });
  };

  const handleAddSlide = async () => {
    if (!presentation || !newSlidePrompt.trim()) return;
    setIsGeneratingSlide(true);
    const newSlide = await generateSingleSlide(presentation.topic, newSlidePrompt, presentation.slides.length);
    const newSlides = [...presentation.slides, newSlide];
    updatePresentation({ ...presentation, slides: newSlides });
    setIsGeneratingSlide(false);
    setIsPromptOpen(false);
    setNewSlidePrompt('');
    // Jump to new slide
    setCurrentIndex(newSlides.length - 1);
  };

  // --- Navigation & Shortcuts ---

  const nextSlide = useCallback(() => {
    if (!presentation) return;
    if (currentIndex < presentation.slides.length - 1) {
      setCurrentIndex(c => c + 1);
    }
  }, [presentation, currentIndex]);

  const prevSlide = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
    }
  }, [currentIndex]);

  const togglePresenterMode = () => {
    setViewMode(prev => prev === ViewMode.PRESENTER ? ViewMode.AUDIENCE : ViewMode.PRESENTER);
  };

  const toggleOverviewMode = useCallback(() => {
    setViewMode(prev => prev === ViewMode.OVERVIEW ? ViewMode.AUDIENCE : ViewMode.OVERVIEW);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (viewMode === ViewMode.CREATION || editingSlide || isPromptOpen) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'Enter':
          e.preventDefault();
          if (viewMode === ViewMode.OVERVIEW) return;
          nextSlide();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          if (viewMode === ViewMode.OVERVIEW) return;
          prevSlide();
          break;
        case 'o':
        case 'O':
          toggleOverviewMode();
          break;
        case 'p':
        case 'P':
          togglePresenterMode();
          break;
        case 'Escape':
            if (viewMode === ViewMode.OVERVIEW) setViewMode(ViewMode.AUDIENCE);
            break;
        case 'z':
            if (e.metaKey || e.ctrlKey) {
                if (e.shiftKey) dispatch({ type: 'REDO' });
                else dispatch({ type: 'UNDO' });
            }
            break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, nextSlide, prevSlide, toggleOverviewMode, editingSlide, isPromptOpen]);

  // Handle pinch gesture
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey && !editingSlide) {
        e.preventDefault();
        if (e.deltaY > 0 && viewMode !== ViewMode.OVERVIEW) {
           setViewMode(ViewMode.OVERVIEW);
        } else if (e.deltaY < 0 && viewMode === ViewMode.OVERVIEW) {
           setViewMode(ViewMode.AUDIENCE);
        }
      }
    };
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [viewMode, editingSlide]);


  if (viewMode === ViewMode.CREATION) {
    return <CreationWizard onGenerate={handleGenerate} isLoading={isLoading} />;
  }

  if (!presentation) return null;

  return (
    <div className="relative w-full h-screen overflow-hidden bg-canvas text-slate-100 font-sans">
      
      {/* --- Toolbar --- */}
      <div className="absolute top-4 left-4 z-50 flex gap-2">
         <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-lg p-1 flex items-center shadow-xl">
            <button onClick={() => dispatch({type: 'UNDO'})} disabled={history.past.length === 0} className="p-2 text-slate-400 hover:text-white disabled:opacity-30 transition-colors" title="Undo (Ctrl+Z)">
               <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
            </button>
            <button onClick={() => dispatch({type: 'REDO'})} disabled={history.future.length === 0} className="p-2 text-slate-400 hover:text-white disabled:opacity-30 transition-colors" title="Redo (Ctrl+Shift+Z)">
               <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" /></svg>
            </button>
            <div className="w-px h-4 bg-slate-700 mx-1"></div>
            <button onClick={() => setIsPromptOpen(true)} className="flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent hover:bg-accent hover:text-slate-900 rounded transition-colors text-sm font-bold">
               <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
               Add Slide
            </button>
         </div>
      </div>

      <div className="absolute top-4 right-4 z-50 flex gap-2">
        <button 
            onClick={toggleOverviewMode}
            className={`p-3 rounded-lg border transition-colors ${viewMode === ViewMode.OVERVIEW ? 'bg-accent text-slate-900 border-accent' : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'}`}
            title="Overview Mode"
        >
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
      </div>

      {/* --- Add Slide Modal --- */}
      {isPromptOpen && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
             <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                 <h3 className="text-xl font-bold font-serif text-white mb-4">Generate New Slide</h3>
                 <textarea 
                    value={newSlidePrompt}
                    onChange={(e) => setNewSlidePrompt(e.target.value)}
                    placeholder="e.g., 'A slide comparing Method A and Method B with a pro/con list'"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-300 mb-4 focus:ring-2 focus:ring-accent outline-none"
                    rows={4}
                 />
                 <div className="flex justify-end gap-3">
                    <button onClick={() => setIsPromptOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
                    <button 
                        onClick={handleAddSlide} 
                        disabled={isGeneratingSlide || !newSlidePrompt.trim()}
                        className="px-6 py-2 bg-accent text-slate-900 font-bold rounded-lg hover:bg-sky-300 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isGeneratingSlide ? 'Generating...' : 'Create'}
                    </button>
                 </div>
             </div>
        </div>
      )}

      {/* --- Editor Modal --- */}
      {editingSlide && (
        <SlideEditor 
            slide={editingSlide}
            isOpen={true}
            onSave={handleSaveSlide}
            onCancel={() => setEditingSlide(null)}
            onDelete={handleDeleteSlide}
        />
      )}

      {/* --- Main Canvas --- */}
      <CanvasView 
        presentation={presentation}
        currentIndex={currentIndex}
        viewMode={viewMode}
        onSlideClick={(index) => {
            setCurrentIndex(index);
            if (viewMode === ViewMode.OVERVIEW) {
                setViewMode(ViewMode.AUDIENCE);
            }
        }}
        onEditSlide={setEditingSlide}
        onSlidePositionChange={handlePositionChange}
      />

      {/* --- Presenter Controls --- */}
      <PresenterControls 
        currentSlide={presentation.slides[currentIndex] || presentation.slides[0]} // safe fallback
        nextSlide={presentation.slides[currentIndex + 1] || null}
        currentIndex={currentIndex}
        totalSlides={presentation.slides.length}
        viewMode={viewMode}
        onNext={nextSlide}
        onPrev={prevSlide}
        onToggleViewMode={togglePresenterMode}
      />
    </div>
  );
};

export default App;