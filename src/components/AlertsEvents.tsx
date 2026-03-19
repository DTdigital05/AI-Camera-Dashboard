import React from 'react';
import { ShieldAlert, UserX, Activity, Filter } from 'lucide-react';

export default function AlertsEvents() {
  const alerts = [
    { id: 1, type: 'intrusion', title: 'Phát hiện xâm nhập', time: '10:23 AM', location: 'Cửa sau', severity: 'cao', image: 'https://picsum.photos/seed/intrude/400/225?grayscale' },
    { id: 2, type: 'unknown_face', title: 'Người lạ', time: '09:45 AM', location: 'Sảnh chính', severity: 'trung bình', image: 'https://picsum.photos/seed/face1/400/225?grayscale' },
    { id: 3, type: 'behavior', title: 'Lảng vảng', time: '08:30 AM', location: 'Bãi xe', severity: 'thấp', image: 'https://picsum.photos/seed/loiter/400/225?grayscale' },
    { id: 4, type: 'unknown_face', title: 'Người lạ', time: '08:15 AM', location: 'Cổng chính', severity: 'trung bình', image: 'https://picsum.photos/seed/face2/400/225?grayscale' },
    { id: 5, type: 'intrusion', title: 'Vượt vạch kẻ', time: '07:10 AM', location: 'Bãi xe', severity: 'cao', image: 'https://picsum.photos/seed/line/400/225?grayscale' },
  ];

  const getIcon = (type: string) => {
    switch(type) {
      case 'intrusion': return <ShieldAlert className="text-red-500" size={20} />;
      case 'unknown_face': return <UserX className="text-orange-500" size={20} />;
      case 'behavior': return <Activity className="text-blue-500" size={20} />;
      default: return <Activity className="text-slate-500" size={20} />;
    }
  };

  const getSeverityClass = (sev: string) => {
    switch(sev) {
      case 'cao': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'trung bình': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'thấp': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6 max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-slate-200">Cảnh báo & Sự kiện</h2>
        <button className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors border border-slate-700">
          <Filter size={18} />
          <span>Lọc</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 overflow-y-auto pb-4">
        {alerts.map(alert => (
          <div key={alert.id} className="glass-panel p-4 flex space-x-4 hover:bg-slate-800/50 transition-colors cursor-pointer group">
            <div className="w-40 h-24 bg-black rounded-lg overflow-hidden flex-shrink-0 border border-slate-800 relative">
              <img src={alert.image} alt="Snapshot" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
              {/* Simulated Bounding Box */}
              <div className="absolute border border-red-500 w-12 h-16 top-1/4 left-1/3 rounded-sm"></div>
            </div>
            <div className="flex-1 flex flex-col justify-between py-1">
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2">
                    {getIcon(alert.type)}
                    <h3 className="font-semibold text-slate-200">{alert.title}</h3>
                  </div>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getSeverityClass(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-1">{alert.location}</p>
              </div>
              <div className="text-xs text-slate-500 font-mono flex justify-between items-center mt-2">
                <span>{alert.time} • Hôm nay</span>
                <button className="text-blue-400 hover:text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity">Xem chi tiết</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
