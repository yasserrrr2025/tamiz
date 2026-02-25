import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, Settings, FileUp, Printer, Target, MessageSquareMore, Megaphone } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
      isActive
        ? 'bg-emerald-600 text-white shadow-md'
        : 'text-slate-600 hover:bg-slate-100 hover:text-emerald-700'
    }`;

  return (
    <aside className="w-64 bg-white border-l border-slate-200 h-screen sticky top-0 flex flex-col no-print shadow-sm z-10 hidden md:flex">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <FileText className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">الخبير المدرسي</h1>
        </div>
        <p className="text-xs text-slate-500 mt-2 pr-1">نظام التحسين المستمر</p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-400 px-4 mb-2 mt-2">التحليل والتخطيط</div>
        <NavLink to="/" className={navClass}>
          <LayoutDashboard size={20} />
          <span>لوحة المعلومات</span>
        </NavLink>
        <NavLink to="/upload" className={navClass}>
          <FileUp size={20} />
          <span>رفع الملف والتحليل</span>
        </NavLink>
        <NavLink to="/priorities" className={navClass}>
          <Target size={20} />
          <span>مصفوفة الأولويات</span>
        </NavLink>

        <div className="text-xs font-semibold text-slate-400 px-4 mb-2 mt-4">الأدوات الذكية</div>
        <NavLink to="/advisor" className={navClass}>
          <MessageSquareMore size={20} />
          <span>المستشار الذكي</span>
        </NavLink>
        <NavLink to="/communication" className={navClass}>
          <Megaphone size={20} />
          <span>الاتصال المؤسسي</span>
        </NavLink>

        <div className="text-xs font-semibold text-slate-400 px-4 mb-2 mt-4">المخرجات</div>
        <NavLink to="/reports" className={navClass}>
          <Printer size={20} />
          <span>الخطط والتقارير</span>
        </NavLink>
        <NavLink to="/settings" className={navClass}>
          <Settings size={20} />
          <span>الإعدادات</span>
        </NavLink>
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 p-3 rounded-lg text-xs text-slate-500 text-center">
          الإصدار 2.0 (Pro)
          <br />
          مدعوم بواسطة Gemini AI
        </div>
      </div>
    </aside>
  );
};