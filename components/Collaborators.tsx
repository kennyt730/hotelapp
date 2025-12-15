import React, { useState } from 'react';
import { Collaborator, UserRole, User } from '../types';
import { Shield, ShieldAlert, User as UserIcon, Percent, Mail, Phone, Edit, Trash2, Plus, X, Lock, Key } from 'lucide-react';

interface CollaboratorsProps {
  collaborators: Collaborator[];
  onSave: (data: Partial<Collaborator>) => void;
  onDelete: (id: string) => void;
  currentUser: User;
}

const Collaborators: React.FC<CollaboratorsProps> = ({ collaborators, onSave, onDelete, currentUser }) => {
  const isAdmin = currentUser.role === UserRole.ADMIN;
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const defaultFormData: Partial<Collaborator> = {
    name: '',
    role: UserRole.STAFF,
    color: '#24c560',
    commissionRate: 0,
    phone: '',
    email: '',
    username: '',
    password: ''
  };
  
  const [formData, setFormData] = useState(defaultFormData);

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return <ShieldAlert className="text-red-500" size={18} />;
      case UserRole.MANAGER: return <Shield className="text-blue-500" size={18} />;
      default: return <UserIcon className="text-gray-500" size={18} />;
    }
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return 'bg-red-100 text-red-700';
      case UserRole.MANAGER: return 'bg-blue-100 text-blue-700';
      case UserRole.INVESTOR: return 'bg-purple-100 text-purple-700';
      default: return 'bg-green-100 text-green-700';
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData(defaultFormData);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (collab: Collaborator) => {
    setEditingId(collab.id);
    setFormData({
      name: collab.name,
      role: collab.role,
      color: collab.color,
      commissionRate: collab.commissionRate,
      phone: collab.phone || '',
      email: collab.email || '',
      username: collab.username || '',
      password: '' // Reset password field on edit
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: editingId || undefined,
      ...formData
    });
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
      onDelete(id);
  };

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý nhân viên</h2>
        {isAdmin && (
            <button 
                onClick={handleOpenCreate}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
                <Plus size={16} /> Thêm nhân viên
            </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-4">Nhân viên</th>
              <th className="px-6 py-4">Tài khoản</th>
              <th className="px-6 py-4">Vai trò</th>
              <th className="px-6 py-4">Hoa hồng (%)</th>
              <th className="px-6 py-4">Liên hệ</th>
              <th className="px-6 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {collaborators.map((collab) => (
              <tr key={collab.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                        style={{ backgroundColor: collab.color }}
                    >
                        {collab.name.charAt(0)}
                    </div>
                    <div>
                        <div className="font-medium text-gray-900">{collab.name}</div>
                        <div className="text-xs text-gray-500">ID: {collab.id}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">
                    {collab.username ? (
                        <span className="flex items-center gap-1 font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                            <UserIcon size={12} /> {collab.username}
                        </span>
                    ) : (
                        <span className="text-xs italic text-gray-400">Chưa cấp</span>
                    )}
                </td>
                <td className="px-6 py-4">
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(collab.role)}`}>
                    {getRoleIcon(collab.role)}
                    {collab.role}
                  </div>
                </td>
                <td className="px-6 py-4">
                    <div className="flex items-center gap-2 font-medium text-gray-700">
                        <Percent size={16} className="text-gray-400" />
                        {collab.commissionRate}%
                    </div>
                </td>
                <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-gray-500">
                        <div className="flex items-center gap-2 text-xs">
                            <Phone size={14} /> {collab.phone || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                            <Mail size={14} /> {collab.email || 'N/A'}
                        </div>
                    </div>
                </td>
                <td className="px-6 py-4 text-right">
                    {isAdmin && (
                        <div className="flex items-center justify-end gap-2">
                             <button 
                                onClick={() => handleOpenEdit(collab)}
                                className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-colors"
                             >
                                <Edit size={16} />
                             </button>
                             <button 
                                onClick={() => handleDelete(collab.id)}
                                className="p-1 hover:bg-red-50 text-red-600 rounded transition-colors"
                             >
                                <Trash2 size={16} />
                             </button>
                        </div>
                    )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

       {/* Add/Edit Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">
                  {editingId ? 'Sửa thông tin nhân viên' : 'Thêm nhân viên mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
               {/* Personal Info */}
               <div className="space-y-4 border-b border-gray-100 pb-4">
                   <h4 className="text-sm font-semibold text-gray-500 uppercase">Thông tin cá nhân</h4>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                      <input 
                        required
                        type="text" 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        placeholder="VD: Nguyễn Văn A"
                      />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò</label>
                          <select 
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.role}
                            onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                          >
                              {Object.values(UserRole).map(role => (
                                  <option key={role} value={role}>{role}</option>
                              ))}
                          </select>
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Màu đại diện</label>
                          <div className="flex items-center gap-2">
                              <input 
                                type="color" 
                                className="h-10 w-10 p-0 border-0 rounded cursor-pointer"
                                value={formData.color}
                                onChange={e => setFormData({...formData, color: e.target.value})}
                              />
                              <span className="text-xs text-gray-500">{formData.color}</span>
                          </div>
                       </div>
                   </div>

                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Hoa hồng (%)</label>
                      <input 
                        type="number"
                        min="0"
                        max="100" 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.commissionRate}
                        onChange={e => setFormData({...formData, commissionRate: Number(e.target.value)})}
                      />
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                          <input 
                            type="text" 
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.phone}
                            onChange={e => setFormData({...formData, phone: e.target.value})}
                            placeholder="09..."
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                          <input 
                            type="email" 
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                            placeholder="example@mail.com"
                          />
                       </div>
                   </div>
               </div>

               {/* Account Info */}
               <div className="space-y-4">
                   <h4 className="text-sm font-semibold text-gray-500 uppercase flex items-center gap-2">
                       <Lock size={14} /> Thông tin đăng nhập
                   </h4>
                   <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập</label>
                          <div className="relative">
                            <UserIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                type="text" 
                                className="w-full pl-9 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.username}
                                onChange={e => setFormData({...formData, username: e.target.value})}
                                placeholder="Tên đăng nhập"
                                autoComplete="new-password"
                            />
                          </div>
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                              {editingId ? 'Mật khẩu mới (Để trống nếu không đổi)' : 'Mật khẩu'}
                          </label>
                          <div className="relative">
                             <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                             <input 
                                type="password" 
                                className="w-full pl-9 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.password}
                                onChange={e => setFormData({...formData, password: e.target.value})}
                                placeholder={editingId ? '******' : 'Nhập mật khẩu'}
                                autoComplete="new-password"
                             />
                          </div>
                       </div>
                   </div>
                   {editingId && formData.password && (
                       <p className="text-xs text-orange-600 bg-orange-50 p-2 rounded">
                           Lưu ý: Nhân viên sẽ phải đổi mật khẩu này trong lần đăng nhập tiếp theo.
                       </p>
                   )}
                   {!editingId && (
                       <p className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                           Nhân viên mới sẽ được yêu cầu đổi mật khẩu trong lần đăng nhập đầu tiên.
                       </p>
                   )}
               </div>

               <div className="pt-4 flex items-center justify-end gap-3">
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
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Collaborators;