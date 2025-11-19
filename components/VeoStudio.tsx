import React, { useState, useRef, useEffect } from 'react';
import { Video, Upload, Play, RefreshCw, Key, ExternalLink } from 'lucide-react';
import { generateGameVideo } from '../services/geminiService';

// Fix: Removed conflicting global Window interface declaration.
// Access window.aistudio using type assertion instead.

const VeoStudio: React.FC = () => {
  const [hasKey, setHasKey] = useState(false);
  const [keyChecking, setKeyChecking] = useState(true);
  
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    // Fix: Use type assertion for window.aistudio to avoid TypeScript conflicts
    if ((window as any).aistudio) {
      const hasIt = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(hasIt);
    }
    setKeyChecking(false);
  };

  const handleSelectKey = async () => {
    // Fix: Use type assertion for window.aistudio
    if ((window as any).aistudio) {
        await (window as any).aistudio.openSelectKey();
        // Race condition handling as per instructions
        setHasKey(true);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      const r = new FileReader();
      r.onload = () => setImage(r.result as string);
      r.readAsDataURL(f);
    }
  };

  const handleGenerate = async () => {
    if (!hasKey) {
      alert("Please select an API Key first.");
      return;
    }
    setLoading(true);
    setVideoUrl(null);
    
    try {
      const url = await generateGameVideo(prompt, image, aspectRatio);
      setVideoUrl(url);
    } catch (error: any) {
      console.error(error);
      if (error.message && error.message.includes("Requested entity was not found")) {
          setHasKey(false);
          alert("API Key session expired or invalid. Please select key again.");
      } else {
          alert("Video generation failed. Check console.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (keyChecking) return <div className="p-10 text-center text-white">Checking permissions...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-blue-500/20 p-3 rounded-xl text-blue-400">
            <Video className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Veo Video Studio</h2>
            <p className="text-slate-400">Bring your game moments to life with Veo 3.1</p>
          </div>
        </div>

        {!hasKey ? (
          <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-8 text-center space-y-4">
            <Key className="w-12 h-12 text-yellow-400 mx-auto mb-2" />
            <h3 className="text-xl font-semibold text-white">API Key Selection Required</h3>
            <p className="text-slate-400 max-w-md mx-auto">
                To use Veo's video generation capabilities, you need to securely select your Google AI Studio API Key.
            </p>
            <div className="flex justify-center gap-4 pt-2">
                <button 
                    onClick={handleSelectKey}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
                >
                    Select API Key
                </button>
                <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
                >
                    Billing Info <ExternalLink className="w-4 h-4" />
                </a>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Input Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-300">Source Image (Optional)</label>
                    <div 
                        onClick={() => fileRef.current?.click()}
                        className="h-48 border-2 border-dashed border-slate-600 rounded-xl flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-slate-700/30 transition-all overflow-hidden relative"
                    >
                        {image ? (
                            <img src={image} className="w-full h-full object-cover" alt="Source" />
                        ) : (
                            <div className="text-center text-slate-500">
                                <Upload className="w-8 h-8 mx-auto mb-2" />
                                <span className="text-sm">Upload Photo</span>
                            </div>
                        )}
                        <input type="file" ref={fileRef} onChange={handleFile} className="hidden" accept="image/*" />
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Prompt</label>
                        <textarea 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="Describe the video you want to generate..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Aspect Ratio</label>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setAspectRatio('16:9')}
                                className={`flex-1 py-2 rounded-lg border ${aspectRatio === '16:9' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                            >
                                Landscape (16:9)
                            </button>
                            <button 
                                onClick={() => setAspectRatio('9:16')}
                                className={`flex-1 py-2 rounded-lg border ${aspectRatio === '9:16' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                            >
                                Portrait (9:16)
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-bold text-white shadow-lg shadow-blue-900/20 hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? <RefreshCw className="animate-spin" /> : <Play />}
                {loading ? "Veo is generating (this may take a minute)..." : "Generate Video"}
            </button>
          </div>
        )}
      </div>

      {/* Output Section */}
      {videoUrl && (
          <div className="bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-800 animate-fade-in">
              <video controls src={videoUrl} className="w-full max-h-[600px]" autoPlay loop />
              <div className="p-4 bg-slate-800 flex justify-between items-center">
                  <span className="text-slate-400 text-sm font-mono">Generated by Veo 3.1</span>
                  <a href={videoUrl} download className="text-blue-400 hover:text-blue-300 text-sm font-bold">Download MP4</a>
              </div>
          </div>
      )}
    </div>
  );
};

export default VeoStudio;