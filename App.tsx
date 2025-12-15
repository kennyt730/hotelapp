import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Bookings from './components/Bookings';
import Rooms from './components/Rooms';
import Expenses from './components/Expenses';
import Settings from './components/Settings';
import Collaborators from './components/Collaborators';
import Login from './components/Login';
import ChangePassword from './components/ChangePassword';
import { Booking, Room, Collaborator, RoomStatus, User, UserRole, Expense, Setting } from './types';
import { mockBookings, mockRooms, mockCollaborators, mockExpenses, mockSettings, mockUsers } from './services/mockData';
import { Menu } from 'lucide-react';

// Storage Keys
const STORAGE_KEYS = {
  BOOKINGS: 'hotel_pro_bookings',
  ROOMS: 'hotel_pro_rooms',
  COLLABORATORS: 'hotel_pro_collaborators',
  EXPENSES: 'hotel_pro_expenses',
  SETTINGS: 'hotel_pro_settings',
  USERS: 'hotel_pro_users',
  CURRENT_USER: 'hotel_pro_current_user'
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
  const [users, setUsers] = useState<User[]>([]);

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
    const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
    }

    // 2. Load Users for Login check (must be available before login)
    const allUsers = loadData(STORAGE_KEYS.USERS, mockUsers);
    setUsers(allUsers);
  }, []);

  // 3. Data Loading Logic - Role Based (Triggered when currentUser changes)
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
    if (currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER) {
        setBookings(allBookings);
        setExpenses(allExpenses);
    } else if (currentUser.role === UserRole.STAFF) {
        setBookings(allBookings);
        setExpenses([]); 
    }
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    setBookings([]);
    setExpenses([]);
  };

  const handleChangePassword = (newPassword: string) => {
      if (!currentUser) return;

      // 1. Update Current User State
      const updatedUser = { ...currentUser, passwordHash: newPassword, mustChangePassword: false };
      setCurrentUser(updatedUser);
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));

      // 2. Update User List
      const updatedUsers = users.map(u => u.username === currentUser.username ? updatedUser : u);
      setUsers(updatedUsers);
      saveData(STORAGE_KEYS.USERS, updatedUsers);

      alert("Đổi mật khẩu thành công!");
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

    // --- VALIDATION LOGIC START ---
    const newCheckIn = new Date(bookingData.checkIn || '').getTime();
    const newCheckOut = new Date(bookingData.checkOut || '').getTime();

    if (newCheckIn >= newCheckOut) {
        alert("Thời gian check-in phải trước thời gian check-out!");
        return;
    }

    // Check for overlap
    const hasOverlap = bookings.some(existingBooking => {
        // Skip self if editing
        if (bookingData.id && existingBooking.id === bookingData.id) return false;

        // Check facility and room match
        if (existingBooking.facilityName !== bookingData.facilityName || 
            existingBooking.roomCode !== bookingData.roomCode) {
            return false;
        }

        // Logic: (StartA < EndB) && (EndA > StartB)
        const existingCheckIn = new Date(existingBooking.checkIn).getTime();
        const existingCheckOut = new Date(existingBooking.checkOut).getTime();

        return newCheckIn < existingCheckOut && newCheckOut > existingCheckIn;
    });

    if (hasOverlap) {
        alert(`Phòng ${bookingData.roomCode} tại ${bookingData.facilityName} đã có khách trong khoảng thời gian này! Vui lòng chọn thời gian khác hoặc phòng khác.`);
        return;
    }
    // --- VALIDATION LOGIC END ---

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
    
    setBookings(updatedBookings);
    saveData(STORAGE_KEYS.BOOKINGS, updatedBookings);

    if (!bookingData.id || (bookingData.id && !bookings.find(b => b.id === bookingData.id))) {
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

  // Collaborator Handlers (Sync with User Accounts)
  const handleSaveCollaborator = (collabData: Partial<Collaborator>) => {
    if (currentUser?.role !== UserRole.ADMIN) {
        alert("Chỉ Admin mới có quyền quản lý nhân viên!");
        return;
    }

    // 1. Update Collaborator List
    let updatedCollaborators;
    let collabId = collabData.id;

    if (collabData.id) {
        updatedCollaborators = collaborators.map(c => c.id === collabData.id ? { ...c, ...collabData } as Collaborator : c);
    } else {
        collabId = String(Date.now());
        const newCollab: Collaborator = {
            id: collabId,
            name: collabData.name || 'New Staff',
            role: collabData.role || UserRole.STAFF,
            color: collabData.color || '#cccccc',
            commissionRate: collabData.commissionRate || 0,
            phone: collabData.phone || '',
            email: collabData.email || '',
            username: collabData.username || ''
        };
        updatedCollaborators = [...collaborators, newCollab];
    }
    setCollaborators(updatedCollaborators);
    saveData(STORAGE_KEYS.COLLABORATORS, updatedCollaborators);

    // 2. Update/Create User Account (Authentication)
    if (collabData.username && collabData.password) {
        let updatedUsers = [...users];
        const existingUserIndex = users.findIndex(u => u.username === collabData.username);

        if (existingUserIndex >= 0) {
            // Update existing user (reset password if provided)
            updatedUsers[existingUserIndex] = {
                ...updatedUsers[existingUserIndex],
                passwordHash: collabData.password,
                mustChangePassword: true // Force change on manual reset
            };
        } else {
            // Create new user
            const newUser: User = {
                id: collabId || '',
                name: collabData.name || '',
                role: collabData.role || UserRole.STAFF,
                color: collabData.color || '#cccccc',
                commissionRate: collabData.commissionRate || 0,
                username: collabData.username,
                passwordHash: collabData.password,
                mustChangePassword: true, // Force change for new user
                phone: collabData.phone,
                email: collabData.email
            };
            updatedUsers = [...updatedUsers, newUser];
        }
        setUsers(updatedUsers);
        saveData(STORAGE_KEYS.USERS, updatedUsers);
    }
  };

  const handleDeleteCollaborator = (id: string) => {
    if (currentUser?.role !== UserRole.ADMIN) return;
    
    if (window.confirm('Xóa nhân viên này? Tài khoản đăng nhập tương ứng cũng sẽ bị xóa.')) {
        // Find collab to get username
        const collab = collaborators.find(c => c.id === id);
        
        // Remove Collaborator
        const updatedCollaborators = collaborators.filter(c => c.id !== id);
        setCollaborators(updatedCollaborators);
        saveData(STORAGE_KEYS.COLLABORATORS, updatedCollaborators);

        // Remove User
        if (collab && collab.username) {
            const updatedUsers = users.filter(u => u.username !== collab.username);
            setUsers(updatedUsers);
            saveData(STORAGE_KEYS.USERS, updatedUsers);
        }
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

    // Check force password change
    if (currentUser.mustChangePassword) {
        return <ChangePassword onPasswordChange={handleChangePassword} onLogout={handleLogout} />;
    }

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
    return <Login onLogin={handleLogin} users={users} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      {!currentUser.mustChangePassword && (
          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            isOpen={isSidebarOpen} 
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
      )}

      <main className={`flex-1 transition-all duration-300 ease-in-out overflow-y-auto ${(!currentUser.mustChangePassword && isSidebarOpen) ? 'ml-64' : (!currentUser.mustChangePassword ? 'ml-20' : 'ml-0')}`}>
        {!currentUser.mustChangePassword && (
            <header className="bg-white border-b border-gray-200 sticky top-0 z-40 px-6 py-3 flex items-center justify-between lg:hidden">
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md hover:bg-gray-100">
                    <Menu size={24} />
                </button>
                <span className="font-bold text-gray-800">Hotel Pro</span>
            </header>
        )}

        <div className="p-6 max-w-[1920px] mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;