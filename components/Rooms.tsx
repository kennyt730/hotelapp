import React, { useState } from 'react';
import { Room, RoomStatus, User, UserRole } from '../types';
import { MoreVertical, BedDouble, Edit, Trash2, Plus, X } from 'lucide-react';

interface RoomsProps {
  rooms: Room[];
  onStatusChange: (roomId: string, status: RoomStatus) => void;
  onSaveRoom: (room: Partial<Room>) => void;
  onDeleteRoom: (id: string) => void;
  currentUser: User;
}

const Rooms: React.FC<RoomsProps> = ({ rooms, onStatusChange, onSaveRoom, onDeleteRoom, currentUser }) => {
  // Group rooms by facility
  const facilities = [...new Set(rooms.map(r => r.facilityName))];
  const canManage = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Room>>({
    code: '',
    facilityName: facilities[0] || 'Cơ sở 1',
    price: 300000,
    type: 'Single',
    status: RoomStatus.CLEAN
  });

  const getStatusColor = (status: RoomStatus) => {
    switch(status) {
        case RoomStatus.CLEAN: return 'bg-green-100 text-green-700 border-green-200';
        case RoomStatus.DIRTY: return 'bg-red-100 text-red-700 border-red-200';
        case RoomStatus.CLEANING: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        case RoomStatus.OCCUPIED: return 'bg-blue-100 text-blue-700 border-blue-200';
        default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleOpenCreate = () => {
    setEditingRoomId(null);
    setFormData({
        code: '',
        facilityName: facilities[0] || 'Cơ sở 1',
        price: 300000,
        type: 'Standard',
        status: RoomStatus.CLEAN
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room: Room) => {
    setEditingRoomId(room.id);
    setFormData({
        code: room.code,
        facilityName: room.facilityName,
        price: room.price,
        type: room.type,
        status: room.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveRoom({
        id: editingRoomId || undefined,
        ...formData
    });
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (editingRoomId) {
        onDeleteRoom(editingRoomId);
        setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Quản lý Phòng</h2>
            {canManage && (
                <button 
                    onClick={handleOpenCreate}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    <Plus size={16} /> Thêm Phòng
                </button>
            )}
       </div>

      {facilities.map(facility => (
        <div key={facility} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <div className="flex items-center justify-between mb-6">
               <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                   <BedDouble className="text-blue-600" />
                   {facility}
               </h3>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {rooms.filter(r => r.facilityName === facility).map(room => (
                  <div key={room.id} className="relative group">
                      <div 
                        onClick={() => canManage && handleOpenEdit(room)}
                        className={`p-4 rounded-lg border-2 text-center transition-all cursor-pointer hover:shadow-md ${getStatusColor(room.status)}`}
                      >
                          <h4 className="text-lg font-bold mb-1">{room.code}</h4>
                          <p className="text-xs uppercase font-semibold">{room.status}</p>
                          <p className="text-xs mt-2 opacity-75">{room.type}</p>
                          <p className="text-xs mt-1 font-mono font-medium">{new Intl.NumberFormat('vi-VN').format(room.price)}</p>
                      </div>
                      
                      {/* Hover Actions */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                         <div className="p-1 bg-white/80 rounded-full shadow">
                             <MoreVertical size={14} className="text-gray-600"/>
                         </div>
                      </div>

                      {/* Quick Status Change Actions */}
                      <div className="mt-2 flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                            onClick={(e) => { e.stopPropagation(); onStatusChange(room.id, RoomStatus.CLEAN); }}
                            className="w-4 h-4 rounded-full bg-green-500 border border-white shadow-sm hover:scale-110 transition-transform" title="Đã dọn"
                         />
                         <button 
                            onClick={(e) => { e.stopPropagation(); onStatusChange(room.id, RoomStatus.DIRTY); }}
                            className="w-4 h-4 rounded-full bg-red-500 border border-white shadow-sm hover:scale-110 transition-transform" title="Bẩn"
                         />
                         <button 
                            onClick={(e) => { e.stopPropagation(); onStatusChange(room.id, RoomStatus.CLEANING); }}
                            className="w-4 h-4 rounded-full bg-yellow-500 border border-white shadow-sm hover:scale-110 transition-transform" title="Đang dọn"
                         />
                      </div>
                  </div>
              ))}
           </div>
        </div>
      ))}

      {/* Add/Edit Room Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">
                  {editingRoomId ? 'Sửa thông tin phòng' : 'Thêm phòng mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mã phòng</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.code}
                    onChange={e => setFormData({...formData, code: e.target.value})}
                    placeholder="VD: 101"
                  />
               </div>
               
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tên cơ sở</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.facilityName}
                    onChange={e => setFormData({...formData, facilityName: e.target.value})}
                    placeholder="VD: Cơ sở 1"
                    list="facility-options"
                  />
                  <datalist id="facility-options">
                    {facilities.map(f => <option key={f} value={f} />)}
                  </datalist>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loại phòng</label>
                    <input 
                        type="text" 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.type}
                        onChange={e => setFormData({...formData, type: e.target.value})}
                        placeholder="VD: VIP"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Giá thuê (VNĐ)</label>
                    <input 
                        required
                        type="number" 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.price}
                        onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                    />
                  </div>
               </div>

               <div className="pt-4 flex items-center justify-between">
                 <div>
                    {editingRoomId && (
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
                        Lưu thông tin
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

export default Rooms;