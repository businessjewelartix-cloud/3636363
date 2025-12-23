
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { GeminiService } from './services/geminiService';
import { GenerationStatus, GeneratedResult } from './types';

const App: React.FC = () => {
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('An Indian woman wearing this specific gold heart-shaped bracelet on her wrist');
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!referenceImage) {
      setError("Please upload an image first.");
      return;
    }

    setStatus(GenerationStatus.LOADING);
    setError(null);

    try {
      const imageUrl = await GeminiService.generateLifestyleImage(referenceImage, prompt);
      setResult({
        imageUrl,
        prompt,
        timestamp: Date.now()
      });
      setStatus(GenerationStatus.SUCCESS);
    } catch (err: any) {
      setError(err.message || "Failed to generate image. Please try again.");
      setStatus(GenerationStatus.ERROR);
    }
  };

  const handleReset = () => {
    setReferenceImage(null);
    setResult(null);
    setStatus(GenerationStatus.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 md:px-8 bg-gray-50">
      <header className="max-w-4xl w-full mb-12 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4 tracking-tight">
          Jewelry <span className="text-pink-600">Stylist</span> AI
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto italic font-light">
          Experience your jewelry in a whole new light. Upload a photo and see it worn by professional models in elegant settings.
        </p>
      </header>

      <main className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Left Side: Input Controls */}
        <section className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 space-y-8 border border-gray-100">
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-sm">1</span>
              Upload Reference Image
            </h2>
            <ImageUploader 
              onImageSelected={setReferenceImage} 
              currentImage={referenceImage} 
            />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-sm">2</span>
              What should we generate?
            </h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A stylish woman wearing this necklace in a luxury garden..."
              className="w-full h-32 px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all outline-none resize-none text-gray-700 bg-gray-50/50"
            />
          </div>

          <div className="pt-4 flex gap-4">
            <button
              onClick={handleGenerate}
              disabled={status === GenerationStatus.LOADING || !referenceImage}
              className={`flex-1 py-4 px-6 rounded-2xl font-bold text-lg transition-all transform active:scale-95 shadow-lg
                ${status === GenerationStatus.LOADING || !referenceImage
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-pink-600 text-white hover:bg-pink-700 hover:shadow-pink-200'}`}
            >
              {status === GenerationStatus.LOADING ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Styling your image...
                </span>
              ) : 'Generate Lifestyle Photo'}
            </button>
            
            {referenceImage && (
              <button
                onClick={handleReset}
                className="px-6 py-4 rounded-2xl border border-gray-200 font-medium text-gray-500 hover:bg-gray-50 transition-colors"
              >
                Reset
              </button>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm flex items-start gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}
        </section>

        {/* Right Side: Result Display */}
        <section className="sticky top-12">
          <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 min-h-[500px] flex flex-col">
            <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Styled Result
            </h2>

            <div className="flex-1 rounded-2xl overflow-hidden bg-gray-100 relative group border border-gray-50">
              {status === GenerationStatus.LOADING ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-full aspect-square shimmer rounded-2xl mb-6"></div>
                  <h3 className="text-xl font-medium text-gray-700 animate-pulse">Crafting your portrait</h3>
                  <p className="text-gray-400 mt-2 text-sm">Gemini is analyzing the jewelry details...</p>
                </div>
              ) : status === GenerationStatus.SUCCESS && result ? (
                <div className="relative h-full flex flex-col">
                  <img 
                    src={result.imageUrl} 
                    alt="AI Generated Styled Jewelry" 
                    className="w-full h-auto object-cover rounded-2xl shadow-inner"
                  />
                  <div className="mt-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Generated Prompt</p>
                    <p className="text-sm text-gray-600 italic">"{result.prompt}"</p>
                  </div>
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = result.imageUrl;
                        link.download = `jewlery-style-${result.timestamp}.png`;
                        link.click();
                      }}
                      className="p-3 bg-white/90 backdrop-blur rounded-full shadow-lg hover:bg-white transition-colors text-gray-700"
                      title="Download Image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center text-gray-400">
                  <div className="w-24 h-24 mb-6 opacity-20">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-500">No generation yet</h3>
                  <p className="max-w-[200px] mt-2 text-sm leading-relaxed">Styled results will appear here after you click generate.</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between px-4">
             <div className="flex -space-x-3 overflow-hidden">
                <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white" src="https://picsum.photos/100/100?random=1" alt="" />
                <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white" src="https://picsum.photos/100/100?random=2" alt="" />
                <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white" src="https://picsum.photos/100/100?random=3" alt="" />
                <div className="flex items-center justify-center h-10 w-10 rounded-full ring-2 ring-white bg-gray-100 text-xs font-medium text-gray-500">+1.2k</div>
             </div>
             <p className="text-sm text-gray-500">Used by designers and jewelers worldwide</p>
          </div>
        </section>
      </main>

      <footer className="mt-24 py-12 border-t border-gray-200 w-full max-w-6xl text-center text-gray-400 text-sm">
        <p>© 2024 Jewelry Stylist AI. Powered by Google Gemini 2.5.</p>
        <div className="flex justify-center gap-6 mt-4">
          <a href="#" className="hover:text-pink-600 transition-colors">Documentation</a>
          <a href="#" className="hover:text-pink-600 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-pink-600 transition-colors">Terms of Service</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
