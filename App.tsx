import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Bookings from './components/Bookings';
import Rooms from './components/Rooms';
import Expenses from './components/Expenses';
import Settings from './components/Settings';
import Collaborators from './components/Collaborators';
import Login from './components/Login';
import { Booking, Room, Collaborator, RoomStatus, User, UserRole, Expense, Setting } from './types';
import { mockBookings, mockRooms, mockCollaborators, mockExpenses, mockSettings } from './services/mockData';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Global State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Data State
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<Setting[]>([]);

  // Simulate loading data and validating session
  useEffect(() => {
    // 1. Session Validation (Simulated with localStorage)
    const storedUser = localStorage.getItem('hotel_pro_user');
    if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  // 2. Data Loading Logic - Role Based
  useEffect(() => {
    if (!currentUser) return;

    // Load common data
    setRooms(mockRooms);
    setCollaborators(mockCollaborators);
    setSettings(mockSettings);

    // Filter Sensitive Data
    if (currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER) {
        setBookings(mockBookings);
        setExpenses(mockExpenses);
    } else if (currentUser.role === UserRole.STAFF) {
        setBookings(mockBookings); 
        // Staff don't see expenses
        setExpenses([]);
    }
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('hotel_pro_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('hotel_pro_user');
    setBookings([]);
    setExpenses([]);
  };

  // --- HANDLERS ---

  // Room Handlers
  const handleRoomStatusChange = (roomId: string, newStatus: RoomStatus) => {
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: newStatus } : r));
  };

  const handleSaveRoom = (roomData: Partial<Room>) => {
    if (roomData.id) {
        setRooms(prev => prev.map(r => r.id === roomData.id ? { ...r, ...roomData } as Room : r));
    } else {
        const newRoom: Room = {
            id: String(Date.now()),
            code: roomData.code || 'New',
            facilityName: roomData.facilityName || 'Cơ sở 1',
            status: RoomStatus.CLEAN,
            price: roomData.price || 0,
            type: roomData.type || 'Standard'
        };
        setRooms(prev => [...prev, newRoom]);
    }
  };

  const handleDeleteRoom = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa phòng này không?')) {
        setRooms(prev => prev.filter(r => r.id !== id));
    }
  };

  // Booking Handlers
  const handleSaveBooking = (bookingData: Partial<Booking>) => {
    if (!currentUser) return;

    if (bookingData.id && bookings.find(b => b.id === bookingData.id)) {
        const existingBooking = bookings.find(b => b.id === bookingData.id);
        const isOwner = existingBooking?.collaboratorName === currentUser.name;
        const isAdmin = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER;

        if (!isAdmin && !isOwner) {
            alert("Bạn không có quyền sửa booking của người khác!");
            return;
        }

        setBookings(prev => prev.map(b => b.id === bookingData.id ? { ...b, ...bookingData } as Booking : b));
    } else {
        const newBooking: Booking = {
            id: `BK${Date.now()}`,
            createdDate: new Date().toISOString(),
            facilityName: bookingData.facilityName || '',
            roomCode: bookingData.roomCode || '',
            customerName: bookingData.customerName || 'Khách lẻ',
            customerPhone: bookingData.customerPhone || '',
            checkIn: bookingData.checkIn || new Date().toISOString(),
            checkOut: bookingData.checkOut || new Date().toISOString(),
            totalPrice: bookingData.totalPrice || 0,
            paidAmount: 0,
            status: 'Confirmed',
            collaboratorName: currentUser.name,
            payments: [],
            note: bookingData.note || ''
        };
        
        setBookings(prev => [...prev, newBooking]);
        
        // Auto update room status
        const now = new Date();
        const checkIn = new Date(newBooking.checkIn);
        if (Math.abs(now.getTime() - checkIn.getTime()) < 3600000) { 
             const room = rooms.find(r => r.facilityName === newBooking.facilityName && r.code === newBooking.roomCode);
             if (room) handleRoomStatusChange(room.id, RoomStatus.OCCUPIED);
        }
    }
  };

  const handleDeleteBooking = (bookingId: string) => {
     if (!currentUser) return;

     const existingBooking = bookings.find(b => b.id === bookingId);
     if (!existingBooking) return;

     const isOwner = existingBooking.collaboratorName === currentUser.name;
     const isAdmin = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER;

     if (!isAdmin && !isOwner) {
         alert("Bạn không có quyền xóa booking của người khác!");
         return;
     }

     if (window.confirm("Bạn có chắc chắn muốn xóa booking này?")) {
        setBookings(prev => prev.filter(b => b.id !== bookingId));
     }
  };

  // Expense Handlers
  const handleSaveExpense = (expenseData: Partial<Expense>) => {
      if (expenseData.id) {
          setExpenses(prev => prev.map(e => e.id === expenseData.id ? { ...e, ...expenseData } as Expense : e));
      } else {
          const newExpense: Expense = {
              id: `EX${Date.now()}`,
              date: expenseData.date || new Date().toISOString(),
              facilityName: expenseData.facilityName || '',
              category: expenseData.category || '',
              amount: expenseData.amount || 0,
              description: expenseData.description || ''
          };
          setExpenses(prev => [...prev, newExpense]);
      }
  };

  const handleDeleteExpense = (id: string) => {
      if (window.confirm('Xóa khoản chi này?')) {
          setExpenses(prev => prev.filter(e => e.id !== id));
      }
  };

  // Setting Handler
  const handleSaveSetting = (key: string, value: string) => {
      setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
  };

  // --- RENDER ---
  const renderContent = () => {
    if (!currentUser) return null;

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard bookings={bookings} rooms={rooms} currentUser={currentUser} />;
      case 'bookings':
        return (
            <Bookings 
                bookings={bookings} 
                rooms={rooms} 
                collaborators={collaborators} 
                onSaveBooking={handleSaveBooking}
                onDeleteBooking={handleDeleteBooking}
                currentUser={currentUser}
            />
        );
      case 'rooms':
        return (
            <Rooms 
                rooms={rooms} 
                onStatusChange={handleRoomStatusChange} 
                onSaveRoom={handleSaveRoom}
                onDeleteRoom={handleDeleteRoom}
                currentUser={currentUser}
            />
        );
      case 'collaborators':
        if (currentUser.role === UserRole.STAFF) return <div className="p-8 text-red-500">Bạn không có quyền truy cập</div>;
        return <Collaborators collaborators={collaborators} />;
      case 'expenses':
        if (currentUser.role === UserRole.STAFF) return <div className="p-8 text-red-500">Bạn không có quyền truy cập</div>;
        return (
            <Expenses 
                expenses={expenses} 
                onSaveExpense={handleSaveExpense} 
                onDeleteExpense={handleDeleteExpense}
                facilities={[...new Set(rooms.map(r => r.facilityName))]}
            />
        );
      case 'reports':
        if (currentUser.role === UserRole.STAFF) return <div className="p-8 text-red-500">Bạn không có quyền truy cập</div>;
        return <div className="p-8 text-center text-gray-500">Báo cáo chi tiết (Đang phát triển)</div>;
      case 'settings':
        if (currentUser.role !== UserRole.ADMIN) return <div className="p-8 text-red-500">Chỉ Admin mới có quyền truy cập</div>;
        return <Settings settings={settings} onSaveSetting={handleSaveSetting} />;
      default:
        return <Dashboard bookings={bookings} rooms={rooms} currentUser={currentUser} />;
    }
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className={`flex-1 transition-all duration-300 ease-in-out overflow-y-auto ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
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