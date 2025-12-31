import React, { useState, useEffect } from 'react';
import { MessageSquare, BookOpen, FileText, Image, Settings as SettingsIcon, GraduationCap, Code, FlaskConical, Calculator, History } from 'lucide-react';
import { AppMode, ExpertType, AppSettings, Notification as NotificationType } from './types';
import { BACKGROUND_IMAGE_URL, DEFAULT_MODEL } from './constants';
import ChatInterface from './components/ChatInterface';
import FileAnalyzer from './components/FileAnalyzer';
import ImageGenerator from './components/ImageGenerator';
import Settings from './components/Settings';
import Notification from './components/Notification';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.GENERAL_CHAT);
  const [activeExpert, setActiveExpert] = useState<ExpertType | null>(null);
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  
  // Settings with Persistence
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('armin_settings');
    return saved ? JSON.parse(saved) : {
      modelName: DEFAULT_MODEL,
      temperature: 0.7,
      enableGoogleSearch: false,
      userName: 'Student'
    };
  });

  useEffect(() => {
    localStorage.setItem('armin_settings', JSON.stringify(settings));
  }, [settings]);

  const addNotification = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const renderContent = () => {
    switch (activeMode) {
      case AppMode.GENERAL_CHAT:
        return <ChatInterface settings={settings} addNotification={addNotification} />;
      case AppMode.EXPERT_ASSISTANT:
        return <ChatInterface settings={settings} expertType={activeExpert || ExpertType.COUNSELOR} addNotification={addNotification} />;
      case AppMode.FILE_QNA:
        return <FileAnalyzer settings={settings} addNotification={addNotification} />;
      case AppMode.IMAGE_GENERATION:
        return <ImageGenerator addNotification={addNotification} />;
      case AppMode.SETTINGS:
        return <Settings settings={settings} updateSettings={setSettings} />;
      default:
        return null;
    }
  };

  return (
    <div 
      className="flex h-screen w-screen overflow-hidden font-sans"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.92), rgba(15, 23, 42, 0.95)), url(${BACKGROUND_IMAGE_URL})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <Notification notifications={notifications} removeNotification={removeNotification} />

      {/* Sidebar */}
      <aside className="w-20 lg:w-72 bg-slate-900/80 backdrop-blur-md border-l border-slate-700 flex flex-col justify-between py-6 shadow-2xl z-20 transition-all duration-300">
        
        {/* Branding */}
        <div className="px-4 mb-8 text-center lg:text-right">
          <div className="w-12 h-12 mx-auto lg:mx-0 lg:w-16 lg:h-16 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg mb-3">
             <GraduationCap className="text-white w-8 h-8" />
          </div>
          <h1 className="hidden lg:block text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-200">Armin AI</h1>
          <p className="hidden lg:block text-xs text-slate-400 mt-1">طراحی: آرمین دهقان</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-2 overflow-y-auto scrollbar-none">
          <NavItem 
            active={activeMode === AppMode.GENERAL_CHAT} 
            onClick={() => { setActiveMode(AppMode.GENERAL_CHAT); setActiveExpert(null); }}
            icon={<MessageSquare size={22} />} 
            label="چت با آرمین" 
          />
          
          <div className="my-4 border-t border-slate-700/50"></div>
          <p className="hidden lg:block text-xs text-slate-500 px-4 mb-2">دستیار متخصص</p>
          
          <NavItem 
            active={activeMode === AppMode.EXPERT_ASSISTANT && activeExpert === ExpertType.COUNSELOR}
            onClick={() => { setActiveMode(AppMode.EXPERT_ASSISTANT); setActiveExpert(ExpertType.COUNSELOR); }}
            icon={<BookOpen size={22} />}
            label="مشاور تحصیلی & کنکور"
          />
           <NavItem 
            active={activeMode === AppMode.EXPERT_ASSISTANT && activeExpert === ExpertType.MATHEMATICIAN}
            onClick={() => { setActiveMode(AppMode.EXPERT_ASSISTANT); setActiveExpert(ExpertType.MATHEMATICIAN); }}
            icon={<Calculator size={22} />}
            label="ریاضی‌دان"
          />
           <NavItem 
            active={activeMode === AppMode.EXPERT_ASSISTANT && activeExpert === ExpertType.PHYSICIST}
            onClick={() => { setActiveMode(AppMode.EXPERT_ASSISTANT); setActiveExpert(ExpertType.PHYSICIST); }}
            icon={<FlaskConical size={22} />}
            label="فیزیک و شیمی"
          />
           <NavItem 
            active={activeMode === AppMode.EXPERT_ASSISTANT && activeExpert === ExpertType.PROGRAMMER}
            onClick={() => { setActiveMode(AppMode.EXPERT_ASSISTANT); setActiveExpert(ExpertType.PROGRAMMER); }}
            icon={<Code size={22} />}
            label="برنامه‌نویس و شبکه"
          />
           <NavItem 
            active={activeMode === AppMode.EXPERT_ASSISTANT && activeExpert === ExpertType.HISTORIAN}
            onClick={() => { setActiveMode(AppMode.EXPERT_ASSISTANT); setActiveExpert(ExpertType.HISTORIAN); }}
            icon={<History size={22} />}
            label="فرهنگ و تاریخ ایران"
          />

          <div className="my-4 border-t border-slate-700/50"></div>

          <NavItem 
            active={activeMode === AppMode.FILE_QNA} 
            onClick={() => setActiveMode(AppMode.FILE_QNA)} 
            icon={<FileText size={22} />} 
            label="تحلیل فایل و کتاب" 
          />
          <NavItem 
            active={activeMode === AppMode.IMAGE_GENERATION} 
            onClick={() => setActiveMode(AppMode.IMAGE_GENERATION)} 
            icon={<Image size={22} />} 
            label="تصویرساز آموزشی" 
          />
        </nav>

        {/* Footer Settings */}
        <div className="px-3 mt-4">
          <NavItem 
            active={activeMode === AppMode.SETTINGS} 
            onClick={() => setActiveMode(AppMode.SETTINGS)} 
            icon={<SettingsIcon size={22} />} 
            label="تنظیمات" 
          />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 lg:p-6 overflow-hidden relative">
         <div className="h-full w-full max-w-6xl mx-auto glass-panel rounded-3xl overflow-hidden shadow-2xl flex flex-col">
             {/* Dynamic Header */}
             <header className="h-16 bg-slate-800/50 border-b border-slate-700 flex items-center px-6 justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    {activeMode === AppMode.GENERAL_CHAT && "چت هوشمند با آرمین"}
                    {activeMode === AppMode.EXPERT_ASSISTANT && `دستیار متخصص: ${activeExpert}`}
                    {activeMode === AppMode.FILE_QNA && "تحلیل هوشمند اسناد و کتب"}
                    {activeMode === AppMode.IMAGE_GENERATION && "استودیو طراحی نانو بنانا"}
                    {activeMode === AppMode.SETTINGS && "تنظیمات سیستم"}
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-700">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Armin AI Online
                </div>
             </header>

             {/* Dynamic Content */}
             <div className="flex-1 overflow-hidden relative">
                 {renderContent()}
             </div>
         </div>
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <div className="relative z-10">{icon}</div>
    <span className="hidden lg:block font-medium text-sm relative z-10">{label}</span>
    {active && <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-100 z-0"></div>}
  </button>
);

export default App;
