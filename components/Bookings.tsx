import React, { useState, useEffect } from 'react';
import { Booking, Room, Collaborator, User, UserRole } from '../types';
import { Calendar, List, ChevronLeft, ChevronRight, Search, X, Edit, Trash2 } from 'lucide-react';

interface BookingsProps {
  bookings: Booking[];
  rooms: Room[];
  collaborators: Collaborator[];
  onSaveBooking: (newBooking: Partial<Booking>) => void;
  onDeleteBooking: (id: string) => void;
  currentUser: User;
}

const Bookings: React.FC<BookingsProps> = ({ bookings, rooms, collaborators, onSaveBooking, onDeleteBooking, currentUser }) => {
  const [viewMode, setViewMode] = useState<'timeline' | 'table'>('timeline');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);

  const defaultFormData = {
    customerName: '',
    customerPhone: '',
    roomCode: rooms[0]?.code || '',
    facilityName: rooms[0]?.facilityName || '',
    checkIn: new Date().toISOString().slice(0, 16),
    checkOut: new Date(new Date().getTime() + 24*60*60*1000).toISOString().slice(0, 16),
    totalPrice: 0,
    paidAmount: 0,
    collaboratorName: currentUser.name || ''
  };

  const [formData, setFormData] = useState(defaultFormData);

  useEffect(() => {
    if (currentUser.role === UserRole.STAFF) {
        setViewMode('timeline');
    }
  }, [currentUser.role]);

  // Check permission helper
  const canEditOrDelete = (booking: Booking) => {
      const isAdmin = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER;
      const isOwner = booking.collaboratorName === currentUser.name;
      return isAdmin || isOwner;
  };

  // Open Modal Helpers
  const openCreateModal = () => {
      setEditingBookingId(null);
      setFormData({
          ...defaultFormData,
          collaboratorName: currentUser.name // Force current user for new bookings
      });
      setIsModalOpen(true);
  };

  const openEditModal = (booking: Booking) => {
      if (!canEditOrDelete(booking)) {
          alert("Bạn chỉ có quyền xem booking này.");
          return;
      }
      setEditingBookingId(booking.id);
      setFormData({
          customerName: booking.customerName,
          customerPhone: booking.customerPhone,
          roomCode: booking.roomCode,
          facilityName: booking.facilityName,
          checkIn: booking.checkIn.slice(0, 16),
          checkOut: booking.checkOut.slice(0, 16),
          totalPrice: booking.totalPrice,
          paidAmount: booking.paidAmount,
          collaboratorName: booking.collaboratorName
      });
      setIsModalOpen(true);
  };

  // --- Timeline Logic Helper ---
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getBookingPosition = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const startHour = start.getHours() + (start.getMinutes() / 60);
    const endHour = end.getHours() + (end.getMinutes() / 60);
    const left = (startHour / 24) * 100;
    const width = ((endHour - startHour) / 24) * 100;
    return { left: `${left}%`, width: `${Math.max(width, 1)}%` };
  };

  const getCollaboratorColor = (name: string) => {
    const c = collaborators.find(col => col.name === name);
    return c ? c.color : '#3782f4';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBooking({
      id: editingBookingId || undefined,
      ...formData,
      checkIn: new Date(formData.checkIn).toISOString(),
      checkOut: new Date(formData.checkOut).toISOString(),
    });
    setIsModalOpen(false);
  };

  const handleDelete = () => {
      if (editingBookingId) {
          onDeleteBooking(editingBookingId);
          setIsModalOpen(false);
      }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col relative">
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
          
          {currentUser.role !== UserRole.STAFF && (
            <button 
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'table' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
            >
                <List size={16} /> Table
            </button>
          )}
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
              placeholder="Tìm khách hàng..." 
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          
          <button 
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Thêm
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {viewMode === 'table' && currentUser.role !== UserRole.STAFF ? (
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
                <th className="px-4 py-3 text-right">Hành động</th>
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
                        {booking.paidAmount >= booking.totalPrice ? 'Đã TT' : 'Còn nợ'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                     <div className="flex items-center justify-end gap-2">
                        <button 
                            onClick={() => openEditModal(booking)}
                            className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-colors" title="Sửa"
                        >
                            <Edit size={16} />
                        </button>
                        <button 
                            onClick={() => onDeleteBooking(booking.id)}
                            className="p-1 hover:bg-red-50 text-red-600 rounded transition-colors" title="Xóa"
                        >
                            <Trash2 size={16} />
                        </button>
                     </div>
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
                            {hours.map(h => (
                                <div key={h} className="absolute top-0 bottom-0 border-l border-dashed border-gray-200" style={{ left: `${(h/24)*100}%` }}></div>
                            ))}
                            {roomBookings.map(booking => {
                                const style = getBookingPosition(booking.checkIn, booking.checkOut);
                                const color = getCollaboratorColor(booking.collaboratorName);
                                return (
                                    <div 
                                        key={booking.id}
                                        onClick={() => openEditModal(booking)}
                                        className="absolute top-2 bottom-2 rounded-md shadow-sm text-xs text-white px-2 flex items-center overflow-hidden whitespace-nowrap cursor-pointer hover:opacity-90 hover:scale-[1.02] transition-all z-10"
                                        style={{ 
                                            left: style.left, 
                                            width: style.width,
                                            backgroundColor: color 
                                        }}
                                        title={`Khách: ${booking.customerName}\nNgười tạo: ${booking.collaboratorName}`}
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

      {/* ADD/EDIT BOOKING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">
                  {editingBookingId ? 'Cập nhật đặt phòng' : 'Tạo đặt phòng mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Khách hàng</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.customerName}
                      onChange={e => setFormData({...formData, customerName: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.customerPhone}
                      onChange={e => setFormData({...formData, customerPhone: e.target.value})}
                    />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cơ sở</label>
                    <select 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.facilityName}
                        onChange={e => setFormData({...formData, facilityName: e.target.value})}
                    >
                        {[...new Set(rooms.map(r => r.facilityName))].map(f => (
                            <option key={f} value={f}>{f}</option>
                        ))}
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phòng</label>
                    <select 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.roomCode}
                        onChange={e => setFormData({...formData, roomCode: e.target.value})}
                    >
                        {rooms.filter(r => r.facilityName === formData.facilityName).map(r => (
                            <option key={r.id} value={r.code}>{r.code}</option>
                        ))}
                    </select>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check-in</label>
                    <input 
                      type="datetime-local" 
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.checkIn}
                      onChange={e => setFormData({...formData, checkIn: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check-out</label>
                    <input 
                      type="datetime-local" 
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.checkOut}
                      onChange={e => setFormData({...formData, checkOut: e.target.value})}
                    />
                 </div>
              </div>

               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tổng tiền (VNĐ)</label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.totalPrice}
                      onChange={e => setFormData({...formData, totalPrice: Number(e.target.value)})}
                      disabled={currentUser.role === UserRole.STAFF} // Staff restriction
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Người tạo</label>
                     {currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER ? (
                         <select 
                             className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                             value={formData.collaboratorName}
                             onChange={e => setFormData({...formData, collaboratorName: e.target.value})}
                         >
                             {collaborators.map(c => (
                                 <option key={c.id} value={c.name}>{c.name}</option>
                             ))}
                         </select>
                     ) : (
                         <input 
                             type="text" 
                             disabled 
                             className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-500 outline-none"
                             value={formData.collaboratorName} // Show creator name from booking
                         />
                     )}
                 </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                 <div>
                    {editingBookingId && (
                        <button 
                            type="button"
                            onClick={handleDelete}
                            className="px-4 py-2 text-red-600 bg-red-50 font-medium hover:bg-red-100 rounded-lg transition-colors flex items-center gap-2"
                        >
                            <Trash2 size={16} /> Xóa
                        </button>
                    )}
                 </div>
                 <div className="flex gap-3">
                    <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Hủy bỏ
                    </button>
                    <button 
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
                    >
                        {editingBookingId ? 'Cập nhật' : 'Lưu Booking'}
                    </button>
                 </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;