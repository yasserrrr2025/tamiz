import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Menu, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-cairo">
      <Sidebar />
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center no-print">
        <h1 className="font-bold text-lg text-slate-800">الخبير المدرسي</h1>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600">
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-white border-b border-slate-200 z-50 p-4 shadow-lg">
          <nav className="flex flex-col space-y-2">
            <NavLink to="/" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded hover:bg-slate-100">لوحة المعلومات</NavLink>
            <NavLink to="/upload" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded hover:bg-slate-100">رفع وتحليل الملف</NavLink>
            <NavLink to="/reports" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded hover:bg-slate-100">الخطط والتقارير</NavLink>
            <NavLink to="/settings" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded hover:bg-slate-100">الإعدادات</NavLink>
          </nav>
        </div>
      )}

      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen-dvh">
        <div className="max-w-6xl mx-auto space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
};