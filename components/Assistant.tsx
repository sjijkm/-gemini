import React, { useState } from 'react';
import { getSmartAdvice } from '../services/geminiService';
import { Send, Bot, User, Loader2 } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export const Assistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: '你好！我是您的绿卫士智能农艺顾问。您可以问我关于病虫害防治、灌溉施肥策略或大棚环境调控的问题。' }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMsg = query;
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    // Context simulation
    const context = "当前温度: 24°C, 湿度: 65%, 番茄处于开花坐果期 (第8周)。";
    const response = await getSmartAdvice(context, userMsg);

    setMessages(prev => [...prev, { role: 'assistant', text: response }]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-200px)] flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-agri-600 p-4 text-white flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Bot className="w-6 h-6" />
          <span className="font-bold">智能农艺专家</span>
        </div>
        <span className="text-xs bg-agri-700 px-2 py-1 rounded">Powered by Gemini 2.5</span>
      </div>

      <div className="flex-grow p-6 overflow-y-auto space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-2`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-500' : 'bg-agri-600'}`}>
                {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
              </div>
              <div className={`p-3 rounded-lg text-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-500 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center space-x-2 p-3 bg-white border border-slate-200 rounded-lg rounded-tl-none shadow-sm">
               <Loader2 className="w-4 h-4 animate-spin text-agri-600" />
               <span className="text-xs text-slate-500">思考中...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex space-x-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="请输入您的问题，例如：番茄叶子发黄怎么办？"
            className="flex-grow px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-agri-500 focus:border-transparent text-sm"
          />
          <button
            onClick={handleSend}
            disabled={loading || !query.trim()}
            className="px-4 py-2 bg-agri-600 text-white rounded-lg hover:bg-agri-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};