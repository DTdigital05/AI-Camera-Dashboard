import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Video, Activity, ShieldAlert, CheckCircle2, XCircle, Link, Cloud, Server, X, Save } from 'lucide-react';

const defaultCameras = [
  { 
    id: 'CAM-01', 
    name: 'Cổng chính', 
    connectionType: 'rtsp',
    details: { url: 'rtsp://admin:pass@192.168.1.101:554/stream1', uid: '', user: '', password: '', ip: '', port: '', channel: '' }, 
    status: 'online', 
    features: ['face', 'attendance'] 
  },
  { 
    id: 'CAM-02', 
    name: 'Sảnh chính', 
    connectionType: 'p2p',
    details: { uid: 'TUTK-987654-ABCDE', user: 'admin', password: 'password123', url: '', ip: '', port: '', channel: '' }, 
    status: 'online', 
    features: ['face', 'behavior'] 
  },
  { 
    id: 'CAM-03', 
    name: 'Cửa sau', 
    connectionType: 'nvr',
    details: { ip: '192.168.1.200', port: '8000', channel: '1, 2, 3', user: 'admin', password: 'password123', url: '', uid: '' }, 
    status: 'offline', 
    features: ['intrusion'] 
  },
  { 
    id: 'CAM-04', 
    name: 'Bãi xe', 
    connectionType: 'rtsp',
    details: { url: 'rtsp://admin:pass@192.168.1.104:554/stream1', uid: '', user: '', password: '', ip: '', port: '', channel: '' }, 
    status: 'online', 
    features: ['lpr', 'intrusion'] 
  },
];

export default function CameraConfig() {
  const [cameras, setCameras] = useState(() => {
    const saved = localStorage.getItem('vision_ai_cameras');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cameras from local storage', e);
      }
    }
    return defaultCameras;
  });

  useEffect(() => {
    localStorage.setItem('vision_ai_cameras', JSON.stringify(cameras));
  }, [cameras]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const defaultDetails = { url: '', uid: '', user: 'admin', password: '', ip: '', port: '8000', channel: '1' };
  
  const [formData, setFormData] = useState({
    id: '', 
    name: '', 
    connectionType: 'rtsp',
    details: { ...defaultDetails }, 
    status: 'online', 
    features: [] as string[]
  });

  const handleOpenModal = (cam?: any) => {
    if (cam) {
      setEditingId(cam.id);
      setFormData({
        ...cam,
        details: { ...defaultDetails, ...cam.details }
      });
    } else {
      setEditingId(null);
      const nextNum = cameras.length > 0 
        ? Math.max(...cameras.map(c => parseInt(c.id.split('-')[1]))) + 1 
        : 1;
      setFormData({
        id: `CAM-${nextNum.toString().padStart(2, '0')}`,
        name: '', 
        connectionType: 'rtsp',
        details: { ...defaultDetails }, 
        status: 'online', 
        features: []
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!formData.name) {
      alert('Vui lòng nhập tên camera!');
      return;
    }

    if (editingId) {
      setCameras(cameras.map(c => c.id === editingId ? formData : c));
    } else {
      setCameras([formData, ...cameras]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa camera này?')) {
      setCameras(cameras.filter(c => c.id !== id));
    }
  };

  const toggleFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const getConnectionBadge = (type: string) => {
    switch(type) {
      case 'rtsp': return <span className="inline-flex items-center space-x-1 bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded text-[10px] font-medium border border-blue-500/20"><Link size={10} /><span>RTSP</span></span>;
      case 'p2p': return <span className="inline-flex items-center space-x-1 bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded text-[10px] font-medium border border-sky-500/20"><Cloud size={10} /><span>P2P Cloud</span></span>;
      case 'nvr': return <span className="inline-flex items-center space-x-1 bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded text-[10px] font-medium border border-purple-500/20"><Server size={10} /><span>NVR/DVR</span></span>;
      default: return null;
    }
  };

  const availableFeatures = [
    { id: 'face', label: 'Nhận diện khuôn mặt', icon: Activity, color: 'indigo' },
    { id: 'attendance', label: 'Chấm công', icon: CheckCircle2, color: 'green' },
    { id: 'behavior', label: 'Hành vi', icon: Activity, color: 'orange' },
    { id: 'intrusion', label: 'Xâm nhập', icon: ShieldAlert, color: 'red' },
    { id: 'lpr', label: 'Biển số xe', icon: Video, color: 'blue' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 h-full flex flex-col relative">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-slate-200">Cấu hình Camera</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus size={18} />
          <span>Thêm Camera</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-6">
        {cameras.map(cam => (
          <div key={cam.id} className="glass-panel p-5 flex flex-col relative group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${cam.status === 'online' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-500'}`}>
                  <Video size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-200 flex items-center space-x-2">
                    <span>{cam.name}</span>
                  </h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <p className="text-xs text-slate-500 font-mono">{cam.id}</p>
                    {getConnectionBadge(cam.connectionType)}
                  </div>
                </div>
              </div>
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleOpenModal(cam)}
                  className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"
                  title="Chỉnh sửa"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(cam.id)}
                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                  title="Xóa"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="space-y-4 flex-1">
              <div>
                <p className="text-xs text-slate-500 mb-1">Chi tiết kết nối</p>
                <div className="bg-slate-900 rounded p-2.5 text-xs font-mono text-slate-400 border border-slate-800">
                  {cam.connectionType === 'rtsp' && (
                    <div className="truncate" title={cam.details.url}>
                      <span className="text-slate-500">URL: </span>
                      <span className="text-slate-300">{cam.details.url}</span>
                    </div>
                  )}
                  {cam.connectionType === 'p2p' && (
                    <div className="space-y-1">
                      <div><span className="text-slate-500">UID: </span><span className="text-slate-300">{cam.details.uid}</span></div>
                      <div className="flex space-x-4">
                        <div><span className="text-slate-500">User: </span><span className="text-slate-300">{cam.details.user}</span></div>
                        <div><span className="text-slate-500">Pass: </span><span className="text-slate-300">***</span></div>
                      </div>
                    </div>
                  )}
                  {cam.connectionType === 'nvr' && (
                    <div className="space-y-1">
                      <div><span className="text-slate-500">Host: </span><span className="text-slate-300">{cam.details.ip}:{cam.details.port}</span></div>
                      <div className="flex space-x-4">
                        <div><span className="text-slate-500">CH: </span><span className="text-slate-300">{cam.details.channel}</span></div>
                        <div><span className="text-slate-500">User: </span><span className="text-slate-300">{cam.details.user}</span></div>
                        <div><span className="text-slate-500">Pass: </span><span className="text-slate-300">***</span></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-2">Tính năng AI đang chạy</p>
                <div className="flex flex-wrap gap-2">
                  {cam.features.includes('face') && (
                    <span className="inline-flex items-center space-x-1 bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded text-[10px] font-medium border border-indigo-500/20">
                      <Activity size={10} /> <span>Nhận diện khuôn mặt</span>
                    </span>
                  )}
                  {cam.features.includes('attendance') && (
                    <span className="inline-flex items-center space-x-1 bg-green-500/10 text-green-400 px-2 py-1 rounded text-[10px] font-medium border border-green-500/20">
                      <CheckCircle2 size={10} /> <span>Chấm công</span>
                    </span>
                  )}
                  {cam.features.includes('behavior') && (
                    <span className="inline-flex items-center space-x-1 bg-orange-500/10 text-orange-400 px-2 py-1 rounded text-[10px] font-medium border border-orange-500/20">
                      <Activity size={10} /> <span>Hành vi</span>
                    </span>
                  )}
                  {cam.features.includes('intrusion') && (
                    <span className="inline-flex items-center space-x-1 bg-red-500/10 text-red-400 px-2 py-1 rounded text-[10px] font-medium border border-red-500/20">
                      <ShieldAlert size={10} /> <span>Xâm nhập</span>
                    </span>
                  )}
                  {cam.features.includes('lpr') && (
                    <span className="inline-flex items-center space-x-1 bg-blue-500/10 text-blue-400 px-2 py-1 rounded text-[10px] font-medium border border-blue-500/20">
                      <Video size={10} /> <span>Biển số xe</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-500">Trạng thái</span>
              {cam.status === 'online' ? (
                <span className="inline-flex items-center space-x-1 text-green-400 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  <span>Trực tuyến</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 text-slate-500 text-xs font-medium">
                  <XCircle size={12} />
                  <span>Ngoại tuyến</span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal Thêm/Sửa Camera */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#14171c] border border-slate-800 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-lg font-semibold text-slate-200">
                {editingId ? 'Cập nhật Camera' : 'Thêm Camera mới'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-200 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Mã Camera</label>
                  <input 
                    type="text" 
                    value={formData.id} 
                    onChange={e => setFormData({...formData, id: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" 
                    disabled={!!editingId} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Tên Camera <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                    placeholder="VD: Cổng chính..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Trạng thái</label>
                  <select 
                    value={formData.status} 
                    onChange={e => setFormData({...formData, status: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="online">Trực tuyến</option>
                    <option value="offline">Ngoại tuyến</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Loại kết nối</label>
                  <select 
                    value={formData.connectionType} 
                    onChange={e => setFormData({...formData, connectionType: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="rtsp">RTSP Stream</option>
                    <option value="p2p">P2P Cloud</option>
                    <option value="nvr">NVR / DVR</option>
                  </select>
                </div>
              </div>

              {/* Connection Details based on Type */}
              <div className="p-4 bg-slate-800/30 border border-slate-700/50 rounded-lg space-y-4">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Thông số kết nối</h4>
                
                {formData.connectionType === 'rtsp' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">RTSP URL</label>
                    <input 
                      type="text" 
                      value={formData.details.url} 
                      onChange={e => setFormData({...formData, details: {...formData.details, url: e.target.value}})} 
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono" 
                      placeholder="rtsp://user:pass@ip:port/stream"
                    />
                  </div>
                )}

                {formData.connectionType === 'p2p' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">Cloud UID</label>
                      <input 
                        type="text" 
                        value={formData.details.uid} 
                        onChange={e => setFormData({...formData, details: {...formData.details, uid: e.target.value}})} 
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono" 
                        placeholder="VD: TUTK-123456-ABCDE"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Username</label>
                        <input 
                          type="text" 
                          value={formData.details.user} 
                          onChange={e => setFormData({...formData, details: {...formData.details, user: e.target.value}})} 
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                        <input 
                          type="password" 
                          value={formData.details.password} 
                          onChange={e => setFormData({...formData, details: {...formData.details, password: e.target.value}})} 
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                        />
                      </div>
                    </div>
                  </div>
                )}

                {formData.connectionType === 'nvr' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Địa chỉ IP / Tên miền</label>
                        <input 
                          type="text" 
                          value={formData.details.ip} 
                          onChange={e => setFormData({...formData, details: {...formData.details, ip: e.target.value}})} 
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono" 
                          placeholder="192.168.1.100"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-slate-400 mb-1.5">Port</label>
                          <input 
                            type="text" 
                            value={formData.details.port} 
                            onChange={e => setFormData({...formData, details: {...formData.details, port: e.target.value}})} 
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono" 
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-400 mb-1.5">Kênh (VD: 1,2,3 hoặc 1-4)</label>
                          <input 
                            type="text" 
                            value={formData.details.channel} 
                            onChange={e => setFormData({...formData, details: {...formData.details, channel: e.target.value}})} 
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono" 
                            placeholder="1, 2, 3"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Username</label>
                        <input 
                          type="text" 
                          value={formData.details.user} 
                          onChange={e => setFormData({...formData, details: {...formData.details, user: e.target.value}})} 
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                        <input 
                          type="password" 
                          value={formData.details.password} 
                          onChange={e => setFormData({...formData, details: {...formData.details, password: e.target.value}})} 
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* AI Features */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-3">Tính năng AI kích hoạt</label>
                <div className="grid grid-cols-2 gap-3">
                  {availableFeatures.map(feat => {
                    const isSelected = formData.features.includes(feat.id);
                    const Icon = feat.icon;
                    return (
                      <div 
                        key={feat.id}
                        onClick={() => toggleFeature(feat.id)}
                        className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          isSelected 
                            ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' 
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-600'}`}>
                          {isSelected && <CheckCircle2 size={12} />}
                        </div>
                        <Icon size={16} />
                        <span className="text-sm font-medium">{feat.label}</span>
                      </div>
                    );
                  })}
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
                className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 flex items-center space-x-2"
              >
                <Save size={16} />
                <span>{editingId ? 'Lưu thay đổi' : 'Thêm Camera'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
