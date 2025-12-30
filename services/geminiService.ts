import { GoogleGenAI, Type } from "@google/genai";
import { Presentation, SlideContent } from '../types';

// Helper to calculate spatial coordinates based on index to create a path
const calculateLayout = (index: number): { x: number; y: number } => {
  const SPACING_X = 1600;
  const SPACING_Y = 1000;
  
  // Create a zig-zag or slight curve pattern
  const row = Math.floor(index / 4);
  const col = index % 4;
  
  // Zig-zag logic
  const x = (row % 2 === 0 ? col : 3 - col) * SPACING_X;
  const y = row * SPACING_Y;
  
  return { x, y };
};

export const generatePresentation = async (topic: string): Promise<Presentation> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Create a visually engaging academic presentation about "${topic}".
  Return exactly 6-8 slides.
  
  Include:
  1. An 'intro' slide with a catchy title.
  2. 'content' slides with bullet points and clear explanations.
  3. A 'data' slide that includes a hypothetical trend or statistic described in text.
  4. A 'conclusion' slide.
  
  Use Markdown for content. 
  CRITICAL: Use standard LaTeX formatting wrapped in double dollar signs (e.g., $$ E = mc^2 $$) for ANY math or equations. 
  Include detailed speaker notes for a professional presenter.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  markdownContent: { type: Type.STRING, description: "Main slide body. Use markdown. Use $$ for equations." },
                  speakerNotes: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['intro', 'content', 'data', 'conclusion'] }
                },
                required: ['title', 'markdownContent', 'speakerNotes', 'type']
              }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{"slides": []}');
    
    // Post-process to add IDs and Coordinates
    const slides: SlideContent[] = result.slides.map((s: any, i: number) => ({
      ...s,
      id: `slide-${i}-${Date.now()}`,
      position: calculateLayout(i),
      scale: 1
    }));

    return {
      topic,
      slides
    };

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    // Fallback content if API fails (graceful degradation)
    return {
      topic: topic,
      slides: [
        {
          id: 'err-1',
          title: 'Generation Error',
          markdownContent: 'Could not generate presentation. Please check your API Key.',
          speakerNotes: 'There was an error.',
          type: 'intro',
          position: { x: 0, y: 0 },
          scale: 1
        }
      ]
    };
  }
};

export const generateSingleSlide = async (topic: string, slidePrompt: string, existingSlideCount: number): Promise<SlideContent> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Context: An academic presentation about "${topic}".
  Task: Create a single new slide based on this request: "${slidePrompt}".
  
  The slide should be formatted with:
  - title
  - markdownContent (with LaTeX $$ equations if needed)
  - speakerNotes
  - type (infer from context: intro, content, data, conclusion)
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            markdownContent: { type: Type.STRING },
            speakerNotes: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['intro', 'content', 'data', 'conclusion'] }
          },
          required: ['title', 'markdownContent', 'speakerNotes', 'type']
        }
      }
    });

    const s = JSON.parse(response.text || '{}');
    
    // Calculate a position relative to the last slide (simple offset)
    const position = calculateLayout(existingSlideCount); 

    return {
      ...s,
      id: `slide-new-${Date.now()}`,
      position: position,
      scale: 1
    };

  } catch (error) {
    console.error("Gemini Single Slide Error:", error);
    return {
      id: `err-${Date.now()}`,
      title: 'New Slide',
      markdownContent: 'Content generation failed.',
      speakerNotes: '',
      type: 'content',
      position: calculateLayout(existingSlideCount),
      scale: 1
    };
  }
};