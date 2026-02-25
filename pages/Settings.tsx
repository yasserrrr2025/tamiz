import React, { useState, useEffect } from 'react';
import { getStaffConfig, saveStaffConfig } from '../services/storageService';
import { StaffConfig } from '../types';
import { Save, Users } from 'lucide-react';

export const Settings: React.FC = () => {
  const [staff, setStaff] = useState<StaffConfig>({
    managerName: '',
    educationAgent: '',
    studentAgent: '',
    activityLeader: ''
  });
  
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const data = getStaffConfig();
    if (data) setStaff(data);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStaff({ ...staff, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSave = () => {
    saveStaffConfig(staff);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
            <Users size={24} />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-slate-800">بيانات لجنة التميز</h2>
            <p className="text-slate-500">تكوين أسماء اللجنة لاعتماد التقارير المطبوعة</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <div className="grid gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">مدير المدرسة (رئيس اللجنة)</label>
            <input 
              type="text" 
              name="managerName"
              value={staff.managerName}
              onChange={handleChange}
              placeholder="الاسم الثلاثي"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">وكيل الشؤون التعليمية</label>
              <input 
                type="text" 
                name="educationAgent"
                value={staff.educationAgent}
                onChange={handleChange}
                placeholder="الاسم الثلاثي"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">وكيل شؤون الطلاب</label>
              <input 
                type="text" 
                name="studentAgent"
                value={staff.studentAgent}
                onChange={handleChange}
                placeholder="الاسم الثلاثي"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">منسق الجودة والتميز</label>
            <input 
              type="text" 
              name="activityLeader"
              value={staff.activityLeader}
              onChange={handleChange}
              placeholder="الاسم الثلاثي"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div className="pt-6 border-t flex items-center justify-between">
            <div className={`text-emerald-600 font-bold text-sm transition-opacity ${saved ? 'opacity-100' : 'opacity-0'}`}>
                ✓ تم حفظ بيانات اللجنة بنجاح
            </div>
            <button 
                onClick={handleSave}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-emerald-100 transition-all active:scale-95"
            >
                <Save size={18} />
                حفظ الإعدادات
            </button>
        </div>
      </div>
      
      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-700 leading-relaxed">
          <p className="font-bold mb-1">تلميح:</p>
          البيانات المدخلة هنا ستظهر تلقائياً في خانة التواقيع في أسفل جداول الخطط عند الطباعة لتسهيل عملية الاعتماد الرسمي.
      </div>
    </div>
  );
};