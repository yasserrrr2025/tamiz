import React, { useEffect, useState } from 'react';
import { getAnalysis, getStaffConfig, saveAnalysis } from '../services/storageService';
import { rewriteAsSmartGoal } from '../services/geminiService';
import { AnalysisResult, StaffConfig, PlanAction } from '../types';
import { Printer, FileWarning, Clock, Trash2, ChevronDown, ChevronUp, Link as LinkIcon, ShieldCheck, ShieldAlert, Zap, Target, Wand2, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';

type Tab = 'swot' | 'developments' | 'improvement' | 'operational' | 'followup' | 'indicators';

export const Reports: React.FC = () => {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [staff, setStaff] = useState<StaffConfig | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('swot');
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>({});
  const [isRewriting, setIsRewriting] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setData(getAnalysis());
    setStaff(getStaffConfig());
  }, []);

  const handleUpdatePlans = (newPlans: PlanAction[], type: 'improvement' | 'operational') => {
    if (!data) return;
    const newData = { ...data, [type === 'improvement' ? 'improvementPlan' : 'operationalPlan']: newPlans };
    setData(newData);
    saveAnalysis(newData);
  };

  const addRow = (domain: string, type: 'improvement' | 'operational') => {
    if (!data) return;
    const currentPlans = type === 'improvement' ? (data.improvementPlan || []) : (data.operationalPlan || []);
    const newRow: PlanAction = {
      id: Math.random().toString(36).substr(2, 9),
      domain,
      objective: '',
      action: '',
      executionTime: '',
      responsibility: '',
      indicators: '',
      impactScore: 5,
      effortScore: 5,
      planType: type,
      status: 'pending',
      progress: 0,
      evidence: ''
    };
    handleUpdatePlans([...currentPlans, newRow], type);
  };

  const removeRow = (id: string, type: 'improvement' | 'operational') => {
    if (!data) return;
    const currentPlans = type === 'improvement' ? (data.improvementPlan || []) : (data.operationalPlan || []);
    handleUpdatePlans(currentPlans.filter(p => p.id !== id), type);
  };

  const updateRowField = (id: string, field: keyof PlanAction, value: any, type: 'improvement' | 'operational') => {
    if (!data) return;
    const currentPlans = type === 'improvement' ? (data.improvementPlan || []) : (data.operationalPlan || []);
    const newPlans = currentPlans.map(p => p.id === id ? { ...p, [field]: value } : p);
    handleUpdatePlans(newPlans, type);
  };

  const toggleDomain = (domain: string) => {
    setExpandedDomains(prev => ({ ...prev, [domain]: !prev[domain] }));
  };

  const handleRewriteSmartGoal = async (id: string, currentObjective: string, domain: string, type: 'improvement' | 'operational') => {
    if (!currentObjective.trim()) return;
    
    setIsRewriting(prev => ({ ...prev, [id]: true }));
    try {
      const smartGoal = await rewriteAsSmartGoal(currentObjective, domain);
      updateRowField(id, 'objective', smartGoal, type);
    } catch (error) {
      console.error("Failed to rewrite goal", error);
    } finally {
      setIsRewriting(prev => ({ ...prev, [id]: false }));
    }
  };

  if (!data) {
     return (
        <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
             <FileWarning className="w-12 h-12 text-slate-300" />
             <p className="text-slate-500">لا توجد تقارير متاحة. يرجى تحليل ملف أولاً.</p>
             <Link to="/upload" className="text-emerald-600 underline">الذهاب للتحليل</Link>
        </div>
     );
  }

  const domains = ['القيادة المدرسية', 'التعليم والتعلم', 'نواتج التعلم', 'البيئة المدرسية'];

  const OfficialHeader = () => (
    <div className="flex justify-between items-start mb-6 text-[11px] font-bold border-b-2 border-slate-900 pb-2">
      <div className="text-right space-y-0.5">
        <p>المملكة العربية السعودية</p>
        <p>وزارة التعليم</p>
        <p>إدارة التعليم بـ {String(data.metadata?.city || '...')}</p>
        <p>مدرسة {String(data.metadata?.schoolName || '...')}</p>
      </div>
      <div className="flex flex-col items-center">
        <img src="https://www.raed.net/img?id=1487444" alt="Logo" className="w-24 h-20 object-contain mb-1" />
        <p className="text-[9px]">لجنة التميز والجودة</p>
      </div>
      <div className="text-left space-y-0.5">
        <p>التاريخ: {new Date().toLocaleDateString('ar-SA')}</p>
        <p>الرقم الوزاري: {String(data.metadata?.ministryId || '...')}</p>
      </div>
    </div>
  );

  const PlanSection = ({ type }: { type: 'improvement' | 'operational' }) => {
    const plans = type === 'improvement' ? (data.improvementPlan || []) : (data.operationalPlan || []);
    return (
      <div className="space-y-8">
        {domains.map(domain => {
          const domainPlans = plans.filter(p => p.domain === domain);
          const isExpanded = expandedDomains[domain] !== false;
          return (
            <div key={domain} className="break-after-page mb-8">
              <div className="print-only"><OfficialHeader /></div>
              <div className="flex justify-between items-center mb-4 no-print bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleDomain(domain)} className="p-1 hover:bg-white rounded transition">
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  <h3 className="font-bold text-slate-800 border-r-4 border-emerald-500 pr-2">{String(domain)}</h3>
                </div>
                <button onClick={() => addRow(domain, type)} className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold">إضافة إجراء</button>
              </div>
              {isExpanded && (
                <div className="overflow-x-auto rounded-lg border border-slate-300">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-800 text-white">
                        <th className="border border-slate-400 p-2 w-[20%]">الهدف</th>
                        <th className="border border-slate-400 p-2 w-[35%]">الإجراء</th>
                        <th className="border border-slate-400 p-2 w-[15%]">المسؤول</th>
                        <th className="border border-slate-400 p-2 w-[15%]">المؤشر</th>
                        <th className="border border-slate-400 p-2 no-print"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {domainPlans.map(row => (
                        <tr key={row.id} className="odd:bg-white even:bg-slate-50 relative group">
                          <td className="border border-slate-300 p-2 align-top relative">
                            <textarea 
                              value={String(row.objective)} 
                              onChange={(e) => updateRowField(row.id, 'objective', e.target.value, type)} 
                              className="w-full bg-transparent resize-none focus:outline-none no-print min-h-[60px] pr-6" 
                            />
                            <button 
                              onClick={() => handleRewriteSmartGoal(row.id, String(row.objective), domain, type)}
                              disabled={isRewriting[row.id] || !row.objective}
                              title="إعادة صياغة كهدف ذكي (SMART)"
                              className="absolute top-2 right-2 text-indigo-400 hover:text-indigo-600 disabled:opacity-50 transition-colors no-print"
                            >
                              {isRewriting[row.id] ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                            </button>
                            <div className="hidden print:block whitespace-pre-wrap text-[11px] leading-relaxed">{String(row.objective)}</div>
                          </td>
                          <td className="border border-slate-300 p-2 align-top">
                            <textarea 
                              value={String(row.action)} 
                              onChange={(e) => updateRowField(row.id, 'action', e.target.value, type)} 
                              className="w-full bg-transparent resize-none focus:outline-none font-medium no-print min-h-[60px]" 
                            />
                            <div className="hidden print:block whitespace-pre-wrap text-[11px] font-medium leading-relaxed">{String(row.action)}</div>
                          </td>
                          <td className="border border-slate-300 p-2 text-center font-bold text-emerald-800 align-top">
                            <textarea 
                              value={String(row.responsibility)} 
                              onChange={(e) => updateRowField(row.id, 'responsibility', e.target.value, type)} 
                              className="w-full bg-transparent text-center resize-none focus:outline-none no-print min-h-[60px]" 
                            />
                            <div className="hidden print:block whitespace-pre-wrap text-[11px] leading-relaxed">{String(row.responsibility)}</div>
                          </td>
                          <td className="border border-slate-300 p-2 text-center text-slate-700 font-medium align-top">
                            <textarea 
                              value={String(row.indicators)} 
                              onChange={(e) => updateRowField(row.id, 'indicators', e.target.value, type)} 
                              className="w-full bg-transparent text-center resize-none focus:outline-none no-print min-h-[60px]" 
                            />
                            <div className="hidden print:block whitespace-pre-wrap text-[11px] leading-relaxed">{String(row.indicators)}</div>
                          </td>
                          <td className="border border-slate-300 p-2 no-print text-center align-middle">
                            <button onClick={() => removeRow(row.id, type)} className="text-slate-300 hover:text-red-500">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              
              <div className="hidden print:grid grid-cols-3 gap-4 mt-8 text-center text-[10px] font-bold">
                 <div className="border border-slate-200 p-4 rounded-lg">
                   <p className="mb-8">وكيل الشؤون التعليمية</p>
                   <p className="border-t pt-2">{String(staff?.educationAgent || '.........................')}</p>
                 </div>
                 <div className="border border-slate-200 p-4 rounded-lg">
                   <p className="mb-8">منسق التميز والجودة</p>
                   <p className="border-t pt-2">{String(staff?.activityLeader || '.........................')}</p>
                 </div>
                 <div className="border border-slate-200 p-4 rounded-lg">
                   <p className="mb-8">مدير المدرسة</p>
                   <p className="border-t pt-2">{String(staff?.managerName || '.........................')}</p>
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const FollowUpDashboard = () => {
    const allPlans = [...(data.improvementPlan || []), ...(data.operationalPlan || [])];
    
    const updateStatus = (id: string, field: keyof PlanAction, value: any) => {
        const isImprovement = (data.improvementPlan || []).some(p => p.id === id);
        updateRowField(id, field, value, isImprovement ? 'improvement' : 'operational');
    };

    return (
      <div className="space-y-6">
        <div className="print-only"><OfficialHeader /></div>
        <div className="bg-slate-900 text-white p-6 rounded-2xl no-print flex justify-between items-center">
            <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Clock className="text-emerald-400" /> متابعة الشواهد والإنجاز
                </h3>
                <p className="text-slate-400 text-sm">توثيق العمل الفعلي لكل مبادرة (تحسين وتشغيلية)</p>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-xs font-bold">إجمالي المبادرات: {allPlans.length}</span>
            </div>
        </div>

        <div className="grid gap-4">
            {allPlans.map(row => (
                <div key={row.id} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-all border-r-8 border-r-emerald-500 break-inside-avoid">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${row.planType === 'improvement' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                                    {row.planType === 'improvement' ? 'تحسين' : 'تشغيلية'}
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">{String(row.domain)}</span>
                            </div>
                            <h4 className="font-bold text-slate-800 mb-1">{String(row.objective)}</h4>
                            <p className="text-xs text-slate-500 mb-4">{String(row.action)}</p>
                            
                            <div>
                                <p className="text-[10px] text-slate-400 mb-1 font-bold uppercase no-print">رابط الدليل (شواهد التنفيذ)</p>
                                <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100 no-print">
                                    <LinkIcon size={14} className="text-slate-400" />
                                    <input 
                                        type="text" 
                                        placeholder="الصق رابط الدليل هنا (Drive أو SharePoint)..."
                                        value={String(row.evidence || '')}
                                        onChange={(e) => updateStatus(row.id, 'evidence', e.target.value)}
                                        className="bg-transparent text-xs w-full focus:outline-none"
                                    />
                                </div>
                                {row.evidence && row.evidence.trim() !== '' && (
                                    <div className="mt-4 flex items-center gap-4 p-3 bg-slate-50 border border-slate-200 rounded-xl w-fit">
                                        <div className="bg-white p-1 rounded-lg shadow-sm border border-slate-100">
                                            <QRCodeSVG value={row.evidence} size={64} />
                                        </div>
                                        <div className="text-xs">
                                            <p className="font-bold text-slate-700 mb-1">امسح الرمز للوصول للشاهد</p>
                                            <a href={row.evidence} target="_blank" rel="noreferrer" className="text-emerald-600 hover:underline break-all block max-w-[200px] truncate" dir="ltr">
                                                {row.evidence}
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="md:w-64 border-r border-slate-100 pr-6 space-y-4">
                            <div className="no-print">
                                <p className="text-[10px] text-slate-400 mb-2 font-bold uppercase">حالة المبادرة</p>
                                <select 
                                    value={String(row.status || 'pending')} 
                                    onChange={(e) => updateStatus(row.id, 'status', e.target.value)}
                                    className="w-full text-[11px] font-bold border-slate-200 rounded-lg p-1.5 focus:ring-emerald-500 bg-slate-50"
                                >
                                    <option value="pending">لم يبدأ</option>
                                    <option value="in_progress">قيد التنفيذ</option>
                                    <option value="completed">مكتمل ✅</option>
                                    <option value="delayed">متأخر ⚠️</option>
                                </select>
                            </div>
                            <div className="hidden print:block">
                                <p className="text-[10px] text-slate-400 mb-1 font-bold uppercase">حالة المبادرة</p>
                                <p className="text-xs font-bold text-slate-800">
                                    {row.status === 'completed' ? 'مكتمل ✅' : row.status === 'in_progress' ? 'قيد التنفيذ' : row.status === 'delayed' ? 'متأخر ⚠️' : 'لم يبدأ'}
                                </p>
                            </div>
                            <div className="no-print">
                                <div className="flex justify-between items-center mb-1">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">نسبة الإنجاز</p>
                                    <span className="text-[10px] font-bold text-emerald-600">{Number(row.progress) || 0}%</span>
                                </div>
                                <input 
                                    type="range" min="0" max="100" 
                                    value={Number(row.progress) || 0}
                                    onChange={(e) => updateStatus(row.id, 'progress', parseInt(e.target.value))}
                                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                            </div>
                            <div className="hidden print:block">
                                <div className="flex justify-between items-center mb-1">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">نسبة الإنجاز</p>
                                    <span className="text-[10px] font-bold text-emerald-600">{Number(row.progress) || 0}%</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500" style={{ width: `${Number(row.progress) || 0}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    );
  };

  const swotSections = [
    {t:'نقاط القوة', c:'emerald', icon: <ShieldCheck />, d: data?.swot?.strengths || []},
    {t:'نقاط الضعف', c:'red', icon: <ShieldAlert />, d: data?.swot?.weaknesses || []},
    {t:'الفرص المتاحة', c:'blue', icon: <Zap />, d: data?.swot?.opportunities || []},
    {t:'التحديات المحتملة', c:'orange', icon: <Target />, d: data?.swot?.threats || []}
  ];

  return (
    <div className="pb-24">
      <div className="flex justify-between items-center mb-8 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">الخطط والتقارير الرسمية</h2>
          <p className="text-slate-500">إدارة المبادرات واعتماد الخطط التطويرية والتشغيلية</p>
        </div>
        <button onClick={() => window.print()} className="bg-slate-900 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-lg">
          <Printer size={18} /> طباعة التقرير
        </button>
      </div>

      <div className="flex border-b-2 border-slate-200 mb-8 no-print overflow-x-auto gap-2 bg-white/50 p-1 rounded-t-xl">
        {['swot', 'indicators', 'developments', 'improvement', 'operational', 'followup'].map((t) => (
          <button 
            key={t}
            onClick={() => setActiveTab(t as Tab)}
            className={`px-8 py-4 font-bold text-sm transition-all rounded-t-xl border-b-4 whitespace-nowrap ${activeTab === t ? 'border-emerald-600 text-emerald-700 bg-emerald-50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            {t === 'swot' ? 'SWOT' : t === 'indicators' ? 'معالجة المؤشرات' : t === 'developments' ? 'أشياء يمكن تطويرها' : t === 'improvement' ? 'تحسين' : t === 'operational' ? 'تشغيلية' : 'الشواهد والمتابعة'}
          </button>
        ))}
      </div>

      <div className="bg-white p-6 md:p-12 rounded-3xl shadow-sm border border-slate-200 min-h-[700px] print:p-0 print:border-none print:shadow-none">
        {activeTab === 'swot' && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <div className="print-only"><OfficialHeader /></div>
            <div className="text-center space-y-2 mb-10">
                <h3 className="text-2xl font-black text-slate-800 underline decoration-emerald-500 decoration-4 underline-offset-8 uppercase tracking-widest">مصفوفة التحليل الرباعي SWOT</h3>
                <p className="text-slate-500 font-bold">بناء الاستراتيجية المدرسية بناءً على نتائج التقييم الخارجي</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
                {swotSections.map((s,i)=>(
                    <div key={i} className={`group relative border-2 border-${s.c}-100 rounded-[2rem] p-8 bg-${s.c}-50/10 hover:bg-white hover:shadow-xl hover:shadow-${s.c}-500/5 transition-all duration-500`}>
                        <div className={`absolute -top-5 -right-5 w-12 h-12 bg-${s.c}-500 text-white rounded-2xl flex items-center justify-center shadow-lg transform rotate-6 group-hover:rotate-0 transition-transform`}>
                            {s.icon}
                        </div>
                        <h4 className={`font-black text-xl text-${String(s.c)}-700 mb-6 flex items-center gap-3`}>
                            {String(s.t)}
                        </h4>
                        <ul className="space-y-4">
                            {s.d && s.d.length > 0 ? s.d.map((item: any, idx: number)=>(
                                <li key={idx} className="flex items-start gap-3">
                                    <div className={`w-1.5 h-1.5 rounded-full bg-${String(s.c)}-400 mt-2 shrink-0`}></div>
                                    <div className="text-sm">
                                        <p className="font-black text-slate-800 mb-0.5">{String(item.point)}</p>
                                        <p className="text-slate-500 font-medium leading-relaxed">{String(item.description)}</p>
                                    </div>
                                </li>
                            )) : (
                                <li className="flex flex-col items-center justify-center py-10 opacity-40">
                                    <FileWarning size={32} className="mb-2 text-slate-300" />
                                    <p className="text-xs font-bold text-slate-400">لا توجد بيانات مستخرجة</p>
                                </li>
                            )}
                        </ul>
                    </div>
                ))}
            </div>
          </div>
        )}
        {activeTab === 'indicators' && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <div className="print-only"><OfficialHeader /></div>
            <div className="text-center space-y-2 mb-10">
                <h3 className="text-2xl font-black text-slate-800 underline decoration-indigo-500 decoration-4 underline-offset-8 uppercase tracking-widest">معالجة وتعزيز المؤشرات</h3>
                <p className="text-slate-500 font-bold">خطط معالجة لمستويات (التهيئة، الانطلاق، التقدم) وخطط تعزيز لمستوى (التميز)</p>
            </div>
            
            <div className="grid gap-6">
                {data?.indicatorsHandling && data.indicatorsHandling.length > 0 ? data.indicatorsHandling.map((ind, idx) => {
                    const isExcellence = ind.level.includes('التميز');
                    const color = isExcellence ? 'emerald' : ind.level.includes('التقدم') ? 'blue' : ind.level.includes('الانطلاق') ? 'orange' : 'red';
                    
                    return (
                        <div key={idx} className={`bg-white border-2 border-${color}-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden`}>
                            <div className={`absolute top-0 right-0 w-2 h-full bg-${color}-500`}></div>
                            <div className="flex flex-col md:flex-row gap-6 items-start">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-black bg-${color}-100 text-${color}-700`}>
                                            {String(ind.level)}
                                        </span>
                                        <h4 className="font-bold text-slate-800 text-lg">{String(ind.indicatorName)}</h4>
                                    </div>
                                    <div className={`bg-${color}-50 p-4 rounded-xl border border-${color}-100`}>
                                        <p className="text-xs font-bold text-slate-500 mb-2 uppercase">
                                            {isExcellence ? 'خطة التعزيز المقترحة:' : 'خطة المعالجة المقترحة:'}
                                        </p>
                                        <p className="text-sm text-slate-700 font-medium leading-relaxed">
                                            {String(ind.actionPlan)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                }) : (
                    <div className="flex flex-col items-center justify-center py-20 opacity-40 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        <FileWarning size={48} className="mb-4 text-slate-300" />
                        <p className="text-sm font-bold text-slate-400">لا توجد بيانات معالجة مؤشرات مستخرجة. قد تحتاج لإعادة تحليل الملف.</p>
                    </div>
                )}
            </div>
          </div>
        )}
        {activeTab === 'developments' && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <div className="print-only"><OfficialHeader /></div>
            <div className="text-center space-y-2 mb-10">
                <h3 className="text-2xl font-black text-slate-800 underline decoration-blue-500 decoration-4 underline-offset-8 uppercase tracking-widest">أشياء يمكن تطويرها</h3>
                <p className="text-slate-500 font-bold">أبرز المجالات والمقترحات للتحسين والتطوير المستمر</p>
            </div>
            
            <div className="bg-blue-50/30 border-2 border-blue-100 rounded-[2rem] p-8">
                <ul className="space-y-6">
                    {data?.recommendations && data.recommendations.length > 0 ? data.recommendations.map((rec: string, idx: number)=>(
                        <li key={idx} className="flex items-start gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 font-black text-lg">
                                {idx + 1}
                            </div>
                            <div className="text-sm pt-2">
                                <p className="font-bold text-slate-700 leading-relaxed">{String(rec)}</p>
                            </div>
                        </li>
                    )) : (
                        <li className="flex flex-col items-center justify-center py-10 opacity-40">
                            <FileWarning size={32} className="mb-2 text-slate-300" />
                            <p className="text-xs font-bold text-slate-400">لا توجد مقترحات تطويرية مستخرجة</p>
                        </li>
                    )}
                </ul>
            </div>
          </div>
        )}
        {activeTab === 'improvement' && <PlanSection type="improvement" />}
        {activeTab === 'operational' && <PlanSection type="operational" />}
        {activeTab === 'followup' && <FollowUpDashboard />}
      </div>
    </div>
  );
};