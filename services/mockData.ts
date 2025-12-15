import { Room, RoomStatus, UserRole, Collaborator, Booking, User, Expense, Setting } from '../types';

export const mockRooms: Room[] = [
  { id: '1', code: '101', facilityName: 'Cơ sở 1', status: RoomStatus.CLEAN, price: 300000, type: 'Single' },
  { id: '2', code: '102', facilityName: 'Cơ sở 1', status: RoomStatus.DIRTY, price: 300000, type: 'Single' },
  { id: '3', code: '103', facilityName: 'Cơ sở 1', status: RoomStatus.OCCUPIED, price: 350000, type: 'Double' },
  { id: '4', code: '201', facilityName: 'Cơ sở 2', status: RoomStatus.CLEANING, price: 400000, type: 'VIP' },
  { id: '5', code: '202', facilityName: 'Cơ sở 2', status: RoomStatus.CLEAN, price: 400000, type: 'VIP' },
];

export const mockCollaborators: Collaborator[] = [
  { id: '1', name: 'Nguyễn Văn Admin', role: UserRole.ADMIN, color: '#3782f4', commissionRate: 0, phone: '0901234567', email: 'admin@hotel.com', username: 'admin' },
  { id: '2', name: 'Trần Thị Sale', role: UserRole.STAFF, color: '#24c560', commissionRate: 10, phone: '0909888777', email: 'sale@hotel.com', username: 'staff' },
  { id: '3', name: 'Lê Quản Lý', role: UserRole.MANAGER, color: '#f99d07', commissionRate: 5, phone: '0912345678', email: 'manager@hotel.com' },
];

// MOCK USERS FOR LOGIN
// Password mặc định là '123456' cho demo
export const mockUsers: User[] = [
  { 
    ...mockCollaborators[0], 
    username: 'admin', 
    passwordHash: '123456',
    mustChangePassword: false 
  },
  { 
    ...mockCollaborators[1], 
    username: 'staff', 
    passwordHash: '123456',
    mustChangePassword: true // Demo feature: Staff must change password
  }
];

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

export const mockBookings: Booking[] = [
  {
    id: 'BK001',
    createdDate: new Date().toISOString(),
    facilityName: 'Cơ sở 1',
    roomCode: '103',
    customerName: 'Phạm Văn Khách',
    customerPhone: '0912345678',
    checkIn: new Date(today.setHours(14, 0, 0, 0)).toISOString(),
    checkOut: new Date(tomorrow.setHours(12, 0, 0, 0)).toISOString(),
    totalPrice: 350000,
    paidAmount: 100000,
    status: 'Confirmed',
    collaboratorName: 'Trần Thị Sale',
    payments: [{ date: new Date().toISOString(), amount: 100000, note: 'Cọc' }],
    note: 'Khách cần checkin sớm'
  },
  {
    id: 'BK002',
    createdDate: new Date().toISOString(),
    facilityName: 'Cơ sở 1',
    roomCode: '102',
    customerName: 'Nguyễn Thị B',
    customerPhone: '0987654321',
    checkIn: new Date(today.setHours(10, 0, 0, 0)).toISOString(), // Checked out previously
    checkOut: new Date(today.setHours(12, 0, 0, 0)).toISOString(),
    totalPrice: 150000,
    paidAmount: 150000,
    status: 'Completed',
    collaboratorName: 'Nguyễn Văn Admin',
    payments: [],
    note: 'Nghỉ giờ'
  }
];

export const mockExpenses: Expense[] = [
  { id: 'EX001', date: new Date().toISOString(), facilityName: 'Cơ sở 1', category: 'Điện nước', amount: 1500000, description: 'Tiền điện tháng 5' },
  { id: 'EX002', date: new Date().toISOString(), facilityName: 'Cơ sở 2', category: 'Vật tư', amount: 500000, description: 'Mua nước tẩy rửa' },
];

export const mockSettings: Setting[] = [
  { key: 'hotel_name', value: 'Hotel Manager Pro', description: 'Tên hiển thị của khách sạn' },
  { key: 'checkin_time', value: '14:00', description: 'Giờ check-in mặc định' },
  { key: 'checkout_time', value: '12:00', description: 'Giờ check-out mặc định' },
  { key: 'currency', value: 'VND', description: 'Đơn vị tiền tệ' },
];