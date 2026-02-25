import React, { useEffect, useState } from 'react';
import { getAnalysis } from '../services/storageService';
import { AnalysisResult } from '../types';
import { 
  School, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  Target, 
  ArrowUpRight, 
  Activity, 
  Calendar,
  Zap,
  LayoutGrid,
  ChevronLeft,
  Star,
  Megaphone
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const stored = getAnalysis();
    if (stored) setData(stored);
  }, []);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center">
          <School className="w-12 h-12 text-slate-300" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-700">مرحباً بك في الخبير المدرسي</h2>
          <p className="text-slate-500 max-w-sm">لم نجد أي بيانات سابقة. ابدأ برفع تقرير التقويم المدرسي (PDF) للحصول على تحليل ذكي وخطط عمل فورية.</p>
        </div>
        <Link to="/upload" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-100 transition-all active:scale-95 flex items-center gap-2">
          <Target size={20} />
          بدء التحليل الأول
        </Link>
      </div>
    );
  }

  const allPlans = [...(data.improvementPlan || []), ...(data.operationalPlan || [])];
  const avgProgress = allPlans.length > 0 ? Math.round(allPlans.reduce((acc, p) => acc + (Number(p.progress) || 0), 0) / allPlans.length) : 0;
  const completed = allPlans.filter(p => p.status === 'completed').length;
  const inProgress = allPlans.filter(p => p.status === 'in_progress').length;

  const getStatusInfo = (score: number) => {
    if (score >= 90) return { label: 'متميز', color: 'emerald', bg: 'bg-emerald-500' };
    if (score >= 75) return { label: 'جيد جداً', color: 'blue', bg: 'bg-blue-500' };
    if (score >= 50) return { label: 'جيد', color: 'orange', bg: 'bg-orange-500' };
    return { label: 'يحتاج تحسين', color: 'red', bg: 'bg-red-500' };
  };

  const status = getStatusInfo(Number(data.metadata.overallScore) || 0);
  const chartData = data.domains?.length > 0 ? data.domains.map(d => ({ subject: String(d.name), A: Number(d.score) || 0 })) : [];

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-700">
      <section className="relative bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className={`absolute top-0 right-0 w-3 h-full ${status.bg}`}></div>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div className="flex items-center gap-6">
            <div className={`w-24 h-24 ${status.bg} text-white rounded-3xl flex items-center justify-center shadow-2xl shadow-slate-200 shrink-0 transform -rotate-3`}>
              <School size={48} />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-none">{String(data.metadata.schoolName)}</h2>
                <div className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-black text-white shadow-md ${status.bg}`}>
                  <Star size={14} fill="currentColor" />
                  {status.label}
                </div>
              </div>
              <p className="text-slate-500 flex items-center gap-2 font-bold text-lg">
                <LayoutGrid size={20} className="text-emerald-600" />
                مكتب التعليم {String(data.metadata.educationOffice)} | {String(data.metadata.city)}
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 flex items-center gap-4 flex-1">
              <div className="bg-white p-2.5 rounded-xl shadow-sm"><Calendar size={20} className="text-slate-400" /></div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">تاريخ التقييم</p>
                <p className="text-md font-black text-slate-700">{String(data.metadata.evaluationDate)}</p>
              </div>
            </div>
            <div className="bg-emerald-50 px-6 py-4 rounded-2xl border border-emerald-100 flex items-center gap-4 flex-1">
              <div className="bg-white p-2.5 rounded-xl shadow-sm"><Zap size={20} className="text-emerald-600" /></div>
              <div className="text-right">
                <p className="text-[10px] text-emerald-600/60 font-black uppercase tracking-widest">الرقم الوزاري</p>
                <p className="text-md font-black text-emerald-800">{String(data.metadata.ministryId)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: 'التقييم العام', value: `${Number(data.metadata.overallScore) || 0}%`, icon: <Award />, color: 'blue', desc: 'أداء المدرسة الكلي' },
          { label: 'نسبة الإنجاز', value: `${avgProgress}%`, icon: <TrendingUp />, color: 'emerald', desc: 'إجمالي تنفيذ الخطط' },
          { label: 'مهام جارية', value: String(inProgress), icon: <Activity />, color: 'orange', desc: 'مبادرات قيد العمل' },
          { label: 'المبادرات المكتملة', value: String(completed), icon: <CheckCircle2 />, color: 'purple', desc: 'تم إنجازها بنجاح' },
        ].map((kpi, i) => (
          <div key={i} className="group relative bg-white p-7 rounded-[2rem] shadow-sm border border-slate-200 hover:border-emerald-200 transition-all duration-500">
            <div className="flex justify-between items-start mb-6">
              <div className={`w-14 h-14 bg-slate-50 text-slate-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all duration-500`}>
                {React.cloneElement(kpi.icon as React.ReactElement<{ size?: number }>, { size: 28 })}
              </div>
              <div className="bg-slate-50 p-2 rounded-xl text-slate-300">
                <ArrowUpRight size={20} />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{kpi.label}</p>
              <h4 className="text-4xl font-black text-slate-800 leading-none">{kpi.value}</h4>
              <p className="text-xs text-slate-500 font-bold pt-2">{kpi.desc}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-slate-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                <Target className="text-emerald-600" />
                تحليل أداء المجالات
              </h3>
              <p className="text-sm text-slate-400 font-bold">مقارنة الدرجات الفعلية مقابل المستهدفات</p>
            </div>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              {data.domains.map((domain, i) => (
                <div key={i} className="group space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-black text-slate-700">{String(domain.name)}</span>
                    <span className="text-sm font-black bg-slate-50 text-slate-700 px-2 py-0.5 rounded-lg">
                      {Number(domain.score) || 0}%
                    </span>
                  </div>
                  <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className={`h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out`} 
                      style={{ width: `${Number(domain.score) || 0}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="h-80 bg-slate-50/50 rounded-[2.5rem] p-6 border border-slate-100 relative overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                  <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 900 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Radar name="الأداء" dataKey="A" stroke="#10b981" strokeWidth={3} fill="#10b981" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 text-white p-8 md:p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden group h-full">
            <div className="relative z-10 space-y-8">
              <div className="space-y-1">
                <h3 className="text-2xl font-black flex items-center gap-3">
                  <Zap className="text-orange-400" />
                  توصيات الخبير
                </h3>
                <p className="text-slate-400 text-sm font-bold">حلول ذكية بناءً على تقييمك الحالي</p>
              </div>

              <div className="space-y-4">
                {(data.recommendations || []).slice(0, 4).map((rec, i) => (
                  <div key={i} className="p-5 bg-white/5 border border-white/10 rounded-[1.5rem]">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 bg-emerald-500 text-white rounded-xl flex items-center justify-center font-black text-xs shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-[13px] text-slate-200 leading-relaxed font-bold">
                        {typeof rec === 'string' ? rec : String(rec)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link to="/advisor" className="flex items-center justify-center gap-3 w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-black text-sm transition-all group/btn">
                استشر الذكاء الاصطناعي
                <ChevronLeft size={18} className="group-hover/btn:-translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};