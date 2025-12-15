import React from 'react';
import { Collaborator, UserRole } from '../types';
import { Shield, ShieldAlert, User, Percent, Mail, Phone } from 'lucide-react';

interface CollaboratorsProps {
  collaborators: Collaborator[];
}

const Collaborators: React.FC<CollaboratorsProps> = ({ collaborators }) => {
  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return <ShieldAlert className="text-red-500" size={18} />;
      case UserRole.MANAGER: return <Shield className="text-blue-500" size={18} />;
      default: return <User className="text-gray-500" size={18} />;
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

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý nhân viên</h2>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            + Thêm nhân viên
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-4">Nhân viên</th>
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
                            <Phone size={14} /> 0987 *** ***
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                            <Mail size={14} /> staff@hotel.com
                        </div>
                    </div>
                </td>
                <td className="px-6 py-4 text-right">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Sửa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Collaborators;