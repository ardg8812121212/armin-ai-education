import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Edit2, MonitorPlay, Search, FileText, Loader2, StopCircle, Globe, ChevronRight, RefreshCw, User, Sparkles } from 'lucide-react';
import { ChatMessage, Role, ExpertType, AppSettings, UploadedFile } from '../types';
import { generateResponse, generateStepExplanation } from '../services/genaiService';

interface Props {
  expertType?: ExpertType;
  uploadedFile?: UploadedFile | null;
  settings: AppSettings;
  addNotification: (type: any, msg: string) => void;
}

const ChatInterface: React.FC<Props> = ({ expertType, uploadedFile, settings, addNotification }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (text: string = input, isEdit: boolean = false) => {
    if (!text.trim()) return;

    if (isLoading && abortControllerRef.current) {
        abortControllerRef.current.abort();
    }

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      role: Role.USER,
      text: text,
      timestamp: Date.now(),
    };

    let newMessages = [...messages];
    if (isEdit && editingId) {
        const index = messages.findIndex(m => m.id === editingId);
        if (index !== -1) {
            newMessages = messages.slice(0, index);
        }
    }
    newMessages.push(newMessage);
    
    setMessages(newMessages);
    setInput('');
    setEditingId(null);
    setIsLoading(true);

    abortControllerRef.current = new AbortController();

    try {
      const result = await generateResponse(
        settings.modelName,
        text,
        settings.temperature,
        expertType,
        uploadedFile,
        settings.enableGoogleSearch
      );

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: result.text,
        sources: result.sources,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error: any) {
        if (error.name === 'AbortError') {
             addNotification('info', 'تولید پاسخ متوقف شد');
        } else {
             addNotification('error', `خطا: ${error.message}`);
             setMessages(prev => [...prev, {
                 id: Date.now().toString(),
                 role: Role.MODEL,
                 text: `⚠️ **خطا در دریافت پاسخ**\n\n${error.message}\n\nلطفاً اتصال اینترنت خود را بررسی کنید یا تنظیمات مدل را تغییر دهید.`,
                 isError: true,
                 timestamp: Date.now()
             }]);
        }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleEditStart = (msg: ChatMessage) => {
    setEditingId(msg.id);
    setEditContent(msg.text);
  };

  const handleShowSteps = async (msgId: string, question: string, answer: string) => {
    const msgIndex = messages.findIndex(m => m.id === msgId);
    if (msgIndex === -1) return;

    if (messages[msgIndex].relatedStepDetails) return;

    addNotification('info', 'در حال تحلیل گام به گام...');
    
    try {
        const steps = await generateStepExplanation(settings.modelName, question, answer);
        setMessages(prev => {
            const updated = [...prev];
            const idx = updated.findIndex(m => m.id === msgId);
            if (idx !== -1) {
                updated[idx] = { ...updated[idx], relatedStepDetails: steps };
            }
            return updated;
        });
    } catch (err: any) {
        addNotification('error', 'خطا در تولید توضیحات');
    }
  };

  const handleStop = () => {
      if (abortControllerRef.current) {
          abortControllerRef.current.abort();
          setIsLoading(false);
      }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/30 rounded-3xl overflow-hidden relative backdrop-blur-sm border border-white/5">
      {/* File Badge */}
      {uploadedFile && (
          <div className="absolute top-0 right-0 left-0 bg-blue-600/90 p-2 text-xs font-bold text-white flex items-center justify-center z-10 backdrop-blur-md shadow-lg border-b border-blue-400/30">
             <FileText size={16} className="ml-2" />
             فایل در حال تحلیل: {uploadedFile.name}
          </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-8 scrollbar-thin">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 animate-message">
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-indigo-600 to-blue-500 mb-6 flex items-center justify-center shadow-2xl shadow-indigo-900/50 p-1">
               <div className="w-full h-full bg-slate-900 rounded-[20px] flex items-center justify-center">
                 <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Armin" alt="Armin" className="w-24 h-24" />
               </div>
            </div>
            <p className="text-3xl font-black text-white mb-2 tracking-tight">Armin AI</p>
            <p className="text-sm font-medium text-blue-300/80 mb-6">هوش مصنوعی آموزشی و فرهنگی ایران</p>
            
            <div className="grid grid-cols-1 gap-2 text-xs text-slate-500 max-w-md w-full px-8">
               <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-lg"><Sparkles size={14} className="text-yellow-500"/> حل مسائل ریاضی، فیزیک و شیمی</div>
               <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-lg"><Sparkles size={14} className="text-green-500"/> برنامه‌نویسی و مهندسی نرم‌افزار</div>
               <div className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-lg"><Sparkles size={14} className="text-blue-500"/> مشاوره تحصیلی و کنکور</div>
            </div>
            
            {expertType && <p className="mt-6 px-4 py-1.5 bg-indigo-900/50 border border-indigo-500/30 rounded-full text-indigo-200 text-xs shadow-sm">مود متخصص فعال: {expertType}</p>}
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={msg.id} className={`flex ${msg.role === Role.USER ? 'justify-start' : 'justify-end'} group animate-message`}>
            {/* Avatar for Bot */}
            {msg.role === Role.MODEL && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-600 flex-shrink-0 ml-3 flex items-center justify-center mt-1">
                 <span className="text-[10px] font-bold text-white">AI</span>
              </div>
            )}

            {/* Message Bubble */}
            <div className={`max-w-[90%] lg:max-w-[80%] relative p-5 shadow-xl transition-all ${
              msg.role === Role.USER 
                ? 'bg-gradient-to-br from-indigo-600 to-blue-700 text-white rounded-2xl rounded-tr-none border border-blue-500/30' 
                : 'bg-slate-800/90 backdrop-blur-md border border-slate-700 text-slate-100 rounded-2xl rounded-tl-none'
            }`}>
              
              {/* User Avatar Label (Absolute) */}
              {msg.role === Role.USER && (
                  <div className="absolute -right-10 top-0 w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
                      <User size={14} className="text-slate-300"/>
                  </div>
              )}

              {/* Edit Mode for User */}
              {editingId === msg.id ? (
                  <div className="flex flex-col gap-3 min-w-[280px]">
                      <div className="flex items-center gap-2 text-xs text-indigo-200 mb-1">
                         <Edit2 size={12} />
                         <span>ویرایش پیام</span>
                      </div>
                      <textarea 
                        className="bg-black/20 text-white p-3 rounded-lg border border-indigo-300/30 focus:outline-none focus:border-indigo-300 w-full resize-none text-sm leading-relaxed"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={3}
                        dir="rtl"
                      />
                      <div className="flex justify-end gap-2 mt-1">
                          <button onClick={() => setEditingId(null)} className="text-xs text-indigo-200 hover:text-white px-3 py-1.5 transition-colors">لغو</button>
                          <button onClick={() => handleSend(editContent, true)} className="text-xs bg-white text-indigo-700 px-4 py-1.5 rounded-lg font-bold hover:bg-gray-100 shadow-lg flex items-center gap-1">
                             <RefreshCw size={12} /> بروزرسانی
                          </button>
                      </div>
                  </div>
              ) : (
                  <>
                    <div className="prose prose-invert prose-sm max-w-none text-right" dir="rtl">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>

                    {/* Sources (Grounding) */}
                    {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-slate-700/50">
                            <p className="text-[11px] font-bold text-emerald-400 mb-2 flex items-center gap-1 uppercase tracking-wider">
                                <Globe size={12} />
                                منابع گوگل
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {msg.sources.map((src, i) => (
                                    <a 
                                        key={i} 
                                        href={src} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="flex items-center gap-1 text-[10px] bg-slate-900/60 hover:bg-emerald-600/80 hover:text-white border border-slate-700/80 px-3 py-1.5 rounded-full transition-all truncate max-w-[200px]"
                                    >
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                        {new URL(src).hostname.replace('www.', '')}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Show Steps (Model Only) */}
                    {msg.role === Role.MODEL && !msg.isError && (
                        <div className="mt-4 flex gap-2">
                             {msg.relatedStepDetails ? (
                                 <div className="bg-slate-950/50 p-4 rounded-xl text-sm border border-indigo-500/20 w-full mt-2 animate-message relative overflow-hidden">
                                     <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                                     <strong className="text-indigo-400 flex items-center gap-2 mb-3 border-b border-indigo-500/20 pb-2">
                                         <MonitorPlay size={14} />
                                         تحلیل گام به گام
                                     </strong>
                                     <div className="prose prose-invert prose-xs">
                                         <ReactMarkdown>{msg.relatedStepDetails}</ReactMarkdown>
                                     </div>
                                 </div>
                             ) : (
                                 <button 
                                    onClick={() => handleShowSteps(msg.id, messages[index-1]?.text || "", msg.text)}
                                    className="group/btn flex items-center gap-2 text-xs font-medium text-indigo-300 hover:text-white bg-indigo-900/30 hover:bg-indigo-600 border border-indigo-500/30 px-4 py-2 rounded-lg transition-all"
                                 >
                                    <MonitorPlay size={14} className="group-hover/btn:text-white text-indigo-400 transition-colors" />
                                    نمایش مراحل و جزئیات
                                 </button>
                             )}
                        </div>
                    )}
                  </>
              )}

              {/* Edit Button Trigger (Hover) */}
              {msg.role === Role.USER && !editingId && (
                  <button 
                    onClick={() => handleEditStart(msg)}
                    className="absolute -left-10 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-white bg-slate-800/80 backdrop-blur rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-110 border border-slate-700"
                    title="ویرایش پیام"
                  >
                      <Edit2 size={14} />
                  </button>
              )}
            </div>
            
            {/* Timestamp */}
            <span className="text-[10px] text-slate-600 self-end mb-1 mx-2">
                {new Date(msg.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {isLoading && (
            <div className="flex justify-end animate-message pr-10">
                <div className="bg-slate-800/80 border border-white/5 p-4 rounded-2xl rounded-tl-none shadow-lg flex items-center gap-3">
                    <div className="flex space-x-1 space-x-reverse">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                    </div>
                    <span className="text-xs text-slate-400">Armin در حال تفکر...</span>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900/90 border-t border-white/5 backdrop-blur-md">
        <div className="flex gap-3 items-center relative max-w-5xl mx-auto">
          {isLoading ? (
              <button onClick={handleStop} className="bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white p-3.5 rounded-2xl transition-all border border-rose-500/50 flex items-center gap-2 group">
                  <StopCircle size={20} className="group-hover:scale-110 transition-transform" />
              </button>
          ) : (
            <div className="text-slate-500 p-2 transition-colors">
                 {settings.enableGoogleSearch ? (
                    <div className="relative group/tooltip">
                        <Globe size={20} className="text-blue-500 animate-pulse" />
                        <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-[10px] text-white rounded opacity-0 group-hover/tooltip:opacity-100 transition-opacity whitespace-nowrap">جستجو فعال</span>
                    </div>
                 ) : (
                    <ChevronRight size={20} />
                 )}
            </div>
          )}
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSend()}
            placeholder={
                isLoading ? "لطفا صبر کنید..." :
                uploadedFile ? "سوال خود را درباره فایل بپرسید..." :
                settings.enableGoogleSearch ? "هر سوالی دارید بپرسید (جستجوی گوگل فعال است)..." :
                "پیام خود را بنویسید..."
            }
            className="flex-1 bg-slate-800/60 text-white rounded-2xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 border border-slate-700/50 focus:border-indigo-500/80 placeholder-slate-500 transition-all text-sm"
            disabled={isLoading}
            dir="rtl"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white p-3.5 rounded-2xl transition-all transform active:scale-95 shadow-lg shadow-indigo-900/30 hover:shadow-indigo-600/50 flex-shrink-0"
          >
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
        <div className="text-[10px] text-center text-slate-600 mt-2 flex items-center justify-center gap-2">
            <span>Powered by Armin AI</span>
            <span className="w-1 h-1 rounded-full bg-slate-600"></span>
            <span>{settings.modelName}</span>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
