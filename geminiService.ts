
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private static instance: GoogleGenAI | null = null;

  private static getInstance(): GoogleGenAI {
    if (!this.instance) {
      this.instance = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    }
    return this.instance;
  }

  /**
   * Generates a lifestyle image based on a jewelry reference image.
   * @param base64Image The base64 encoded reference image of the jewelry.
   * @param prompt The descriptive prompt for the scene.
   */
  static async generateLifestyleImage(base64Image: string, prompt: string): Promise<string> {
    const ai = this.getInstance();
    
    // Remove data URL prefix if present
    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: 'image/png', // Defaulting to png, can be dynamic
              },
            },
            {
              text: `Professional high-end jewelry photography: ${prompt}. Focus on the jewelry piece from the reference image being worn naturally. High resolution, 8k, elegant lighting, shallow depth of field.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      // Find the image part in the response
      for (const candidate of response.candidates || []) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }

      throw new Error("No image data found in model response.");
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}
