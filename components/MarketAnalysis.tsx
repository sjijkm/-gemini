import React, { useState } from 'react';
import { MarketPrice } from '../types';
import { analyzeMarketTrends } from '../services/geminiService';
import { TrendingUp, TrendingDown, Minus, RefreshCw, Loader2 } from 'lucide-react';

interface MarketAnalysisProps {
  prices: MarketPrice[];
}

export const MarketAnalysis: React.FC<MarketAnalysisProps> = ({ prices }) => {
  const [selectedProvince, setSelectedProvince] = useState<'Shandong' | 'Henan' | 'Shaanxi'>('Shandong');
  const [analysis, setAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const provinceMap: Record<string, string> = {
    'Shandong': '山东',
    'Henan': '河南',
    'Shaanxi': '陕西'
  };

  const filteredPrices = prices.filter(p => p.province === selectedProvince);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeMarketTrends(provinceMap[selectedProvince]);
    setAnalysis(result);
    setLoading(false);
  };

  const getTrendIcon = (trend: string) => {
    switch(trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-red-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-green-500" />;
      default: return <Minus className="w-4 h-4 text-slate-400" />;
    }
  };

  const getTrendLabel = (trend: string) => {
    switch(trend) {
      case 'up': return '上涨';
      case 'down': return '下跌';
      default: return '持平';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">蔬菜价格行情分析</h2>
          <p className="text-slate-500 text-sm mt-1">重点农业省份蔬菜价格监控</p>
        </div>
        <div className="flex space-x-2 mt-4 md:mt-0">
          {(['Shandong', 'Henan', 'Shaanxi'] as const).map((prov) => (
            <button
              key={prov}
              onClick={() => {
                setSelectedProvince(prov);
                setAnalysis("");
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedProvince === prov 
                  ? 'bg-agri-600 text-white shadow-md' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {provinceMap[prov]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Price Table */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">{provinceMap[selectedProvince]} 市场批发价</h3>
            <span className="text-xs text-slate-500">更新于: 今日</span>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">作物名称</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">均价 (元/公斤)</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">趋势</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">最后采集</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPrices.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-medium text-slate-700">{item.vegetable}</td>
                  <td className="px-6 py-4 font-mono text-slate-600">{item.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {getTrendIcon(item.trend)}
                      <span className="text-sm text-slate-600">{getTrendLabel(item.trend)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">{item.lastUpdated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI Analysis */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg text-white p-6 flex flex-col">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
               <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </div>
            <h3 className="font-bold text-lg">AI 市场预测报告</h3>
          </div>
          
          <div className="flex-grow bg-white/10 rounded-lg p-4 backdrop-blur-sm mb-6 border border-white/10 text-sm leading-relaxed min-h-[150px]">
            {analysis ? (
              analysis
            ) : (
              <span className="text-indigo-200 italic">
                点击“智能分析”按钮，调用 Gemini 大模型生成{provinceMap[selectedProvince]}地区的实时蔬菜市场预测简报。
              </span>
            )}
          </div>

          <button 
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full py-3 bg-white text-indigo-700 font-bold rounded-lg hover:bg-indigo-50 transition-colors flex justify-center items-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> 正在分析...
              </>
            ) : (
              "智能分析"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};