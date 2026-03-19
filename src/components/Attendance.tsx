import React from 'react';
import { Search, Download, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default function Attendance() {
  const records = [
    { id: 1, name: 'Nguyễn Văn A', empId: 'EMP-001', timeIn: '07:55 AM', timeOut: '--:--', status: 'On Time', camera: 'Cổng chính' },
    { id: 2, name: 'Trần Thị B', empId: 'EMP-002', timeIn: '08:15 AM', timeOut: '--:--', status: 'Late', camera: 'Cổng chính' },
    { id: 3, name: 'Lê Văn C', empId: 'EMP-003', timeIn: '07:45 AM', timeOut: '17:05 PM', status: 'Completed', camera: 'Sảnh chính' },
    { id: 4, name: 'Phạm Thị D', empId: 'EMP-004', timeIn: '--:--', timeOut: '--:--', status: 'Absent', camera: '-' },
    { id: 5, name: 'Hoàng Văn E', empId: 'EMP-005', timeIn: '08:00 AM', timeOut: '--:--', status: 'On Time', camera: 'Bãi xe' },
    { id: 6, name: 'Ngô Thị F', empId: 'EMP-006', timeIn: '08:30 AM', timeOut: '--:--', status: 'Late', camera: 'Cổng chính' },
  ];

  return (
    <div className="h-full flex flex-col space-y-6 max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-slate-200">Chấm công hàng ngày</h2>
        <button className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors border border-slate-700">
          <Download size={18} />
          <span>Xuất CSV</span>
        </button>
      </div>

      <div className="glass-panel flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="relative w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" placeholder="Tìm kiếm bản ghi..." className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors" />
          </div>
          <input type="date" className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" defaultValue={new Date().toISOString().split('T')[0]} />
        </div>
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-800/50 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Nhân viên</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Giờ vào</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Giờ ra</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Trạng thái</th>
                <th className="p-4 text-sm font-medium text-slate-400 border-b border-slate-700">Camera ghi nhận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {records.map(rec => (
                <tr key={rec.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="p-4">
                    <div className="font-medium text-slate-200">{rec.name}</div>
                    <div className="text-xs text-slate-500 font-mono">{rec.empId}</div>
                  </td>
                  <td className="p-4 text-sm text-slate-300 font-mono">{rec.timeIn}</td>
                  <td className="p-4 text-sm text-slate-300 font-mono">{rec.timeOut}</td>
                  <td className="p-4">
                    {rec.status === 'On Time' && <span className="inline-flex items-center space-x-1 text-green-400 bg-green-400/10 px-2 py-1 rounded-full text-xs border border-green-500/20"><CheckCircle2 size={12}/><span>Đúng giờ</span></span>}
                    {rec.status === 'Late' && <span className="inline-flex items-center space-x-1 text-orange-400 bg-orange-400/10 px-2 py-1 rounded-full text-xs border border-orange-500/20"><Clock size={12}/><span>Đi trễ</span></span>}
                    {rec.status === 'Completed' && <span className="inline-flex items-center space-x-1 text-blue-400 bg-blue-400/10 px-2 py-1 rounded-full text-xs border border-blue-500/20"><CheckCircle2 size={12}/><span>Hoàn thành</span></span>}
                    {rec.status === 'Absent' && <span className="inline-flex items-center space-x-1 text-red-400 bg-red-400/10 px-2 py-1 rounded-full text-xs border border-red-500/20"><AlertCircle size={12}/><span>Vắng mặt</span></span>}
                  </td>
                  <td className="p-4 text-sm text-slate-400">{rec.camera}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
