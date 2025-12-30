export interface Position {
  x: number;
  y: number;
}

export interface SlideContent {
  id: string;
  title: string;
  markdownContent: string; // Should support Markdown + LaTeX ($$ ... $$)
  speakerNotes: string;
  position: Position;
  scale?: number; // Visual weight of the slide
  type: 'intro' | 'content' | 'data' | 'conclusion';
}

export interface Presentation {
  topic: string;
  slides: SlideContent[];
}

export enum ViewMode {
  AUDIENCE = 'AUDIENCE',       // Full screen canvas
  PRESENTER = 'PRESENTER',     // Split screen with notes/timer
  OVERVIEW = 'OVERVIEW',       // Birds-eye view (grid)
  CREATION = 'CREATION',       // Initial AI generation
}

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}