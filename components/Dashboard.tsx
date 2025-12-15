import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Booking, Room, RoomStatus, User, UserRole } from '../types';
import { Users, DoorOpen, DollarSign, Activity } from 'lucide-react';

interface DashboardProps {
  bookings: Booking[];
  rooms: Room[];
  currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ bookings, rooms, currentUser }) => {
  // Calculations
  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const occupiedRooms = rooms.filter(r => r.status === RoomStatus.OCCUPIED).length;
  const occupancyRate = rooms.length > 0 ? ((occupiedRooms / rooms.length) * 100).toFixed(1) : 0;
  
  // Dummy data for charts
  const revenueData = [
    { name: 'T2', amount: 1200000 },
    { name: 'T3', amount: 900000 },
    { name: 'T4', amount: 2000000 },
    { name: 'T5', amount: 1500000 },
    { name: 'T6', amount: 2800000 },
    { name: 'T7', amount: 3500000 },
    { name: 'CN', amount: 3000000 },
  ];

  const pieData = [
    { name: 'Trực tiếp', value: 400 },
    { name: 'Online', value: 300 },
    { name: 'Đại lý', value: 300 },
  ];
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

  const StatCard = ({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between transform transition hover:-translate-y-1">
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color} text-white`}>
        {icon}
      </div>
    </div>
  );

  const isAdminOrManager = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <div className="text-sm text-gray-500">Xin chào, {currentUser.name}</div>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 ${isAdminOrManager ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6`}>
        {/* Only Admin sees Revenue */}
        {isAdminOrManager && (
            <StatCard 
            title="Doanh thu hôm nay" 
            value={new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalRevenue)} 
            icon={<DollarSign size={24} />}
            color="bg-blue-500"
            />
        )}
        
        <StatCard 
          title="Khách đang ở" 
          value={String(occupiedRooms)} 
          icon={<Users size={24} />}
          color="bg-purple-500"
        />
        <StatCard 
          title="Phòng có khách" 
          value={`${occupiedRooms}/${rooms.length}`} 
          icon={<DoorOpen size={24} />}
          color="bg-green-500"
        />
        <StatCard 
          title="Tỷ lệ lấp đầy" 
          value={`${occupancyRate}%`} 
          icon={<Activity size={24} />}
          color="bg-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Only Admin sees Revenue Chart */}
        {isAdminOrManager ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Doanh thu 7 ngày qua</h3>
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${value/1000}k`} />
                    <Tooltip formatter={(value) => new Intl.NumberFormat('vi-VN').format(Number(value)) + ' đ'} />
                    <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
                </ResponsiveContainer>
            </div>
            </div>
        ) : (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2 flex items-center justify-center bg-gray-50">
                <div className="text-center text-gray-500">
                    <Activity size={48} className="mx-auto mb-2 opacity-50" />
                    <p>Bạn không có quyền xem báo cáo doanh thu</p>
                </div>
            </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Nguồn khách</h3>
          <div className="h-72 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-4">
               {pieData.map((entry, index) => (
                 <div key={index} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></div>
                    {entry.name}
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;