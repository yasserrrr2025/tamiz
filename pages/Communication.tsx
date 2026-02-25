import React, { useState } from 'react';
import { getAnalysis } from '../services/storageService';
import { generateOfficialContent } from '../services/geminiService';
import { AnalysisResult } from '../types';
import { Copy, RefreshCw, Check, Megaphone, HeartHandshake, Twitter, FileText } from 'lucide-react';

export const Communication: React.FC = () => {
  const [data] = useState<AnalysisResult | null>(getAnalysis());
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeType, setActiveType] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (type: string) => {
    if (!data) return;
    setLoading(true);
    setActiveType(type);
    setContent('');
    try {
      const text = await generateOfficialContent(type, data);
      setContent(text);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!data) return <div className="p-8 text-center text-slate-500">يرجى تحليل ملف المدرسة أولاً.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">الاتصال المؤسسي</h2>
        <p className="text-slate-500">توليد خطابات ومحتوى إعلامي رسمي بنقرة واحدة</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <button 
          onClick={() => handleGenerate('congrats')}
          className={`p-6 rounded-xl border text-right transition-all ${activeType === 'congrats' ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500' : 'bg-white border-slate-200 hover:border-emerald-300'}`}
        >
          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center mb-4">
            <HeartHandshake />
          </div>
          <h3 className="font-bold text-slate-800">شكر وتهنئة</h3>
          <p className="text-sm text-slate-500 mt-1">خطاب للمعلمين بمناسبة نتائج التقويم</p>
        </button>

        <button 
          onClick={() => handleGenerate('parents')}
          className={`p-6 rounded-xl border text-right transition-all ${activeType === 'parents' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'bg-white border-slate-200 hover:border-blue-300'}`}
        >
          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
            <Megaphone />
          </div>
          <h3 className="font-bold text-slate-800">رسالة للأهالي</h3>
          <p className="text-sm text-slate-500 mt-1">رسالة طمأنة وتوضيح للخطط المستقبلية</p>
        </button>

        <button 
          onClick={() => handleGenerate('twitter')}
          className={`p-6 rounded-xl border text-right transition-all ${activeType === 'twitter' ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500' : 'bg-white border-slate-200 hover:border-sky-300'}`}
        >
          <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-lg flex items-center justify-center mb-4">
            <Twitter />
          </div>
          <h3 className="font-bold text-slate-800">تغريدة تويتر</h3>
          <p className="text-sm text-slate-500 mt-1">تغريدة احترافية للإعلان عن الإنجاز</p>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[300px] flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
          <span className="font-bold text-slate-700">محرر المحتوى</span>
          {content && (
            <button 
              onClick={copyToClipboard} 
              className="text-sm flex items-center gap-2 text-slate-600 hover:text-emerald-600 px-3 py-1 rounded hover:bg-white border border-transparent hover:border-slate-200 transition"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'تم النسخ' : 'نسخ النص'}
            </button>
          )}
        </div>
        
        <div className="flex-1 p-6">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3">
              <RefreshCw className="animate-spin" size={32} />
              <p>جاري صياغة المحتوى...</p>
            </div>
          ) : content ? (
            <textarea 
              className="w-full h-full min-h-[250px] resize-none focus:outline-none text-slate-800 leading-relaxed text-lg"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            ></textarea>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2">
              <FileText className="w-12 h-12 opacity-50" />
              <p>اختر نوع الخطاب للبدء</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};