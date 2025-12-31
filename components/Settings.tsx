import React from 'react';
import { AppSettings } from '../types';
import { Settings as SettingsIcon, Cpu, Thermometer, Globe, Save } from 'lucide-react';
import { DEFAULT_MODEL, ADVANCED_MODEL } from '../constants';

interface Props {
  settings: AppSettings;
  updateSettings: (newSettings: AppSettings) => void;
}

const Settings: React.FC<Props> = ({ settings, updateSettings }) => {
  return (
    <div className="p-8 bg-slate-900/50 rounded-3xl border border-white/10 max-w-2xl mx-auto shadow-2xl backdrop-blur-sm animate-message">
      <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
        <div className="p-3 bg-blue-600/20 rounded-xl text-blue-400">
            <SettingsIcon size={28} />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-white">تنظیمات Armin AI</h2>
            <p className="text-slate-400 text-sm">شخصی‌سازی تجربه هوش مصنوعی</p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Model Selection */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-slate-200 font-medium text-sm">
            <Cpu size={16} className="text-indigo-400" />
            مدل هوش مصنوعی
          </label>
          <div className="relative">
              <select
                value={settings.modelName}
                onChange={(e) => updateSettings({ ...settings, modelName: e.target.value })}
                className="w-full bg-slate-800 border border-slate-600 rounded-xl p-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none"
              >
                <option value={DEFAULT_MODEL}>Gemini 2.5 Flash (سریع و هوشمند)</option>
                <option value={ADVANCED_MODEL}>Gemini 2.0 Flash Thinking (استدلال پیشرفته)</option>
              </select>
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">▼</div>
          </div>
          <p className="text-xs text-slate-500 bg-slate-800/50 p-2 rounded-lg border border-white/5">
              مدل Thinking برای مسائل پیچیده ریاضی و برنامه‌نویسی توصیه می‌شود.
          </p>
        </div>

        {/* Temperature */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-slate-200 font-medium text-sm">
            <Thermometer size={16} className="text-rose-400" />
            درجه خلاقیت: <span className="text-white font-bold">{settings.temperature}</span>
          </label>
          <div className="relative pt-1">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => updateSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-medium uppercase tracking-wide">
                <span>دقیق و منطقی (0.0)</span>
                <span>خلاقانه (1.0)</span>
              </div>
          </div>
        </div>

        {/* Google Search Toggle */}
        <div className="flex items-center justify-between p-5 bg-slate-800/40 rounded-2xl border border-white/5 hover:border-blue-500/30 transition-colors">
          <div className="flex items-center gap-4">
             <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-400"><Globe size={24} /></div>
             <div>
                <h3 className="text-white font-bold text-sm">جستجو در گوگل</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-[200px] leading-relaxed">استفاده از اطلاعات به‌روز اینترنت برای پاسخ‌دهی به سوالات جدید</p>
             </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              checked={settings.enableGoogleSearch}
              onChange={(e) => updateSettings({ ...settings, enableGoogleSearch: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-12 h-7 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
          </label>
        </div>
      </div>
      
      <div className="mt-8 pt-6 border-t border-white/5 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <Save size={12} />
          تنظیمات شما به صورت خودکار ذخیره می‌شود.
      </div>
    </div>
  );
};

export default Settings;
