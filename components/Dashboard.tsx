
import React from 'react';
import { SensorData, WeatherInfo } from '../types';
import { Thermometer, Droplets, Wind, Sun, AlertTriangle, TrendingUp, Home, Sprout } from 'lucide-react';

interface DashboardProps {
  currentSensor: SensorData;
  weather: WeatherInfo;
  greenhouseName: string;
  crop: string;
}

const StatCard: React.FC<{
  title: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  color: string;
  trend?: string;
}> = ({ title, value, unit, icon, color, trend }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-lg ${color} text-white`}>
        {icon}
      </div>
      {trend && (
        <span className="text-xs font-medium bg-green-100 text-green-700 px-2 py-1 rounded-full">
          {trend}
        </span>
      )}
    </div>
    <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
    <div className="mt-1 flex items-baseline">
      <span className="text-2xl font-bold text-slate-800">{value}</span>
      <span className="ml-1 text-slate-500 text-sm">{unit}</span>
    </div>
  </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ currentSensor, weather, greenhouseName, crop }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-end mb-6">
        <div>
          <div className="flex items-center space-x-3 text-agri-600 mb-1">
             <div className="flex items-center space-x-1">
                <Home className="w-5 h-5" />
                <span className="font-semibold">{greenhouseName}</span>
             </div>
             <div className="flex items-center bg-agri-50 text-agri-700 px-2 py-0.5 rounded-full border border-agri-200 text-xs font-medium">
                <Sprout className="w-3 h-3 mr-1" />
                {crop}种植区
             </div>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">系统概览</h2>
          <p className="text-slate-500 text-sm mt-1">实时环境监控与警报状态</p>
        </div>
        <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-100 text-blue-700 text-sm mt-4 md:mt-0 flex items-center shadow-sm">
          <Sun className="w-4 h-4 mr-2" />
          {weather.province} · {weather.county} | {weather.condition} {weather.temp}°C
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="空气温度"
          value={currentSensor.temperature.toFixed(1)}
          unit="°C"
          icon={<Thermometer className="w-6 h-6" />}
          color="bg-orange-500"
        />
        <StatCard
          title="空气湿度"
          value={currentSensor.humidity.toFixed(1)}
          unit="%"
          icon={<Droplets className="w-6 h-6" />}
          color="bg-blue-500"
        />
        <StatCard
          title="二氧化碳浓度"
          value={currentSensor.co2.toString()}
          unit="ppm"
          icon={<Wind className="w-6 h-6" />}
          color="bg-slate-500"
        />
        <StatCard
          title="土壤湿度"
          value={currentSensor.soilMoisture.toFixed(1)}
          unit="%"
          icon={<TrendingUp className="w-6 h-6" />}
          color="bg-agri-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Status */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">系统状态</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="font-medium text-slate-700">数据采集服务器</span>
              </div>
              <span className="text-green-600 text-sm font-medium">运行正常</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="font-medium text-slate-700">数据库连接</span>
              </div>
              <span className="text-green-600 text-sm font-medium">已连接</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center space-x-3">
                 {/* Simulate a warning */}
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <span className="font-medium text-slate-700">智能灌溉系统</span>
              </div>
              <span className="text-yellow-600 text-sm font-medium">待机中</span>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            系统警报
          </h3>
          {currentSensor.temperature > 30 ? (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm mb-3">
              <strong>高温预警：</strong> 当前温度超出适宜范围 (30°C)，请注意通风降温。
            </div>
          ) : (
            <div className="p-3 bg-green-50 border border-green-100 rounded-lg text-green-700 text-sm mb-3">
              无严重警报，大棚环境稳定。
            </div>
          )}
          <div className="text-xs text-slate-400 mt-4 text-center">
             系统自检频率：每 30 秒
          </div>
        </div>
      </div>
    </div>
  );
};
