import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Bookings from './components/Bookings';
import Rooms from './components/Rooms';
import Collaborators from './components/Collaborators';
import { Booking, Room, Collaborator, RoomStatus } from './types';
import { mockBookings, mockRooms, mockCollaborators } from './services/mockData';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  // Global State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Data State
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);

  // Simulate loading data
  useEffect(() => {
    // In a real app, this would be an API call
    setBookings(mockBookings);
    setRooms(mockRooms);
    setCollaborators(mockCollaborators);
  }, []);

  const handleRoomStatusChange = (roomId: string, newStatus: RoomStatus) => {
    setRooms(prev => prev.map(r => 
        r.id === roomId ? { ...r, status: newStatus } : r
    ));
  };

  const handleAddBooking = (newBookingData: Partial<Booking>) => {
    const newBooking: Booking = {
        id: `BK${Date.now()}`,
        createdDate: new Date().toISOString(),
        facilityName: newBookingData.facilityName || '',
        roomCode: newBookingData.roomCode || '',
        customerName: newBookingData.customerName || 'Khách lẻ',
        customerPhone: newBookingData.customerPhone || '',
        checkIn: newBookingData.checkIn || new Date().toISOString(),
        checkOut: newBookingData.checkOut || new Date().toISOString(),
        totalPrice: newBookingData.totalPrice || 0,
        paidAmount: 0,
        status: 'Confirmed',
        collaboratorName: newBookingData.collaboratorName || '',
        payments: [],
        note: ''
    };
    
    setBookings(prev => [...prev, newBooking]);
    // Optional: Auto update room status to OCCUPIED if check-in is now
    const now = new Date();
    const checkIn = new Date(newBooking.checkIn);
    if (Math.abs(now.getTime() - checkIn.getTime()) < 3600000) { // within 1 hour
         const room = rooms.find(r => r.facilityName === newBooking.facilityName && r.code === newBooking.roomCode);
         if (room) handleRoomStatusChange(room.id, RoomStatus.OCCUPIED);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard bookings={bookings} rooms={rooms} />;
      case 'bookings':
        return (
            <Bookings 
                bookings={bookings} 
                rooms={rooms} 
                collaborators={collaborators} 
                onAddBooking={handleAddBooking}
            />
        );
      case 'rooms':
        return <Rooms rooms={rooms} onStatusChange={handleRoomStatusChange} />;
      case 'collaborators':
        return <Collaborators collaborators={collaborators} />;
      case 'expenses':
        return <div className="p-8 text-center text-gray-500">Quản lý chi phí (Đang phát triển)</div>;
      case 'reports':
        return <div className="p-8 text-center text-gray-500">Báo cáo chi tiết (Đang phát triển)</div>;
      case 'settings':
        return <div className="p-8 text-center text-gray-500">Cài đặt hệ thống (Đang phát triển)</div>;
      default:
        return <Dashboard bookings={bookings} rooms={rooms} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <main className={`flex-1 transition-all duration-300 ease-in-out overflow-y-auto ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Mobile Toggle & Top Bar (Optional) */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-40 px-6 py-3 flex items-center justify-between lg:hidden">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md hover:bg-gray-100">
                <Menu size={24} />
            </button>
            <span className="font-bold text-gray-800">Hotel Pro</span>
        </header>

        <div className="p-6 max-w-[1920px] mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;