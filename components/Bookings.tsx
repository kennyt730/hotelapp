import React, { useState } from 'react';
import { Booking, Room, Collaborator } from '../types';
import { Calendar, List, Filter, ChevronLeft, ChevronRight, Search } from 'lucide-react';

interface BookingsProps {
  bookings: Booking[];
  rooms: Room[];
  collaborators: Collaborator[];
}

const Bookings: React.FC<BookingsProps> = ({ bookings, rooms, collaborators }) => {
  const [viewMode, setViewMode] = useState<'timeline' | 'table'>('timeline');
  const [currentDate, setCurrentDate] = useState(new Date());

  // --- Timeline Logic Helper ---
  // Create a grid of hours. 24 hours * 1 day view for simplicity in this demo, 
  // but scalable to weekly.
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getBookingPosition = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    
    // Normalize to current view day (simplified)
    const startHour = start.getHours() + (start.getMinutes() / 60);
    const endHour = end.getHours() + (end.getMinutes() / 60);
    
    // Calculate width and left position based on percentage of 24h
    const left = (startHour / 24) * 100;
    const width = ((endHour - startHour) / 24) * 100;
    
    return { left: `${left}%`, width: `${Math.max(width, 1)}%` }; // Min width 1%
  };

  const getCollaboratorColor = (name: string) => {
    const c = collaborators.find(col => col.name === name);
    return c ? c.color : '#3782f4';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
      {/* Header Controls */}
      <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
          <button 
            onClick={() => setViewMode('timeline')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              viewMode === 'timeline' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Calendar size={16} /> Timeline
          </button>
          <button 
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              viewMode === 'table' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <List size={16} /> Table
          </button>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          {viewMode === 'timeline' && (
             <div className="flex items-center gap-2 bg-gray-50 px-2 py-1 rounded-lg border">
                <button className="p-1 hover:bg-gray-200 rounded"><ChevronLeft size={16} /></button>
                <span className="text-sm font-medium min-w-[100px] text-center">
                    {currentDate.toLocaleDateString('vi-VN')}
                </span>
                <button className="p-1 hover:bg-gray-200 rounded"><ChevronRight size={16} /></button>
             </div>
          )}
          
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Tìm khách hàng, phòng..." 
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            + Thêm
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {viewMode === 'table' ? (
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Phòng</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Check-in</th>
                <th className="px-4 py-3">Check-out</th>
                <th className="px-4 py-3">Tổng tiền</th>
                <th className="px-4 py-3 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{booking.id}</td>
                  <td className="px-4 py-3">{booking.facilityName} - {booking.roomCode}</td>
                  <td className="px-4 py-3">
                    <div>{booking.customerName}</div>
                    <div className="text-xs text-gray-500">{booking.customerPhone}</div>
                  </td>
                  <td className="px-4 py-3">{new Date(booking.checkIn).toLocaleString('vi-VN')}</td>
                  <td className="px-4 py-3">{new Date(booking.checkOut).toLocaleString('vi-VN')}</td>
                  <td className="px-4 py-3 font-medium text-green-600">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.totalPrice)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        booking.paidAmount >= booking.totalPrice ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                        {booking.paidAmount >= booking.totalPrice ? 'Đã thanh toán' : 'Còn nợ'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="min-w-[800px]">
            {/* Timeline Header */}
            <div className="grid grid-cols-[150px_1fr] border-b border-gray-200 mb-2">
              <div className="font-semibold text-gray-600 p-2">Phòng</div>
              <div className="relative h-8">
                 {hours.map(h => (
                    <div key={h} className="absolute top-0 bottom-0 border-l border-gray-100 text-xs text-gray-400 pl-1" style={{ left: `${(h/24)*100}%` }}>
                        {h}h
                    </div>
                 ))}
              </div>
            </div>

            {/* Timeline Rows */}
            {rooms.map(room => {
                const roomBookings = bookings.filter(b => b.roomCode === room.code && b.facilityName === room.facilityName);
                return (
                    <div key={room.id} className="grid grid-cols-[150px_1fr] border-b border-gray-100 hover:bg-gray-50 transition-colors h-14 items-center">
                        <div className="p-2 border-r border-gray-100 flex items-center justify-between">
                            <span className="font-medium">{room.code}</span>
                            <span className={`w-2 h-2 rounded-full ${
                                room.status === 'Đã dọn' ? 'bg-green-500' : 
                                room.status === 'Bẩn' ? 'bg-red-500' : 'bg-yellow-500'
                            }`} title={room.status}></span>
                        </div>
                        <div className="relative h-full w-full bg-gray-50/30">
                             {/* Grid Lines */}
                            {hours.map(h => (
                                <div key={h} className="absolute top-0 bottom-0 border-l border-dashed border-gray-200" style={{ left: `${(h/24)*100}%` }}></div>
                            ))}

                            {/* Booking Bars */}
                            {roomBookings.map(booking => {
                                const style = getBookingPosition(booking.checkIn, booking.checkOut);
                                const color = getCollaboratorColor(booking.collaboratorName);
                                return (
                                    <div 
                                        key={booking.id}
                                        className="absolute top-2 bottom-2 rounded-md shadow-sm text-xs text-white px-2 flex items-center overflow-hidden whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity"
                                        style={{ 
                                            left: style.left, 
                                            width: style.width,
                                            backgroundColor: color 
                                        }}
                                        title={`${booking.customerName} (${booking.status})`}
                                    >
                                        <span className="font-semibold mr-1 truncate">{booking.customerName}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
