import React, { useState } from 'react';
import { UploadCloud, File, X, FileText } from 'lucide-react';
import { UploadedFile } from '../types';
import ChatInterface from './ChatInterface';
import { AppSettings } from '../types';

interface Props {
  settings: AppSettings;
  addNotification: (type: any, msg: string) => void;
}

const FileAnalyzer: React.FC<Props> = ({ settings, addNotification }) => {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (selectedFile: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = (e.target?.result as string).split(',')[1];
      setFile({
        name: selectedFile.name,
        mimeType: selectedFile.type || 'application/octet-stream', // Fallback
        data: base64String
      });
      addNotification('success', 'فایل با موفقیت بارگذاری شد');
    };
    reader.onerror = () => {
        addNotification('error', 'خطا در خواندن فایل');
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="h-full flex flex-col gap-4">
      {!file ? (
        <div 
          className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl transition-all ${
            dragActive ? 'border-blue-500 bg-blue-900/20' : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
            <div className="text-center p-8">
                <UploadCloud size={64} className="mx-auto text-blue-400 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">بارگذاری فایل آموزشی</h3>
                <p className="text-slate-400 mb-6">پشتیبانی از PDF, Word, PowerPoint, Excel, CSV, JSON</p>
                
                <label className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl cursor-pointer transition-transform hover:scale-105 inline-block">
                    انتخاب فایل
                    <input 
                        type="file" 
                        className="hidden" 
                        onChange={handleChange}
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.json,.txt"
                    />
                </label>
            </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col h-full">
            <div className="bg-slate-800 p-4 rounded-xl flex justify-between items-center mb-4 border border-slate-700">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2 rounded-lg">
                        <FileText className="text-white" size={24} />
                    </div>
                    <div>
                        <h4 className="text-white font-medium">{file.name}</h4>
                        <span className="text-xs text-slate-400">آماده تحلیل و پرسش و پاسخ</span>
                    </div>
                </div>
                <button 
                    onClick={() => setFile(null)}
                    className="text-slate-400 hover:text-red-400 transition-colors p-2"
                >
                    <X size={20} />
                </button>
            </div>
            
            {/* Reuse Chat Interface but pass the file */}
            <div className="flex-1 min-h-0">
                <ChatInterface 
                    settings={settings}
                    uploadedFile={file}
                    addNotification={addNotification}
                />
            </div>
        </div>
      )}
    </div>
  );
};

export default FileAnalyzer;
