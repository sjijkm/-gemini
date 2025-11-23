
import React, { useState, useEffect } from 'react';
import { Tab, SensorData, DeviceStatus, MarketPrice, WeatherInfo, Greenhouse } from './types';
import { LayoutDashboard, Activity, Settings, ShoppingCart, MessageSquare, Sprout, Menu, Plus, Home, ChevronDown, MapPin, Leaf, Edit } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { Monitor } from './components/Monitor';
import { Controls } from './components/Controls';
import { MarketAnalysis } from './components/MarketAnalysis';
import { Assistant } from './components/Assistant';
import { getWeatherInsight } from './services/geminiService';

// --- MOCK DATA GENERATION ---
const generateHistory = (): SensorData[] => {
  const data: SensorData[] = [];
  const now = new Date();
  for (let i = 24; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    data.push({
      time: `${time.getHours()}:00`,
      temperature: 20 + Math.random() * 10,
      humidity: 40 + Math.random() * 30,
      co2: 400 + Math.random() * 100,
      light: 200 + Math.random() * 500,
      soilMoisture: 40 + Math.random() * 20
    });
  }
  return data;
};

const initialDevices: DeviceStatus[] = [
  { id: '1', name: '主风机', type: 'fan', isOn: true, autoMode: true },
  { id: '2', name: '滴灌系统', type: 'irrigation', isOn: false, autoMode: true },
  { id: '3', name: '补光灯组', type: 'light', isOn: false, autoMode: false },
  { id: '4', name: '顶部卷帘', type: 'shutter', isOn: true, autoMode: true },
  { id: '5', name: '温控加热器', type: 'heater', isOn: false, autoMode: true },
  { id: '6', name: '侧风口', type: 'shutter', isOn: false, autoMode: false },
];

const mockPrices: MarketPrice[] = [
  { id: 'sd1', vegetable: '西红柿', province: 'Shandong', price: 4.2, trend: 'up', lastUpdated: '10:00' },
  { id: 'sd2', vegetable: '黄瓜', province: 'Shandong', price: 3.5, trend: 'stable', lastUpdated: '10:00' },
  { id: 'sd3', vegetable: '青椒', province: 'Shandong', price: 5.8, trend: 'down', lastUpdated: '10:00' },
  { id: 'hn1', vegetable: '辣椒', province: 'Henan', price: 5.1, trend: 'down', lastUpdated: '09:30' },
  { id: 'hn2', vegetable: '大白菜', province: 'Henan', price: 1.2, trend: 'stable', lastUpdated: '09:30' },
  { id: 'sx1', vegetable: '西红柿', province: 'Shaanxi', price: 4.8, trend: 'up', lastUpdated: '11:15' },
  { id: 'sx2', vegetable: '长茄子', province: 'Shaanxi', price: 3.9, trend: 'down', lastUpdated: '11:15' },
];

const counties: Record<string, string[]> = {
    'Shandong': ['寿光', '兰陵', '平度', '莘县'],
    'Henan': ['扶沟', '中牟', '新郑', '夏邑'],
    'Shaanxi': ['户县', '泾阳', '大荔', '杨凌', '太白']
};

const provinceMap: Record<string, string> = {
  'Shandong': '山东',
  'Henan': '河南',
  'Shaanxi': '陕西'
};

const cropTypes = ['葡萄', '西红柿', '黄瓜', '草莓', '辣椒', '茄子', '甜瓜', '花卉'];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Greenhouse Management State
  const [greenhouses, setGreenhouses] = useState<Greenhouse[]>([
    { id: '1', name: '1号大棚', province: 'Shandong', county: '寿光', crop: '西红柿' }
  ]);
  const [activeGreenhouseId, setActiveGreenhouseId] = useState<string>('1');
  
  // Add Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newGhName, setNewGhName] = useState('');
  const [newGhProv, setNewGhProv] = useState('Shaanxi');
  const [newGhCounty, setNewGhCounty] = useState('户县');
  const [newGhCrop, setNewGhCrop] = useState('葡萄'); 

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    province: '',
    county: '',
    crop: ''
  });

  // Device State (mapped by greenhouse ID)
  const [deviceMap, setDeviceMap] = useState<Record<string, DeviceStatus[]>>({
    '1': initialDevices
  });

  // Sensor History State (mapped by greenhouse ID or just regenerated for simplicity)
  // For demo, we just regenerate when switching to make it look alive
  const [sensorHistory, setSensorHistory] = useState<SensorData[]>(generateHistory());

  const activeGreenhouse = greenhouses.find(g => g.id === activeGreenhouseId) || greenhouses[0];
  
  const [weather, setWeather] = useState<WeatherInfo>({
    province: provinceMap[activeGreenhouse.province],
    city: '示例市',
    county: activeGreenhouse.county,
    condition: '晴',
    temp: 24,
    humidity: 45,
    wind: '东北风 3级'
  });

  // Current sensor reading
  const currentSensor = sensorHistory[sensorHistory.length - 1];
  const currentDevices = deviceMap[activeGreenhouseId] || initialDevices;

  // Real-time data simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setSensorHistory(prev => {
        const last = prev[prev.length - 1];
        const newPoint = {
           time: new Date().toLocaleTimeString('zh-CN', {hour: '2-digit', minute:'2-digit'}),
           temperature: last.temperature + (Math.random() - 0.5),
           humidity: Math.max(0, Math.min(100, last.humidity + (Math.random() - 0.5) * 2)),
           co2: last.co2 + (Math.random() - 0.5) * 10,
           light: last.light,
           soilMoisture: last.soilMoisture
        };
        return [...prev.slice(1), newPoint];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [activeGreenhouseId]); // Reset interval when switching

  // Fetch weather when greenhouse (location) changes
  useEffect(() => {
     const fetchWeather = async () => {
         const insight = await getWeatherInsight(provinceMap[activeGreenhouse.province], activeGreenhouse.county);
         setWeather(prev => ({
             ...prev,
             province: provinceMap[activeGreenhouse.province],
             county: activeGreenhouse.county,
             temp: Math.floor(18 + Math.random() * 12), // Mock temp per location
             condition: Math.random() > 0.5 ? '晴' : '多云'
         }));
     };
     fetchWeather();
  }, [activeGreenhouse]);

  const handleOpenAddModal = () => {
    setNewGhName(`${greenhouses.length + 1}号大棚`); // Auto-suggest name
    setNewGhProv('Shaanxi');
    setNewGhCounty('户县');
    setNewGhCrop('葡萄');
    setIsAddModalOpen(true);
  };

  const handleAddGreenhouse = () => {
    if (!newGhName) return;
    const newId = (parseInt(greenhouses[greenhouses.length - 1].id) + 1).toString();
    const newGh: Greenhouse = {
      id: newId,
      name: newGhName,
      province: 'Shaanxi',
      county: '户县',
      crop: newGhCrop
    };
    
    setGreenhouses([...greenhouses, newGh]);
    
    // Initialize devices for new greenhouse
    setDeviceMap(prev => ({
      ...prev,
      [newId]: initialDevices.map(d => ({...d, isOn: false})) // Start with devices off
    }));

    setActiveGreenhouseId(newId);
    setIsAddModalOpen(false);
    setNewGhName('');
  };

  const handleOpenEditModal = () => {
    setEditForm({
      name: activeGreenhouse.name,
      province: activeGreenhouse.province,
      county: activeGreenhouse.county,
      crop: activeGreenhouse.crop
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    setGreenhouses(prev => prev.map(gh => 
      gh.id === activeGreenhouseId 
        ? { ...gh, ...editForm }
        : gh
    ));
    setIsEditModalOpen(false);
  };

  const toggleDevice = (deviceId: string) => {
    setDeviceMap(prev => ({
      ...prev,
      [activeGreenhouseId]: prev[activeGreenhouseId].map(d => 
        d.id === deviceId ? { ...d, isOn: !d.isOn } : d
      )
    }));
  };

  const toggleAuto = (deviceId: string) => {
     setDeviceMap(prev => ({
      ...prev,
      [activeGreenhouseId]: prev[activeGreenhouseId].map(d => 
        d.id === deviceId ? { ...d, autoMode: !d.autoMode } : d
      )
    }));
  };

  const navItems = [
    { id: Tab.DASHBOARD, label: '系统概览', icon: LayoutDashboard },
    { id: Tab.MONITOR, label: '环境监控', icon: Activity },
    { id: Tab.CONTROLS, label: '设备控制', icon: Settings },
    { id: Tab.MARKET, label: '菜价分析', icon: ShoppingCart },
    { id: Tab.ASSISTANT, label: '农艺专家', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      
      {/* Add Greenhouse Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-4">添加新大棚</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">大棚名称</label>
                <input 
                  type="text" 
                  value={newGhName}
                  onChange={(e) => setNewGhName(e.target.value)}
                  placeholder="例如：2号大棚"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-agri-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">种植种类</label>
                <div className="relative">
                  <Leaf className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                  <select 
                    value={newGhCrop}
                    onChange={(e) => setNewGhCrop(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-agri-500 focus:border-transparent outline-none bg-white appearance-none"
                  >
                    {cropTypes.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  * 系统将根据种植作物优化环境预警参数
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">大棚位置</label>
                <div className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center text-slate-600">
                   <MapPin className="w-5 h-5 mr-2 text-agri-600" />
                   <span className="font-medium">陕西省 · 户县</span>
                   <span className="ml-auto text-xs bg-agri-100 text-agri-700 px-2 py-0.5 rounded">默认位置</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  * 系统默认新增大棚位于陕西省户县基地
                </p>
              </div>
            </div>

            <div className="flex space-x-3 mt-8">
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
              >
                取消
              </button>
              <button 
                onClick={handleAddGreenhouse}
                disabled={!newGhName}
                className="flex-1 px-4 py-2 bg-agri-600 text-white rounded-lg hover:bg-agri-700 font-medium disabled:opacity-50"
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Greenhouse Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-4">修改大棚信息</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">大棚名称</label>
                <input 
                  type="text" 
                  value={editForm.name}
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-agri-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">种植种类</label>
                <div className="relative">
                  <Leaf className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                  <select 
                    value={editForm.crop}
                    onChange={(e) => setEditForm({...editForm, crop: e.target.value})}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-agri-500 focus:border-transparent outline-none bg-white appearance-none"
                  >
                    {cropTypes.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">省份</label>
                   <select 
                      value={editForm.province}
                      onChange={(e) => {
                        const newProv = e.target.value;
                        setEditForm({
                          ...editForm, 
                          province: newProv, 
                          county: counties[newProv][0] // Reset county when province changes
                        });
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-agri-500 focus:border-transparent outline-none bg-white"
                   >
                     {Object.keys(provinceMap).map(key => (
                       <option key={key} value={key}>{provinceMap[key]}</option>
                     ))}
                   </select>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">区县</label>
                   <select 
                      value={editForm.county}
                      onChange={(e) => setEditForm({...editForm, county: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-agri-500 focus:border-transparent outline-none bg-white"
                   >
                     {counties[editForm.province]?.map(c => (
                       <option key={c} value={c}>{c}</option>
                     ))}
                   </select>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                * 修改位置将同步更新天气和环境数据
              </p>
            </div>

            <div className="flex space-x-3 mt-8">
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
              >
                取消
              </button>
              <button 
                onClick={handleSaveEdit}
                disabled={!editForm.name}
                className="flex-1 px-4 py-2 bg-agri-600 text-white rounded-lg hover:bg-agri-700 font-medium disabled:opacity-50"
              >
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center p-6 border-b border-slate-800">
          <div className="w-8 h-8 bg-agri-500 rounded-lg flex items-center justify-center mr-3">
             <Sprout className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">绿卫士</span>
        </div>

        <nav className="p-4 space-y-2 mt-4">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id 
                  ? 'bg-agri-600 text-white shadow-lg shadow-agri-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">
              设计
            </div>
            <div>
              <p className="text-sm font-medium text-white">毕业设计演示系统</p>
              <p className="text-xs text-slate-500">V 1.0.0</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20">
          <button 
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          {/* Greenhouse Switcher - Center/Left on Desktop */}
          <div className="flex items-center space-x-2">
            <div className="relative group">
              <button className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg transition-colors">
                <Home className="w-4 h-4 text-agri-600" />
                <span className="text-sm font-bold text-slate-700">{activeGreenhouse.name}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden hidden group-hover:block hover:block z-50 animate-in fade-in slide-in-from-top-2">
                <div className="py-1">
                  {greenhouses.map(gh => (
                    <button
                      key={gh.id}
                      onClick={() => setActiveGreenhouseId(gh.id)}
                      className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between hover:bg-slate-50 border-b border-slate-50 last:border-0 ${
                        activeGreenhouseId === gh.id ? 'bg-agri-50/50' : ''
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className={`font-medium ${activeGreenhouseId === gh.id ? 'text-agri-700' : 'text-slate-700'}`}>
                          {gh.name}
                        </span>
                        <span className="text-xs text-slate-400 mt-0.5">{provinceMap[gh.province]} · {gh.county}</span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        activeGreenhouseId === gh.id 
                          ? 'bg-agri-100 text-agri-700' 
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {gh.crop}
                      </span>
                    </button>
                  ))}
                  <button 
                    onClick={handleOpenAddModal}
                    className="w-full text-left px-4 py-3 text-sm text-agri-600 hover:bg-agri-50 flex items-center justify-center font-medium bg-slate-50/50"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    添加新大棚
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center ml-auto space-x-4">
            <div 
              className="hidden md:flex flex-col items-end cursor-pointer group"
              onClick={handleOpenEditModal}
              title="点击修改大棚位置"
            >
              <span className="text-xs text-slate-500 flex items-center gap-1 group-hover:text-agri-600 transition-colors">
                当前位置 <Edit className="w-3 h-3" />
              </span>
              <span className="text-sm font-medium text-slate-800 group-hover:text-agri-600 transition-colors">
                {provinceMap[activeGreenhouse.province]} · {activeGreenhouse.county}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200" title="管理员">
              <Sprout className="w-4 h-4 text-agri-600" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/50">
          <div className="max-w-7xl mx-auto">
            {activeTab === Tab.DASHBOARD && (
              <Dashboard 
                currentSensor={currentSensor} 
                weather={weather} 
                greenhouseName={activeGreenhouse.name}
                crop={activeGreenhouse.crop}
              />
            )}
            {activeTab === Tab.MONITOR && <Monitor history={sensorHistory} />}
            {activeTab === Tab.CONTROLS && (
              <Controls 
                devices={currentDevices} 
                onToggle={toggleDevice} 
                onAutoToggle={toggleAuto} 
              />
            )}
            {activeTab === Tab.MARKET && <MarketAnalysis prices={mockPrices} />}
            {activeTab === Tab.ASSISTANT && <Assistant />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
