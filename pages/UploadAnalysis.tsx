
import React, { useState, useRef } from 'react';
import { Upload, FileType, CheckCircle, AlertCircle, Loader2, Search, BarChart3, ListChecks } from 'lucide-react';
import { analyzeSchoolReport } from '../services/geminiService';
import { saveAnalysis } from '../services/storageService';
import { useNavigate } from 'react-router-dom';

export const UploadAnalysis: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0); // 0: idle, 1: reading, 2: analyzing, 3: finalizing
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError('يرجى رفع ملف بصيغة PDF فقط لضمان دقة التحليل');
        return;
      }
      setFile(selectedFile);
      setError(null);
      setStep(0);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    
    try {
      setStep(1); // Reading file
      const base64Data = await convertToBase64(file);
      
      setStep(2); // Analyzing with AI
      const result = await analyzeSchoolReport(base64Data);
      
      setStep(3); // Finalizing
      saveAnalysis(result);
      
      // Artificial delay for smooth transition
      setTimeout(() => navigate('/reports'), 1000);
    } catch (err: any) {
      console.error(err);
      setStep(0);
      setError(err.message || 'فشل التحليل. تأكد أن الملف هو تقرير تقويم مدرسي رسمي وغير محمي بكلمة سر.');
    } finally {
      setLoading(false);
    }
  };

  const loadingSteps = [
    { icon: <Search className="w-5 h-5" />, label: "جاري قراءة صفحات التقرير واستخراج النصوص..." },
    { icon: <BarChart3 className="w-5 h-5" />, label: "تحليل النتائج الرقمية وبناء مصفوفة SWOT..." },
    { icon: <ListChecks className="w-5 h-5" />, label: "توليد خطط التحسين والمبادرات التشغيلية..." }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black text-slate-800">رفع وتحليل التقرير</h2>
        <p className="text-slate-500 font-medium">ارفع تقرير التقويم الخارجي الصادر من هيئة تقويم التعليم (PDF)</p>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200 text-center relative overflow-hidden">
        {loading && (
          <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 overflow-hidden">
            <div className="h-full bg-emerald-500 animate-[shimmer_2s_infinite] w-1/3"></div>
          </div>
        )}

        <div 
          className={`border-4 border-dashed rounded-[2rem] p-12 transition-all duration-300 ${
            file ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50'
          } cursor-pointer`}
          onClick={() => !loading && fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="application/pdf" 
            className="hidden" 
            disabled={loading}
          />
          
          <div className="flex flex-col items-center gap-6">
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center transition-transform duration-500 ${loading ? 'animate-bounce' : 'group-hover:scale-110'}`}>
              {loading ? (
                <Loader2 className="animate-spin w-10 h-10 text-emerald-600" />
              ) : file ? (
                <div className="bg-emerald-600 text-white w-full h-full rounded-3xl flex items-center justify-center shadow-lg">
                  <FileType size={40} />
                </div>
              ) : (
                <div className="bg-slate-100 text-slate-400 w-full h-full rounded-3xl flex items-center justify-center">
                  <Upload size={40} />
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-800">
                {file ? file.name : 'اسحب الملف هنا أو اضغط للاختيار'}
              </h3>
              {!loading && (
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">
                  يدعم فقط ملفات PDF الرسمية
                </p>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-2xl flex items-center gap-3 justify-center border border-red-100 animate-in shake duration-500">
            <AlertCircle size={20} />
            <span className="font-bold text-sm">{error}</span>
          </div>
        )}

        {loading && (
          <div className="mt-10 space-y-6 max-w-md mx-auto">
            {loadingSteps.map((s, i) => (
              <div key={i} className={`flex items-center gap-4 transition-opacity duration-500 ${step > i ? 'opacity-100' : step === i + 1 ? 'opacity-100' : 'opacity-30'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${step > i + 1 ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  {step > i + 1 ? <CheckCircle size={20} /> : s.icon}
                </div>
                <p className={`text-sm font-black text-right flex-1 ${step === i + 1 ? 'text-emerald-700' : 'text-slate-500'}`}>
                  {s.label}
                  {step === i + 1 && <span className="mr-2 inline-block animate-pulse">...</span>}
                </p>
              </div>
            ))}
          </div>
        )}

        {file && !loading && (
          <div className="mt-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
            <button
              onClick={handleAnalyze}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-12 py-4 rounded-2xl font-black shadow-2xl shadow-emerald-200 transition-all hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto"
            >
               <BarChart3 className="w-5 h-5" />
               تحليل التقرير وبناء الخطط
            </button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          { color: 'blue', title: 'دقة الاستخراج', desc: 'نظام متقدم لقراءة الجداول المعقدة والتقديرات اللفظية في تقارير الهيئة.' },
          { color: 'purple', title: 'ذكاء تربوي', desc: 'صياغة المبادرات بناءً على أحدث معايير الجودة والتميز في التعليم السعودي.' },
          { color: 'orange', title: 'توفير الوقت', desc: 'تحويل تقرير من 40 صفحة إلى خطة عمل تنفيذية في أقل من 60 ثانية.' }
        ].map((item, i) => (
          <div key={i} className={`bg-${item.color}-50/50 p-6 rounded-3xl border border-${item.color}-100 flex flex-col gap-3`}>
            <div className={`w-10 h-10 bg-${item.color}-500 text-white rounded-xl flex items-center justify-center shadow-md`}>
              <CheckCircle size={20} />
            </div>
            <h4 className={`font-black text-${item.color}-800`}>{item.title}</h4>
            <p className="text-sm text-slate-500 font-medium leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .shake { animation: shake 0.5s ease-in-out; }
      `}} />
    </div>
  );
};
