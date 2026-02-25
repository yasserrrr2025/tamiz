import React, { useEffect, useState, useRef } from 'react';
import { getAnalysis } from '../services/storageService';
import { askSchoolAdvisor } from '../services/geminiService';
import { AnalysisResult, ChatMessage } from '../types';
import { MessageSquareMore, Send, Bot, User, Loader2 } from 'lucide-react';

export const Advisor: React.FC = () => {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = getAnalysis();
    if (stored) {
      setData(stored);
      // Initial greeting
      setMessages([{
        role: 'model',
        text: `أهلاً بك يا مدير ${stored.metadata?.schoolName || 'المدرسة'}. أنا مستشارك الذكي. اطلعت على تقرير المدرسة، كيف يمكنني مساعدتك اليوم في تحسين الأداء؟`,
        timestamp: new Date()
      }]);
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !data) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Convert UI messages to API history format
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const responseText = await askSchoolAdvisor(history, data, userMsg.text);
      
      const botMsg: ChatMessage = { role: 'model', text: responseText, timestamp: new Date() };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = { role: 'model', text: "عذراً، حدث خطأ في الاتصال. يرجى التأكد من مفتاح API والمحاولة مرة أخرى.", timestamp: new Date() };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!data) return <div className="p-8 text-center text-slate-500 font-bold">يرجى تحليل ملف المدرسة أولاً ليتمكن المستشار من إعطائك إجابات دقيقة.</div>;

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">المستشار الذكي</h2>
          <p className="text-slate-500">استشارات تربوية فورية مبنية على بيانات مدرستك</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'model' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white'}`}>
                {msg.role === 'model' ? <Bot size={20} /> : <User size={20} />}
              </div>
              <div className={`max-w-[80%] p-4 rounded-3xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'model' 
                  ? 'bg-white text-slate-800 rounded-tl-none border border-slate-100' 
                  : 'bg-emerald-600 text-white rounded-tr-none'
              }`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex gap-3">
               <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0"><Bot size={20} /></div>
               <div className="bg-white p-4 rounded-3xl rounded-tl-none border border-slate-100 flex items-center shadow-sm">
                 <Loader2 className="animate-spin text-emerald-500" size={20} />
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-slate-100">
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="اسأل المستشار... (مثلاً: كيف أرفع مستوى التحصيل الدراسي؟)"
              className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none h-16 transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute left-3 top-2 w-12 h-12 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center shadow-lg"
            >
              <Send size={20} />
            </button>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button onClick={() => setInput("ما هي أهم أولويات التحسين بناءً على SWOT؟")} className="text-xs bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 px-4 py-2 rounded-full font-bold whitespace-nowrap transition-all border border-transparent hover:border-emerald-200">الأولويات الاستراتيجية</button>
            <button onClick={() => setInput("اقترح مبادرة لتعزيز نواتج التعلم")} className="text-xs bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 px-4 py-2 rounded-full font-bold whitespace-nowrap transition-all border border-transparent hover:border-emerald-200">رفع النواتج</button>
            <button onClick={() => setInput("كيف نستثمر نقاط القوة في البيئة المدرسية؟")} className="text-xs bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 px-4 py-2 rounded-full font-bold whitespace-nowrap transition-all border border-transparent hover:border-emerald-200">استثمار القوة</button>
          </div>
        </div>
      </div>
    </div>
  );
};