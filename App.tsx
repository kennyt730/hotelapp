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

// Storage Keys
const STORAGE_KEYS = {
  BOOKINGS: 'hotel_pro_bookings',
  ROOMS: 'hotel_pro_rooms',
  COLLABORATORS: 'hotel_pro_collaborators',
  EXPENSES: 'hotel_pro_expenses',
  SETTINGS: 'hotel_pro_settings',
  USER: 'hotel_pro_user'
};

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

  // Helper to load data with fallback to mock
  const loadData = (key: string, fallback: any) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
    } catch (e) {
        console.error(`Error loading key ${key}`, e);
        return fallback;
    }
  };

  // Helper to save data
  const saveData = (key: string, data: any) => {
      try {
          localStorage.setItem(key, JSON.stringify(data));
      } catch (e) {
          console.error(`Error saving key ${key}`, e);
      }
  };

  // Simulate loading data and validating session
  useEffect(() => {
    // 1. Session Validation
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  // 2. Data Loading Logic - Role Based
  useEffect(() => {
    if (!currentUser) return;

    // Load ALL data from LocalStorage or Fallback to Mock
    const allRooms = loadData(STORAGE_KEYS.ROOMS, mockRooms);
    const allCollaborators = loadData(STORAGE_KEYS.COLLABORATORS, mockCollaborators);
    const allSettings = loadData(STORAGE_KEYS.SETTINGS, mockSettings);
    const allBookings = loadData(STORAGE_KEYS.BOOKINGS, mockBookings);
    const allExpenses = loadData(STORAGE_KEYS.EXPENSES, mockExpenses);

    // Set State
    setRooms(allRooms);
    setCollaborators(allCollaborators);
    setSettings(allSettings);

    // Role-based visibility
    // Note: We maintain internal state. Saving relies on updating the full list from state.
    if (currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER) {
        setBookings(allBookings);
        setExpenses(allExpenses);
    } else if (currentUser.role === UserRole.STAFF) {
        setBookings(allBookings); // Staff sees all bookings
        setExpenses([]); // Staff doesn't see expenses
    }
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setBookings([]);
    setExpenses([]);
  };

  // --- HANDLERS ---

  // Room Handlers
  const handleRoomStatusChange = (roomId: string, newStatus: RoomStatus) => {
    const updatedRooms = rooms.map(r => r.id === roomId ? { ...r, status: newStatus } : r);
    setRooms(updatedRooms);
    saveData(STORAGE_KEYS.ROOMS, updatedRooms);
  };

  const handleSaveRoom = (roomData: Partial<Room>) => {
    let updatedRooms;
    if (roomData.id) {
        updatedRooms = rooms.map(r => r.id === roomData.id ? { ...r, ...roomData } as Room : r);
    } else {
        const newRoom: Room = {
            id: String(Date.now()),
            code: roomData.code || 'New',
            facilityName: roomData.facilityName || 'Cơ sở 1',
            status: RoomStatus.CLEAN,
            price: roomData.price || 0,
            type: roomData.type || 'Standard'
        };
        updatedRooms = [...rooms, newRoom];
    }
    setRooms(updatedRooms);
    saveData(STORAGE_KEYS.ROOMS, updatedRooms);
  };

  const handleDeleteRoom = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa phòng này không?')) {
        const updatedRooms = rooms.filter(r => r.id !== id);
        setRooms(updatedRooms);
        saveData(STORAGE_KEYS.ROOMS, updatedRooms);
    }
  };

  // Booking Handlers
  const handleSaveBooking = (bookingData: Partial<Booking>) => {
    if (!currentUser) return;

    // Copy current list to avoid mutation issues
    let updatedBookings = [...bookings];
    let newBookingId = bookingData.id;

    if (bookingData.id && bookings.find(b => b.id === bookingData.id)) {
        const existingBooking = bookings.find(b => b.id === bookingData.id);
        const isOwner = existingBooking?.collaboratorName === currentUser.name;
        const isAdmin = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER;

        if (!isAdmin && !isOwner) {
            alert("Bạn không có quyền sửa booking của người khác!");
            return;
        }

        updatedBookings = updatedBookings.map(b => b.id === bookingData.id ? { ...b, ...bookingData } as Booking : b);
    } else {
        newBookingId = `BK${Date.now()}`;
        const newBooking: Booking = {
            id: newBookingId,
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
        updatedBookings = [...updatedBookings, newBooking];
    }
    
    // Save Bookings
    setBookings(updatedBookings);
    saveData(STORAGE_KEYS.BOOKINGS, updatedBookings);

    // Auto update room status Logic
    if (!bookingData.id || (bookingData.id && !bookings.find(b => b.id === bookingData.id))) {
        // Only on create
        const now = new Date();
        const checkIn = new Date(bookingData.checkIn || '');
        if (Math.abs(now.getTime() - checkIn.getTime()) < 3600000) { 
             const room = rooms.find(r => r.facilityName === bookingData.facilityName && r.code === bookingData.roomCode);
             if (room) {
                 handleRoomStatusChange(room.id, RoomStatus.OCCUPIED);
             }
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
        const updatedBookings = bookings.filter(b => b.id !== bookingId);
        setBookings(updatedBookings);
        saveData(STORAGE_KEYS.BOOKINGS, updatedBookings);
     }
  };

  // Collaborator Handlers
  const handleSaveCollaborator = (collabData: Partial<Collaborator>) => {
    if (currentUser?.role !== UserRole.ADMIN) {
        alert("Chỉ Admin mới có quyền quản lý nhân viên!");
        return;
    }

    let updatedCollaborators;
    if (collabData.id) {
        updatedCollaborators = collaborators.map(c => c.id === collabData.id ? { ...c, ...collabData } as Collaborator : c);
    } else {
        const newCollab: Collaborator = {
            id: String(Date.now()),
            name: collabData.name || 'New Staff',
            role: collabData.role || UserRole.STAFF,
            color: collabData.color || '#cccccc',
            commissionRate: collabData.commissionRate || 0,
            phone: collabData.phone || '',
            email: collabData.email || ''
        };
        updatedCollaborators = [...collaborators, newCollab];
    }
    setCollaborators(updatedCollaborators);
    saveData(STORAGE_KEYS.COLLABORATORS, updatedCollaborators);
  };

  const handleDeleteCollaborator = (id: string) => {
    if (currentUser?.role !== UserRole.ADMIN) return;
    
    if (window.confirm('Xóa nhân viên này? Dữ liệu liên quan có thể bị ảnh hưởng.')) {
        const updatedCollaborators = collaborators.filter(c => c.id !== id);
        setCollaborators(updatedCollaborators);
        saveData(STORAGE_KEYS.COLLABORATORS, updatedCollaborators);
    }
  };

  // Expense Handlers
  const handleSaveExpense = (expenseData: Partial<Expense>) => {
      let updatedExpenses;
      if (expenseData.id) {
          updatedExpenses = expenses.map(e => e.id === expenseData.id ? { ...e, ...expenseData } as Expense : e);
      } else {
          const newExpense: Expense = {
              id: `EX${Date.now()}`,
              date: expenseData.date || new Date().toISOString(),
              facilityName: expenseData.facilityName || '',
              category: expenseData.category || '',
              amount: expenseData.amount || 0,
              description: expenseData.description || ''
          };
          updatedExpenses = [...expenses, newExpense];
      }
      setExpenses(updatedExpenses);
      saveData(STORAGE_KEYS.EXPENSES, updatedExpenses);
  };

  const handleDeleteExpense = (id: string) => {
      if (window.confirm('Xóa khoản chi này?')) {
          const updatedExpenses = expenses.filter(e => e.id !== id);
          setExpenses(updatedExpenses);
          saveData(STORAGE_KEYS.EXPENSES, updatedExpenses);
      }
  };

  // Setting Handler
  const handleSaveSetting = (key: string, value: string) => {
      const updatedSettings = settings.map(s => s.key === key ? { ...s, value } : s);
      setSettings(updatedSettings);
      saveData(STORAGE_KEYS.SETTINGS, updatedSettings);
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
        return (
            <Collaborators 
                collaborators={collaborators} 
                onSave={handleSaveCollaborator} 
                onDelete={handleDeleteCollaborator} 
                currentUser={currentUser}
            />
        );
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