import React, { useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Presentation, ViewMode, SlideContent } from '../types';
import SlideNode from './SlideNode';

interface CanvasViewProps {
  presentation: Presentation;
  currentIndex: number;
  viewMode: ViewMode;
  onSlideClick: (index: number) => void;
  onEditSlide: (slide: SlideContent) => void;
  onSlidePositionChange: (id: string, x: number, y: number) => void;
}

const CanvasView: React.FC<CanvasViewProps> = ({ 
  presentation, 
  currentIndex, 
  viewMode, 
  onSlideClick,
  onEditSlide,
  onSlidePositionChange
}) => {
  const controls = useAnimation();
  const containerRef = useRef<HTMLDivElement>(null);

  // Physics-based transition settings
  const transition = {
    type: "spring",
    damping: 25,
    stiffness: 120,
    mass: 0.8
  };

  useEffect(() => {
    // Safety check for empty slides
    if (presentation.slides.length === 0) return;

    const activeSlide = presentation.slides[currentIndex];
    
    // Fallback if index out of bounds (e.g. after deletion)
    const targetSlide = activeSlide || presentation.slides[0];

    if (viewMode === ViewMode.OVERVIEW) {
      // Calculate bounding box of all slides to center them
      const xs = presentation.slides.map(s => s.position.x);
      const ys = presentation.slides.map(s => s.position.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      
      controls.start({
        x: -centerX + window.innerWidth / 2,
        y: -centerY + window.innerHeight / 2,
        scale: 0.12, // Bird's eye view
        transition: { duration: 0.8, ease: "easeInOut" }
      });
    } else {
      // Zoom into specific slide
      const targetX = -targetSlide.position.x + (window.innerWidth / 2);
      const targetY = -targetSlide.position.y + (window.innerHeight / 2);
      
      controls.start({
        x: targetX,
        y: targetY,
        scale: 1, // Standard zoom
        transition
      });
    }
  }, [currentIndex, viewMode, presentation, controls]);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 bg-canvas overflow-hidden touch-none"
    >
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
          backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
        }} 
      />

      <motion.div
        className="absolute left-0 top-0 w-full h-full transform-gpu"
        animate={controls}
      >
        {/* Dynamic Path Connector that updates when slides move */}
        <svg className="absolute -top-[50000px] -left-[50000px] w-[100000px] h-[100000px] overflow-visible pointer-events-none opacity-20">
          <path 
            d={`M ${presentation.slides.map(s => `${s.position.x + 50000} ${s.position.y + 50000}`).join(' L ')}`}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="4"
            strokeDasharray="20,20"
          />
        </svg>

        {presentation.slides.map((slide, index) => (
          <SlideNode 
            key={slide.id} 
            slide={slide} 
            isActive={index === currentIndex && viewMode !== ViewMode.OVERVIEW}
            onClick={() => onSlideClick(index)}
            onEdit={() => onEditSlide(slide)}
            onPositionChange={onSlidePositionChange}
            isDraggable={true} // Always allow adjusting layout
          />
        ))}
      </motion.div>

      {/* Overlay Text */}
      {viewMode === ViewMode.OVERVIEW && (
        <div className="absolute top-24 left-0 w-full text-center pointer-events-none">
          <span className="bg-black/50 backdrop-blur text-white px-6 py-2 rounded-full text-sm font-mono tracking-widest border border-white/10">
            DRAG SLIDES TO REARRANGE • TAP TO EDIT
          </span>
        </div>
      )}
    </div>
  );
};

export default CanvasView;