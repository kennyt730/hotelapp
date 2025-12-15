import React, { useState } from 'react';
import { Setting } from '../types';
import { Save, Settings as SettingsIcon } from 'lucide-react';

interface SettingsProps {
  settings: Setting[];
  onSaveSetting: (key: string, value: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSaveSetting }) => {
  // Local state to handle input changes before saving
  const [localSettings, setLocalSettings] = useState<Setting[]>(settings);
  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (key: string, newValue: string) => {
      setLocalSettings(prev => prev.map(s => s.key === key ? { ...s, value: newValue } : s));
      setHasChanges(true);
  };

  const handleSaveAll = () => {
      localSettings.forEach(s => {
          onSaveSetting(s.key, s.value);
      });
      setHasChanges(false);
      alert('Đã lưu cài đặt thành công!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <SettingsIcon className="text-gray-600" />
            Cài đặt hệ thống
        </h2>
        <button 
            onClick={handleSaveAll}
            disabled={!hasChanges}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors shadow-sm ${
                hasChanges 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
        >
            <Save size={18} /> Lưu thay đổi
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
         <div className="p-6 space-y-6">
            {localSettings.map((setting) => (
                <div key={setting.key} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b border-gray-100 last:border-0 pb-6 last:pb-0">
                    <div className="md:col-span-1">
                        <label className="block text-sm font-semibold text-gray-800">{setting.description || setting.key}</label>
                        <span className="text-xs text-gray-500 font-mono">{setting.key}</span>
                    </div>
                    <div className="md:col-span-2">
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            value={setting.value}
                            onChange={(e) => handleChange(setting.key, e.target.value)}
                        />
                    </div>
                </div>
            ))}
         </div>
         <div className="bg-gray-50 p-4 text-xs text-gray-500 text-center border-t border-gray-100">
            Các cài đặt này sẽ ảnh hưởng đến toàn bộ hệ thống. Vui lòng cân nhắc trước khi thay đổi.
         </div>
      </div>
    </div>
  );
};

export default Settings;