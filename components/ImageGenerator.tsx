import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, Download, Loader2 } from 'lucide-react';
import { generateImage } from '../services/genaiService';

interface Props {
    addNotification: (type: any, msg: string) => void;
}

const ImageGenerator: React.FC<Props> = ({ addNotification }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setGeneratedImage(null);

    // Enhance prompt for "Nano Banana" style realism
    const enhancedPrompt = `Cinematic, hyper-realistic, educational illustration, Nano Banana style, detailed lighting, 8k resolution: ${prompt}`;

    try {
      const base64Image = await generateImage(enhancedPrompt);
      setGeneratedImage(base64Image);
      addNotification('success', 'تصویر با موفقیت ساخته شد');
    } catch (error: any) {
      addNotification('error', `خطا در ساخت تصویر: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 p-4">
      <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-xl">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="text-yellow-400" />
              تصویرساز آموزشی (سبک نانو)
          </h2>
          <p className="text-slate-400 mb-6 text-sm">
             توصیف خود را بنویسید تا هوش مصنوعی تصویر آموزشی و واقع‌گرایانه مرتبط را بسازد.
             (مثلاً: یک کلاس درس مدرن در ایران، ساختار اتم، منظره‌ای از سلماس)
          </p>

          <div className="flex gap-2">
              <input 
                 type="text" 
                 value={prompt}
                 onChange={(e) => setPrompt(e.target.value)}
                 placeholder="توصیف تصویر را اینجا بنویسید..."
                 className="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-yellow-500 outline-none"
              />
              <button 
                onClick={handleGenerate}
                disabled={loading || !prompt}
                className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-700 text-white px-6 py-3 rounded-xl transition-all font-bold flex items-center gap-2"
              >
                  {loading ? <Loader2 className="animate-spin" /> : <ImageIcon />}
                  ساخت تصویر
              </button>
          </div>
      </div>

      <div className="flex-1 bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden relative group">
          {generatedImage ? (
              <>
                <img src={generatedImage} alt="AI Generated" className="max-h-full max-w-full object-contain rounded-lg shadow-2xl" />
                <a 
                  href={generatedImage} 
                  download={`armin-ai-${Date.now()}.png`}
                  className="absolute bottom-4 right-4 bg-white text-slate-900 px-4 py-2 rounded-lg font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2"
                >
                    <Download size={18} />
                    دانلود
                </a>
              </>
          ) : (
              <div className="text-center text-slate-500">
                  <ImageIcon size={48} className="mx-auto mb-2 opacity-50" />
                  <p>تصویر اینجا نمایش داده می‌شود</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default ImageGenerator;
