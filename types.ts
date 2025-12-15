export enum RoomStatus {
  CLEAN = 'Đã dọn',
  DIRTY = 'Bẩn',
  CLEANING = 'Đang dọn',
  OCCUPIED = 'Có khách'
}

export enum UserRole {
  ADMIN = 'Admin',
  MANAGER = 'Quản lý',
  STAFF = 'Nhân viên',
  INVESTOR = 'Nhà đầu tư'
}

export interface Payment {
  date: string;
  amount: number;
  note: string;
}

export interface Booking {
  id: string;
  createdDate: string;
  facilityName: string;
  roomCode: string;
  customerName: string;
  customerPhone: string;
  checkIn: string; // ISO String
  checkOut: string; // ISO String
  totalPrice: number;
  paidAmount: number;
  status: string;
  collaboratorName: string;
  payments: Payment[];
  note?: string;
}

export interface Room {
  id: string;
  code: string;
  facilityName: string;
  status: RoomStatus;
  price: number;
  type: string;
}

export interface Collaborator {
  id: string;
  name: string;
  role: UserRole;
  color: string;
  commissionRate: number;
  phone?: string;
  email?: string;
  // Optional fields for UI form handling
  username?: string; 
  password?: string;
}

export interface User extends Collaborator {
  username: string;
  passwordHash: string; // Trong thực tế sẽ lưu hash, ở đây demo lưu plain hoặc simple hash
  mustChangePassword?: boolean; // Cờ bắt buộc đổi mật khẩu
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  description: string;
  facilityName: string;
}

export interface Setting {
  key: string;
  value: string;
  description?: string;
}