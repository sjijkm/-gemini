import React from 'react';
import { DeviceStatus } from '../types';
import { Power, Fan, CloudRain, Lightbulb, Grid } from 'lucide-react';

interface ControlsProps {
  devices: DeviceStatus[];
  onToggle: (id: string) => void;
  onAutoToggle: (id: string) => void;
}

const DeviceCard: React.FC<{
  device: DeviceStatus;
  onToggle: () => void;
  onAutoToggle: () => void;
}> = ({ device, onToggle, onAutoToggle }) => {
  
  const getIcon = () => {
    switch(device.type) {
      case 'fan': return <Fan className={`w-6 h-6 ${device.isOn ? 'animate-spin' : ''}`} />;
      case 'irrigation': return <CloudRain className="w-6 h-6" />;
      case 'light': return <Lightbulb className="w-6 h-6" />;
      case 'shutter': return <Grid className="w-6 h-6" />;
      default: return <Power className="w-6 h-6" />;
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className={`p-3 rounded-lg transition-colors ${device.isOn ? 'bg-agri-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
          {getIcon()}
        </div>
        <div className="flex flex-col items-end">
          <span className={`text-xs font-bold px-2 py-1 rounded-full mb-2 ${device.isOn ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
            {device.isOn ? '运行中' : '已停止'}
          </span>
        </div>
      </div>
      
      <div className="mt-4">
        <h4 className="text-lg font-bold text-slate-800">{device.name}</h4>
        <p className="text-xs text-slate-500 uppercase tracking-wide mt-1">设备ID: {device.id}</p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-slate-600">托管模式</span>
           <button 
            onClick={onAutoToggle}
            className={`w-10 h-5 rounded-full relative transition-colors ${device.autoMode ? 'bg-blue-500' : 'bg-slate-300'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${device.autoMode ? 'left-6' : 'left-1'}`}></div>
          </button>
        </div>

        <button 
          onClick={onToggle}
          disabled={device.autoMode}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            device.autoMode 
              ? 'opacity-50 cursor-not-allowed bg-slate-100 text-slate-400' 
              : device.isOn 
                ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' 
                : 'bg-agri-50 text-agri-700 hover:bg-agri-100 border border-agri-200'
          }`}
        >
          {device.isOn ? '停止' : '启动'}
        </button>
      </div>
    </div>
  );
};

export const Controls: React.FC<ControlsProps> = ({ devices, onToggle, onAutoToggle }) => {
  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-800">硬件控制中心</h2>
        <p className="text-slate-500 text-sm mt-1">手动控制与自动化策略管理</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices.map(device => (
          <DeviceCard 
            key={device.id} 
            device={device} 
            onToggle={() => onToggle(device.id)}
            onAutoToggle={() => onAutoToggle(device.id)}
          />
        ))}
      </div>
    </div>
  );
};