import React, { useState } from 'react';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';

interface ChangePasswordProps {
  onPasswordChange: (newPassword: string) => void;
  onLogout: () => void;
}

const ChangePassword: React.FC<ChangePasswordProps> = ({ onPasswordChange, onLogout }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mật khẩu nhập lại không khớp.');
      return;
    }

    onPasswordChange(newPassword);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="bg-orange-500 p-8 text-center">
          <div className="inline-flex p-3 bg-white/20 rounded-full mb-4">
            <Lock className="text-white" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-white">Yêu cầu đổi mật khẩu</h1>
          <p className="text-orange-100 mt-2">Vì lý do bảo mật, vui lòng đổi mật khẩu trong lần đăng nhập đầu tiên.</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                <AlertCircle size={16} />
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 block">Mật khẩu mới</label>
              <input
                type="password"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                placeholder="Nhập mật khẩu mới"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 block">Nhập lại mật khẩu</label>
              <input
                type="password"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                placeholder="Xác nhận mật khẩu"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} /> Đổi mật khẩu & Truy cập
            </button>
            
            <button
                type="button"
                onClick={onLogout}
                className="w-full text-center text-gray-500 hover:text-gray-700 text-sm mt-4 hover:underline"
            >
                Quay lại đăng nhập
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;