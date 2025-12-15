import React, { useState } from 'react';
import { Expense } from '../types';
import { Plus, Trash2, Edit, X, Search, Filter } from 'lucide-react';

interface ExpensesProps {
  expenses: Expense[];
  onSaveExpense: (expense: Partial<Expense>) => void;
  onDeleteExpense: (id: string) => void;
  facilities: string[];
}

const Expenses: React.FC<ExpensesProps> = ({ expenses, onSaveExpense, onDeleteExpense, facilities }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const defaultFormData: Partial<Expense> = {
    date: new Date().toISOString().slice(0, 10),
    facilityName: facilities[0] || '',
    category: 'Vật tư',
    amount: 0,
    description: ''
  };
  const [formData, setFormData] = useState(defaultFormData);

  // Filter logic
  const filteredExpenses = expenses.filter(ex => 
    ex.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ex.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalAmount = filteredExpenses.reduce((sum, ex) => sum + ex.amount, 0);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
        ...defaultFormData,
        facilityName: facilities[0] || ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (expense: Expense) => {
    setEditingId(expense.id);
    setFormData({
        date: expense.date.slice(0, 10),
        facilityName: expense.facilityName,
        category: expense.category,
        amount: expense.amount,
        description: expense.description
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveExpense({
        id: editingId || undefined,
        ...formData,
        date: new Date(formData.date!).toISOString()
    });
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (editingId) {
        onDeleteExpense(editingId);
        setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Quản lý Chi Phí</h2>
            <p className="text-sm text-gray-500">Tổng chi phí: <span className="font-bold text-red-600">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount)}</span></p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
             <div className="relative flex-1 sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Tìm khoản chi..." 
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             <button 
                onClick={handleOpenCreate}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
             >
                <Plus size={16} /> Thêm khoản chi
             </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-4">Ngày chi</th>
              <th className="px-6 py-4">Cơ sở</th>
              <th className="px-6 py-4">Hạng mục</th>
              <th className="px-6 py-4">Mô tả</th>
              <th className="px-6 py-4 text-right">Số tiền</th>
              <th className="px-6 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredExpenses.map((expense) => (
              <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-gray-900">{new Date(expense.date).toLocaleDateString('vi-VN')}</td>
                <td className="px-6 py-4">{expense.facilityName}</td>
                <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 font-medium">
                        {expense.category}
                    </span>
                </td>
                <td className="px-6 py-4 text-gray-600">{expense.description}</td>
                <td className="px-6 py-4 text-right font-medium text-red-600">
                    -{new Intl.NumberFormat('vi-VN').format(expense.amount)} đ
                </td>
                <td className="px-6 py-4 text-right">
                    <button onClick={() => handleOpenEdit(expense)} className="text-blue-600 hover:text-blue-800 text-sm font-medium p-1 hover:bg-blue-50 rounded">
                        <Edit size={16} />
                    </button>
                </td>
              </tr>
            ))}
            {filteredExpenses.length === 0 && (
                <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        Chưa có dữ liệu chi phí nào.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

       {/* Add/Edit Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">
                  {editingId ? 'Sửa khoản chi' : 'Thêm khoản chi mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày chi</label>
                  <input 
                    required
                    type="date" 
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                  />
               </div>
               
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cơ sở</label>
                  <select 
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.facilityName}
                    onChange={e => setFormData({...formData, facilityName: e.target.value})}
                  >
                      <option value="">-- Chọn cơ sở --</option>
                      {facilities.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
               </div>

               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hạng mục</label>
                  <input 
                    type="text" 
                    list="category-options"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    placeholder="VD: Điện, Nước, Lương..."
                  />
                  <datalist id="category-options">
                      <option value="Điện nước" />
                      <option value="Vật tư" />
                      <option value="Lương nhân viên" />
                      <option value="Sửa chữa" />
                      <option value="Marketing" />
                  </datalist>
               </div>

               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số tiền (VNĐ)</label>
                  <input 
                    required
                    type="number" 
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
                  />
               </div>

               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
                  <textarea 
                    rows={3}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
               </div>

               <div className="pt-4 flex items-center justify-between">
                 <div>
                    {editingId && (
                        <button 
                            type="button"
                            onClick={handleDelete}
                            className="px-4 py-2 text-red-600 bg-red-50 font-medium hover:bg-red-100 rounded-lg transition-colors flex items-center gap-2"
                        >
                            <Trash2 size={16} /> Xóa
                        </button>
                    )}
                 </div>
                 <div className="flex gap-3">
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
                        Lưu chi phí
                    </button>
                 </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;