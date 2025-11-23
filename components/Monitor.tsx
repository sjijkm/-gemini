import React from 'react';
import { SensorData } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface MonitorProps {
  history: SensorData[];
}

export const Monitor: React.FC<MonitorProps> = ({ history }) => {
  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-800">环境监控</h2>
        <p className="text-slate-500 text-sm mt-1">24小时历史数据可视化分析</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-slate-700">空气温度 (°C)</h3>
            <span className="text-xs font-mono text-slate-400">SENSOR-T01</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{fontSize: 12}} stroke="#94a3b8" />
                <YAxis domain={['auto', 'auto']} tick={{fontSize: 12}} stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0'}}
                  itemStyle={{color: '#f97316'}}
                  labelStyle={{color: '#64748b'}}
                />
                <Area type="monotone" dataKey="temperature" name="温度" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorTemp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Humidity Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-slate-700">空气湿度 (%)</h3>
            <span className="text-xs font-mono text-slate-400">SENSOR-H01</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{fontSize: 12}} stroke="#94a3b8" />
                <YAxis domain={[0, 100]} tick={{fontSize: 12}} stroke="#94a3b8" />
                <Tooltip 
                   contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0'}}
                   itemStyle={{color: '#3b82f6'}}
                   labelStyle={{color: '#64748b'}}
                />
                <Line type="monotone" dataKey="humidity" name="湿度" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

         {/* CO2 Chart */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-slate-700">二氧化碳浓度 (ppm)</h3>
            <span className="text-xs font-mono text-slate-400">SENSOR-C02</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{fontSize: 12}} stroke="#94a3b8" />
                <YAxis domain={['auto', 'auto']} tick={{fontSize: 12}} stroke="#94a3b8" />
                <Tooltip 
                   contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0'}}
                   itemStyle={{color: '#64748b'}}
                   labelStyle={{color: '#64748b'}}
                />
                <Line type="monotone" dataKey="co2" name="CO2" stroke="#64748b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Soil Moisture */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-slate-700">土壤湿度 (%)</h3>
            <span className="text-xs font-mono text-slate-400">SENSOR-S01</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                   <linearGradient id="colorSoil" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{fontSize: 12}} stroke="#94a3b8" />
                <YAxis domain={[0, 100]} tick={{fontSize: 12}} stroke="#94a3b8" />
                <Tooltip 
                   contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0'}}
                   itemStyle={{color: '#16a34a'}}
                   labelStyle={{color: '#64748b'}}
                />
                <Area type="monotone" dataKey="soilMoisture" name="土壤湿度" stroke="#16a34a" strokeWidth={2} fill="url(#colorSoil)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};