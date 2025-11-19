import React, { useState, useRef } from 'react';
import { Wand2, Upload, RefreshCw, ArrowRight } from 'lucide-react';
import { editGameImage } from '../services/geminiService';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setOriginalImage(reader.result as string);
      reader.readAsDataURL(file);
      setEditedImage(null);
    }
  };

  const handleEdit = async () => {
    if (!originalImage || !prompt) return;
    setLoading(true);
    try {
      const result = await editGameImage(originalImage, prompt);
      setEditedImage(result);
    } catch (error) {
      console.error(error);
      alert("Failed to edit image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-yellow-500/20 p-3 rounded-xl text-yellow-400">
            <Wand2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Magic Editor</h2>
            <p className="text-slate-400">Powered by Gemini 2.5 Flash Image (Nano Banana)</p>
          </div>
        </div>

        {/* Upload Area */}
        {!originalImage && (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-800/50 hover:border-indigo-500 hover:text-indigo-400 transition-all cursor-pointer h-64"
          >
            <Upload className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">Drop a game screenshot or cover here</p>
            <p className="text-sm opacity-60 mt-2">Or click to browse</p>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>
        )}

        {originalImage && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Original */}
              <div className="relative group">
                 <div className="absolute top-2 left-2 bg-black/60 px-3 py-1 rounded-full text-xs font-bold text-white backdrop-blur-md">Original</div>
                 <img src={originalImage} alt="Original" className="w-full rounded-xl border border-slate-700 shadow-lg" />
                 <button 
                    onClick={() => {
                        setOriginalImage(null);
                        setEditedImage(null);
                    }}
                    className="absolute top-2 right-2 bg-red-500/80 p-1.5 rounded-full text-white hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                 >
                     <RefreshCw className="w-4 h-4" />
                 </button>
              </div>
              
              {/* Edited or Placeholder */}
              <div className="relative flex items-center justify-center bg-slate-900 rounded-xl border border-slate-700 min-h-[300px]">
                {loading ? (
                    <div className="flex flex-col items-center gap-3 text-indigo-400">
                        <RefreshCw className="w-8 h-8 animate-spin" />
                        <span className="animate-pulse">Editing...</span>
                    </div>
                ) : editedImage ? (
                    <>
                        <div className="absolute top-2 left-2 bg-indigo-600 px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg">Edited</div>
                        <img src={editedImage} alt="Edited" className="w-full rounded-xl h-full object-contain" />
                    </>
                ) : (
                    <div className="text-slate-600 flex flex-col items-center">
                        <ArrowRight className="w-12 h-12 mb-2 opacity-20" />
                        <span className="text-sm">Result will appear here</span>
                    </div>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., 'Add a retro filter', 'Remove the HUD', 'Make it snowy'..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              />
              <button
                onClick={handleEdit}
                disabled={loading || !prompt}
                className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-yellow-900/20"
              >
                Magic Edit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEditor;