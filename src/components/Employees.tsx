import React, { useState, useRef, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, CheckCircle, XCircle, X, Upload, Camera } from 'lucide-react';

const defaultEmployees = [
  { id: 'EMP-001', name: 'Nguyễn Văn A', department: 'CNTT', role: 'Lập trình viên', faceData: true, faceImage: 'https://i.pravatar.cc/150?u=EMP-001' },
  { id: 'EMP-002', name: 'Trần Thị B', department: 'Nhân sự', role: 'Quản lý', faceData: true, faceImage: 'https://i.pravatar.cc/150?u=EMP-002' },
  { id: 'EMP-003', name: 'Lê Văn C', department: 'Kinh doanh', role: 'Nhân viên', faceData: false, faceImage: '' },
  { id: 'EMP-004', name: 'Phạm Thị D', department: 'Marketing', role: 'Thiết kế', faceData: true, faceImage: 'https://i.pravatar.cc/150?u=EMP-004' },
  { id: 'EMP-005', name: 'Hoàng Văn E', department: 'CNTT', role: 'DevOps', faceData: true, faceImage: 'https://i.pravatar.cc/150?u=EMP-005' },
  { id: 'EMP-006', name: 'Ngô Thị F', department: 'Tài chính', role: 'Kế toán', faceData: false, faceImage: '' },
];

export default function Employees() {
  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem('vision_ai_employees');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse employees from local storage', e);
      }
    }
    return defaultEmployees;
  });

  useEffect(() => {
    localStorage.setItem('vision_ai_employees', JSON.stringify(employees));
  }, [employees]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    id: '', name: '', department: 'CNTT', role: '', faceImage: ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenModal = (emp?: any) => {
    if (emp) {
      setEditingId(emp.id);
      setFormData(emp);
    } else {
      setEditingId(null);
      // Auto-generate next ID
      const nextNum = employees.length > 0 
        ? Math.max(...employees.map(e => parseInt(e.id.split('-')[1]))) + 1 
        : 1;
      setFormData({
        id: `EMP-${nextNum.toString().padStart(3, '0')}`,
        name: '', department: 'CNTT', role: '', faceImage: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!formData.name || !formData.role) {
      alert('Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    if (editingId) {
      setEmployees(employees.map(e => e.id === editingId ? { ...formData, faceData: !!formData.faceImage } : e));
    } else {
      setEmployees([{ ...formData, faceData: !!formData.faceImage }, ...employees]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    // Note: In a real app, we'd use a custom modal instead of window.confirm
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      setEmployees(employees.filter(e => e.id !== id));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, faceImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 h-full flex flex-col relative">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-slate-200">Quản lý nhân viên</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus size={18} />
          <span>Thêm nhân viên</span>
        </button>
      </div>

      <div className="glass-panel flex-1 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="relative w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Tìm kiếm nhân viên..." 
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="flex space-x-2">
            <select className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
              <option>Tất cả phòng ban</option>
              <option>CNTT</option>
              <option>Nhân sự</option>
              <option>Kinh doanh</option>
              <option>Marketing</option>
              <option>Tài chính</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-800/50 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Mã NV</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Nhân viên</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Phòng ban</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Vai trò</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Dữ liệu khuôn mặt</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="p-4 text-sm text-slate-300 font-mono">{emp.id}</td>
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 overflow-hidden border border-slate-700 flex-shrink-0">
                        {emp.faceImage ? (
                          <img src={emp.faceImage} alt={emp.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs font-medium">
                            {emp.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <span className="text-sm text-slate-200 font-medium">{emp.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-slate-300">{emp.department}</td>
                  <td className="p-4 text-sm text-slate-300">{emp.role}</td>
                  <td className="p-4 text-sm">
                    {emp.faceData ? (
                      <span className="inline-flex items-center space-x-1 text-green-400 bg-green-400/10 px-2 py-1 rounded-full text-xs border border-green-500/20">
                        <CheckCircle size={12} />
                        <span>Đã đăng ký</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-red-400 bg-red-400/10 px-2 py-1 rounded-full text-xs border border-red-500/20">
                        <XCircle size={12} />
                        <span>Chưa có</span>
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-right space-x-2">
                    <button 
                      onClick={() => handleOpenModal(emp)}
                      className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"
                      title="Chỉnh sửa"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(emp.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                      title="Xóa"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Thêm/Sửa Nhân viên */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#14171c] border border-slate-800 rounded-xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-lg font-semibold text-slate-200">
                {editingId ? 'Cập nhật nhân viên' : 'Thêm nhân viên mới'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-200 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              {/* Image Upload Area */}
              <div className="flex flex-col items-center justify-center">
                <div className="relative w-28 h-28 rounded-full border-2 border-dashed border-slate-600 bg-slate-800/50 flex items-center justify-center overflow-hidden group">
                  {formData.faceImage ? (
                    <>
                      <img src={formData.faceImage} alt="Face" className="w-full h-full object-cover" />
                      <div 
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Camera className="text-white" size={24} />
                      </div>
                    </>
                  ) : (
                    <div 
                      className="text-center cursor-pointer w-full h-full flex flex-col items-center justify-center hover:bg-slate-700/50 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="text-slate-400 mb-2" size={24} />
                      <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">Tải ảnh lên</span>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                  />
                </div>
                <p className="text-xs text-slate-500 mt-3 text-center">
                  Ảnh khuôn mặt dùng cho AI nhận diện<br/>(Hỗ trợ JPG, PNG)
                </p>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Mã nhân viên</label>
                  <input 
                    type="text" 
                    value={formData.id} 
                    onChange={e => setFormData({...formData, id: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" 
                    disabled={!!editingId} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Họ và tên <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                    placeholder="Nhập họ và tên..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Phòng ban</label>
                    <select 
                      value={formData.department} 
                      onChange={e => setFormData({...formData, department: e.target.value})} 
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                    >
                      <option>CNTT</option>
                      <option>Nhân sự</option>
                      <option>Kinh doanh</option>
                      <option>Marketing</option>
                      <option>Tài chính</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Vai trò <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={formData.role} 
                      onChange={e => setFormData({...formData, role: e.target.value})} 
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                      placeholder="VD: Quản lý..."
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-end space-x-3">
              <button 
                onClick={handleCloseModal} 
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Hủy
              </button>
              <button 
                onClick={handleSave} 
                className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
              >
                {editingId ? 'Lưu thay đổi' : 'Thêm nhân viên'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
