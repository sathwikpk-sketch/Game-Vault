import React, { useState } from 'react';
import { Wand2, Download, RefreshCw, ImagePlus } from 'lucide-react';
import { generateGameCover } from '../services/geminiService';
import { AspectRatio } from '../types';

const ImagenGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const img = await generateGameCover(prompt, aspectRatio);
      setGeneratedImage(img);
    } catch (error) {
      console.error(error);
      alert("Failed to generate image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
            <div className="bg-pink-500/20 p-3 rounded-xl text-pink-400">
                <ImagePlus className="w-8 h-8" />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-white">Cover Art Generator</h2>
                <p className="text-slate-400">Powered by Imagen 4</p>
            </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Describe the artwork</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Cyberpunk street samurai in a rainy neon city..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent h-32 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Aspect Ratio</label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(AspectRatio).map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => setAspectRatio(value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                    aspectRatio === value
                      ? 'bg-pink-600 border-pink-500 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {key} ({value})
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded-xl font-bold text-white shadow-lg shadow-pink-900/20 hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Dreaming...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                Generate Artwork
              </>
            )}
          </button>
        </div>
      </div>

      {generatedImage && (
        <div className="bg-slate-800 rounded-2xl p-2 border border-slate-700 animate-fade-in">
          <img src={generatedImage} alt="Generated" className="w-full rounded-xl shadow-2xl" />
          <div className="flex justify-end p-4">
             <a 
                href={generatedImage} 
                download="imagen-gen.jpg"
                className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
                <Download className="w-4 h-4" />
                Download
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImagenGenerator;