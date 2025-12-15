import React from 'react';
import { LayoutDashboard, CalendarDays, BedDouble, Users, Receipt, FileBarChart, Settings, LogOut, Hotel } from 'lucide-react';
import { User, UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
  currentUser: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, toggleSidebar, currentUser, onLogout }) => {
  // Define all possible menu items
  const allMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.STAFF] },
    { id: 'bookings', label: 'Đặt phòng', icon: <CalendarDays size={20} />, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.STAFF] },
    { id: 'rooms', label: 'Phòng', icon: <BedDouble size={20} />, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.STAFF] },
    { id: 'collaborators', label: 'Nhân viên', icon: <Users size={20} />, roles: [UserRole.ADMIN, UserRole.MANAGER] },
    { id: 'expenses', label: 'Chi phí', icon: <Receipt size={20} />, roles: [UserRole.ADMIN, UserRole.MANAGER] },
    { id: 'reports', label: 'Báo cáo', icon: <FileBarChart size={20} />, roles: [UserRole.ADMIN, UserRole.MANAGER] },
    { id: 'settings', label: 'Cài đặt', icon: <Settings size={20} />, roles: [UserRole.ADMIN] },
  ];

  // Filter items based on current user role
  const menuItems = allMenuItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <aside 
      className={`fixed inset-y-0 left-0 z-50 bg-gradient-to-br from-blue-600 to-blue-800 text-white transition-all duration-300 ease-in-out shadow-xl ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className={`flex items-center gap-3 ${!isOpen && 'justify-center w-full'}`}>
          <Hotel size={28} />
          {isOpen && (
             <div className="overflow-hidden">
                <h2 className="text-lg font-bold whitespace-nowrap">Hotel Pro</h2>
                <p className="text-xs text-blue-200 truncate">{currentUser.name}</p>
             </div>
          )}
        </div>
        <button onClick={toggleSidebar} className="lg:hidden">
            x
        </button>
      </div>

      <nav className="mt-6 flex flex-col gap-1 px-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-colors duration-200 group ${
              activeTab === item.id 
                ? 'bg-white/20 shadow-md font-medium' 
                : 'hover:bg-white/10'
            } ${!isOpen ? 'justify-center px-0' : ''}`}
            title={!isOpen ? item.label : ''}
          >
            <div>{item.icon}</div>
            {isOpen && <span className="text-sm">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="absolute bottom-4 left-0 w-full px-2">
         <button 
            onClick={onLogout}
            className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-red-500/20 text-red-100 hover:text-white transition-colors w-full ${!isOpen ? 'justify-center' : ''}`}
         >
            <LogOut size={20} />
            {isOpen && <span>Đăng xuất</span>}
         </button>
      </div>
    </aside>
  );
};

export default Sidebar;