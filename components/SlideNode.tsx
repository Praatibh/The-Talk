import React from 'react';
import { SlideContent } from '../types';
import MathRenderer from './MathRenderer';
import { motion, useMotionValue } from 'framer-motion';

interface SlideNodeProps {
  slide: SlideContent;
  isActive: boolean;
  onClick: () => void;
  onEdit?: () => void;
  onPositionChange?: (id: string, x: number, y: number) => void;
  isDraggable?: boolean;
}

const SlideNode: React.FC<SlideNodeProps> = ({ 
  slide, 
  isActive, 
  onClick, 
  onEdit, 
  onPositionChange,
  isDraggable = false 
}) => {
  return (
    <motion.div
      drag={isDraggable}
      dragMomentum={false}
      onDragEnd={(event, info) => {
        if (onPositionChange) {
           // We need to calculate the new position.
           // Since drag modifies the transform, we assume the parent handles the coordinate space.
           // However, framer motion 'drag' applies transform translate. 
           // To make this permanent, we'd typically update the state 'left/top' and reset transform.
           // For this implementation, we will use the offset to update the global model.
           onPositionChange(slide.id, slide.position.x + info.offset.x, slide.position.y + info.offset.y);
        }
      }}
      className={`absolute w-[1200px] h-[800px] bg-card rounded-3xl border ${isActive ? 'border-accent shadow-[0_0_100px_rgba(56,189,248,0.2)]' : 'border-slate-700 shadow-xl'} p-16 flex flex-col overflow-hidden cursor-pointer transition-colors duration-500 group`}
      style={{
        left: slide.position.x,
        top: slide.position.y,
        // Centering the pivot
        marginLeft: -600,
        marginTop: -400,
        transformOrigin: 'center center'
      }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: isActive ? 1 : 1.02 }}
      onClick={(e) => {
        // Prevent click when dragging
        // Simple check: if we moved significantly, it was a drag, handled by onDragEnd
        e.stopPropagation();
        onClick();
      }}
    >
      <div className="absolute top-0 right-0 p-8 opacity-20 text-6xl font-serif text-slate-500 font-bold select-none">
        {slide.type.toUpperCase()}
      </div>

      <motion.h2 
        className="text-6xl font-serif font-bold text-white mb-12 tracking-tight"
        layoutId={`title-${slide.id}`}
      >
        {slide.title}
      </motion.h2>

      <div className="flex-1 overflow-hidden pointer-events-none">
        <MathRenderer content={slide.markdownContent} className="text-2xl" />
      </div>

      <div className="mt-8 pt-8 border-t border-slate-700 flex justify-between items-center text-slate-500 font-mono text-sm uppercase tracking-widest">
        <span>The Talk™ Academic Suite</span>
        <span>CONFIDENTIAL DRAFT</span>
      </div>

      {/* Edit Button (Visible on Hover) */}
      {onEdit && (
        <motion.button
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1, scale: 1.1 }}
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="absolute top-6 right-6 z-20 bg-slate-800 text-white p-3 rounded-full shadow-lg border border-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"
          title="Edit Slide"
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </motion.button>
      )}
      
      {/* Drag Handle hint */}
      {isDraggable && (
        <div className="absolute top-1/2 left-4 -translate-y-1/2 opacity-0 group-hover:opacity-30 cursor-grab active:cursor-grabbing">
             <svg width="24" height="48" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" /></svg>
        </div>
      )}

    </motion.div>
  );
};

export default SlideNode;