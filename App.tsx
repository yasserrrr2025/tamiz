import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { UploadAnalysis } from './pages/UploadAnalysis';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { Priorities } from './pages/Priorities';
import { Advisor } from './pages/Advisor';
import { Communication } from './pages/Communication';

const App: React.FC = () => {
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    // التحقق من وجود المفتاح في البيئة كما هو مطلوب حصرياً
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      setHasKey(true);
    }
  }, []);

  if (!hasKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 font-cairo" dir="rtl">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl text-center max-w-md border border-slate-200">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
          </div>
          <h1 className="text-2xl font-black text-slate-800 mb-4">خطأ في التكوين</h1>
          <p className="text-slate-600 font-bold leading-relaxed">
             لم يتم العثور على مفتاح API الخاص بـ Gemini.
             <br/>
             يرجى التأكد من إضافة <code className="bg-slate-100 px-2 py-1 rounded text-red-600">API_KEY</code> في إعدادات البيئة (Environment Variables).
          </p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/upload" element={<UploadAnalysis />} />
          <Route path="/priorities" element={<Priorities />} />
          <Route path="/advisor" element={<Advisor />} />
          <Route path="/communication" element={<Communication />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;