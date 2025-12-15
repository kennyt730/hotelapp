import React from 'react';
import { Room, RoomStatus } from '../types';
import { MoreVertical, BedDouble } from 'lucide-react';

interface RoomsProps {
  rooms: Room[];
  onStatusChange: (roomId: string, status: RoomStatus) => void;
}

const Rooms: React.FC<RoomsProps> = ({ rooms, onStatusChange }) => {
  // Group rooms by facility
  const facilities = [...new Set(rooms.map(r => r.facilityName))];

  const getStatusColor = (status: RoomStatus) => {
    switch(status) {
        case RoomStatus.CLEAN: return 'bg-green-100 text-green-700 border-green-200';
        case RoomStatus.DIRTY: return 'bg-red-100 text-red-700 border-red-200';
        case RoomStatus.CLEANING: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        case RoomStatus.OCCUPIED: return 'bg-blue-100 text-blue-700 border-blue-200';
        default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-8">
      {facilities.map(facility => (
        <div key={facility} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <div className="flex items-center justify-between mb-6">
               <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                   <BedDouble className="text-blue-600" />
                   {facility}
               </h3>
               <button className="text-sm text-blue-600 hover:underline">Quản lý cơ sở</button>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {rooms.filter(r => r.facilityName === facility).map(room => (
                  <div key={room.id} className="relative group">
                      <div className={`p-4 rounded-lg border-2 text-center transition-all cursor-pointer hover:shadow-md ${getStatusColor(room.status)}`}>
                          <h4 className="text-lg font-bold mb-1">{room.code}</h4>
                          <p className="text-xs uppercase font-semibold">{room.status}</p>
                          <p className="text-xs mt-2 opacity-75">{room.type}</p>
                      </div>
                      
                      {/* Hover Actions */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="p-1 bg-white rounded-full shadow hover:bg-gray-50">
                             <MoreVertical size={14} className="text-gray-600"/>
                         </button>
                      </div>

                      {/* Quick Status Change Actions (Simplified Demo) */}
                      <div className="mt-2 flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                            onClick={() => onStatusChange(room.id, RoomStatus.CLEAN)}
                            className="w-4 h-4 rounded-full bg-green-500 border border-white shadow-sm" title="Đã dọn"
                         />
                         <button 
                            onClick={() => onStatusChange(room.id, RoomStatus.DIRTY)}
                            className="w-4 h-4 rounded-full bg-red-500 border border-white shadow-sm" title="Bẩn"
                         />
                         <button 
                            onClick={() => onStatusChange(room.id, RoomStatus.CLEANING)}
                            className="w-4 h-4 rounded-full bg-yellow-500 border border-white shadow-sm" title="Đang dọn"
                         />
                      </div>
                  </div>
              ))}
           </div>
        </div>
      ))}
    </div>
  );
};

export default Rooms;
