import React, { useEffect, useState } from 'react';
import { getAnalysis } from '../services/storageService';
import { AnalysisResult, PlanAction } from '../types';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine, Label } from 'recharts';
import { Target, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Priorities: React.FC = () => {
  const [data, setData] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    setData(getAnalysis());
  }, []);

  if (!data || (!data.improvementPlan?.length && !data.operationalPlan?.length)) {
     return (
        <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
             <Target className="w-12 h-12 text-slate-300" />
             <p className="text-slate-500">لا توجد بيانات متاحة للمصفوفة. يرجى تحليل ملف أولاً.</p>
        </div>
     );
  }

  // Transform both plans to chart data
  const allPlans = [...(data.improvementPlan || []), ...(data.operationalPlan || [])];
  const chartData = allPlans
    .filter(item => item.objective && item.objective.trim() !== '')
    .map((item, index) => {
      // Stable fallback based on index if score is missing
      const fallbackEffort = (index % 5) + 2; 
      const fallbackImpact = (index % 4) + 6;
      
      return {
        x: item.effortScore || fallbackEffort,
        y: item.impactScore || fallbackImpact,
        z: 100, // Bubble size
        name: item.objective,
        fullItem: item
      };
    });

  const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg max-w-xs" dir="rtl">
          <p className="font-bold text-xs text-slate-800 mb-1">{data.name}</p>
          <div className="flex gap-2 text-[10px] text-slate-500">
            <span>الأثر: {data.y}</span>
            <span>الجهد: {data.x}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">مصفوفة الأولويات</h2>
          <p className="text-slate-500">تحليل المهام بناءً على (الأثر المتوقع) مقابل (الجهد المبذول)</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-[500px] relative">
           {/* Quadrant Labels */}
           <div className="absolute top-8 left-8 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded z-10">مكاسب سريعة (أثر عالي / جهد قليل)</div>
           <div className="absolute top-8 right-8 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded z-10">مشاريع كبرى (أثر عالي / جهد عالي)</div>
           <div className="absolute bottom-8 left-8 text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded z-10">أعمال روتينية (أثر منخفض / جهد قليل)</div>
           <div className="absolute bottom-8 right-8 text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded z-10">مضيعة للوقت (أثر منخفض / جهد عالي)</div>

           <div dir="ltr" className="w-full h-full">
             <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" name="الجهد" unit="" domain={[0, 10]} label={{ value: 'صعوبة التنفيذ (الجهد)', position: 'insideBottom', offset: -10 }} />
                <YAxis type="number" dataKey="y" name="الأثر" unit="" domain={[0, 10]} label={{ value: 'الأثر المتوقع', angle: -90, position: 'insideLeft' }} />
                <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                <ReferenceLine x={5} stroke="#cbd5e1" strokeDasharray="3 3" />
                <ReferenceLine y={5} stroke="#cbd5e1" strokeDasharray="3 3" />
                <Scatter name="Tasks" data={chartData} fill="#8884d8">
                  {chartData.map((entry, index) => {
                      let fill = '#94a3b8';
                      if (entry.y >= 5 && entry.x < 5) fill = '#10b981'; // Green
                      else if (entry.y >= 5 && entry.x >= 5) fill = '#3b82f6'; // Blue
                      else if (entry.y < 5 && entry.x >= 5) fill = '#ef4444'; // Red
                      
                      return <Cell key={`cell-${index}`} fill={fill} />;
                  })}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 overflow-y-auto max-h-[500px]">
            <h3 className="font-bold text-slate-800 mb-4 border-b pb-2">توصيات التنفيذ</h3>
            <div className="space-y-4">
                {/* Quick Wins */}
                <div>
                    <h4 className="text-sm font-bold text-emerald-700 mb-2 flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        مكاسب سريعة (ابدأ بها فوراً)
                    </h4>
                    <ul className="space-y-2">
                        {chartData.filter(d => d.y >= 5 && d.x < 5).length === 0 && <li className="text-xs text-slate-400">لا يوجد مهام في هذا التصنيف</li>}
                        {chartData.filter(d => d.y >= 5 && d.x < 5).map((d, i) => (
                            <li key={i} className="text-xs bg-emerald-50 p-2 rounded border border-emerald-100 text-slate-700">
                                {d.name}
                            </li>
                        ))}
                    </ul>
                </div>

                 {/* Major Projects */}
                 <div>
                    <h4 className="text-sm font-bold text-blue-700 mb-2 flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        مشاريع كبرى (خطط لها جيداً)
                    </h4>
                    <ul className="space-y-2">
                        {chartData.filter(d => d.y >= 5 && d.x >= 5).length === 0 && <li className="text-xs text-slate-400">لا يوجد مهام في هذا التصنيف</li>}
                        {chartData.filter(d => d.y >= 5 && d.x >= 5).map((d, i) => (
                            <li key={i} className="text-xs bg-blue-50 p-2 rounded border border-blue-100 text-slate-700">
                                {d.name}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            
            <div className="mt-6 pt-4 border-t">
                <Link to="/reports" className="flex items-center justify-center gap-2 text-sm text-slate-600 hover:text-emerald-600 w-full p-2 rounded hover:bg-slate-50">
                    <span>الذهاب لجدول الخطة</span>
                    <ArrowRight size={16} />
                </Link>
            </div>
        </div>
      </div>
    </div>
  );
};