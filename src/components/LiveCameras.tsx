import React, { useState, useEffect, useRef } from 'react';
import { Maximize2, Settings, Video, Check, ChevronDown } from 'lucide-react';

const defaultCameras = [
  { 
    id: 'CAM-01', 
    name: 'Cổng chính', 
    connectionType: 'rtsp',
    status: 'online', 
    viewers: 12
  },
  { 
    id: 'CAM-02', 
    name: 'Sảnh chính', 
    connectionType: 'p2p',
    status: 'online', 
    viewers: 5
  },
  { 
    id: 'CAM-03', 
    name: 'Cửa sau', 
    connectionType: 'nvr',
    details: { channel: '1, 2, 3' }, 
    status: 'offline', 
    viewers: 0
  },
  { 
    id: 'CAM-04', 
    name: 'Bãi xe', 
    connectionType: 'rtsp',
    status: 'online', 
    viewers: 2
  },
];

const parseChannels = (channelStr: string) => {
  if (!channelStr) return ['1'];
  const channels = new Set<string>();
  const parts = channelStr.split(',');
  for (let part of parts) {
    part = part.trim();
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-');
      const start = parseInt(startStr);
      const end = parseInt(endStr);
      if (!isNaN(start) && !isNaN(end) && start <= end) {
        for (let i = start; i <= end; i++) {
          channels.add(i.toString());
        }
      } else if (part) {
        channels.add(part);
      }
    } else if (part) {
      channels.add(part);
    }
  }
  const result = Array.from(channels);
  return result.length > 0 ? result : ['1'];
};

const expandCameras = (cameras: any[]) => {
  const expanded: any[] = [];
  for (const cam of cameras) {
    if (cam.connectionType === 'nvr' && cam.details?.channel) {
      const channels = parseChannels(cam.details.channel);
      if (channels.length > 1) {
        for (const ch of channels) {
          expanded.push({
            ...cam,
            id: `${cam.id}-CH${ch}`,
            name: `${cam.name} (CH${ch})`,
          });
        }
      } else {
        expanded.push({
          ...cam,
          name: channels[0] !== '1' && channels[0] !== '' ? `${cam.name} (CH${channels[0]})` : cam.name
        });
      }
    } else {
      expanded.push(cam);
    }
  }
  return expanded;
};

export default function LiveCameras() {
  const [allCameras, setAllCameras] = useState<any[]>(() => {
    const saved = localStorage.getItem('vision_ai_cameras');
    let rawCameras = defaultCameras;
    if (saved) {
      try {
        rawCameras = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cameras from local storage', e);
      }
    }
    return expandCameras(rawCameras);
  });

  const [selectedCameraIds, setSelectedCameraIds] = useState<string[]>(() => {
    const savedSelection = localStorage.getItem('vision_ai_selected_cameras');
    let currentCameras = defaultCameras;
    
    const savedCameras = localStorage.getItem('vision_ai_cameras');
    if (savedCameras) {
      try {
        currentCameras = JSON.parse(savedCameras);
      } catch (e) {}
    }

    const expandedCameras = expandCameras(currentCameras);

    if (savedSelection) {
      try {
        const parsedSelection = JSON.parse(savedSelection);
        const validSelection = parsedSelection.filter((id: string) => 
          expandedCameras.some((c: any) => c.id === id)
        );
        if (validSelection.length > 0) {
          return validSelection;
        }
      } catch (e) {
        console.error('Failed to parse selected cameras from local storage', e);
      }
    }
    return expandedCameras.map((c: any) => c.id);
  });

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('vision_ai_selected_cameras', JSON.stringify(selectedCameraIds));
  }, [selectedCameraIds]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleCameraSelection = (id: string) => {
    setSelectedCameraIds(prev => 
      prev.includes(id) ? prev.filter(camId => camId !== id) : [...prev, id]
    );
  };

  const displayedCameras = allCameras.filter(cam => selectedCameraIds.includes(cam.id));

  return (
    <div className="h-full flex flex-col space-y-4 max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-slate-200">Camera trực tiếp</h2>
        <div className="flex items-center space-x-3">
          
          {/* Camera Selection Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center space-x-2 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <Video size={16} className="text-slate-400" />
              <span>Hiển thị ({selectedCameraIds.length}/{allCameras.length})</span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 overflow-hidden">
                <div className="p-2 border-b border-slate-700 bg-slate-900/50 flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Chọn Camera</span>
                  <button 
                    onClick={() => setSelectedCameraIds(allCameras.map(c => c.id))}
                    className="text-xs text-blue-400 hover:text-blue-300"
                  >
                    Chọn tất cả
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto p-2 space-y-1">
                  {allCameras.map(cam => {
                    const isSelected = selectedCameraIds.includes(cam.id);
                    return (
                      <div 
                        key={cam.id}
                        onClick={() => toggleCameraSelection(cam.id)}
                        className={`flex items-center space-x-3 p-2 rounded cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-500/10 text-blue-400' : 'text-slate-300 hover:bg-slate-700/50'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                          isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-500'
                        }`}>
                          {isSelected && <Check size={12} />}
                        </div>
                        <div className="flex-1 truncate">
                          <span className="text-sm font-medium">{cam.name}</span>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${cam.status === 'online' ? 'bg-green-500' : 'bg-slate-500'}`} title={cam.status === 'online' ? 'Trực tuyến' : 'Ngoại tuyến'}></div>
                      </div>
                    );
                  })}
                  {allCameras.length === 0 && (
                    <div className="p-4 text-center text-sm text-slate-500">
                      Chưa có camera nào được cấu hình.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <button className="bg-slate-800 p-2 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700" title="Toàn màn hình"><Maximize2 size={18} /></button>
          <button className="bg-slate-800 p-2 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700" title="Cài đặt hiển thị"><Settings size={18} /></button>
        </div>
      </div>

      <div className={`grid gap-4 flex-1 overflow-y-auto pb-4 ${
        displayedCameras.length === 1 ? 'grid-cols-1' : 
        displayedCameras.length <= 4 ? 'grid-cols-1 md:grid-cols-2' : 
        'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      }`}>
        {displayedCameras.map(cam => (
          <div key={cam.id} className="relative bg-black rounded-lg overflow-hidden border border-slate-800 aspect-video group">
            {cam.status === 'online' || cam.status === 'LIVE' ? (
              <img src={`https://picsum.photos/seed/cctv${cam.id}/800/450?grayscale`} alt={cam.name} className="w-full h-full object-cover opacity-80" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 bg-slate-900">
                <Video size={48} className="mb-2 opacity-20" />
                <span className="font-mono text-sm">MẤT TÍN HIỆU</span>
              </div>
            )}
            <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-start">
              <div className="flex items-center space-x-2">
                {(cam.status === 'online' || cam.status === 'LIVE') && <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>}
                <span className="text-white font-medium text-sm shadow-sm">{cam.name}</span>
              </div>
              {(cam.status === 'online' || cam.status === 'LIVE') && <span className="bg-black/50 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm">{cam.viewers || Math.floor(Math.random() * 20) + 1} người xem</span>}
            </div>
            
            {/* Simulated AI Overlays for LIVE cameras */}
            {(cam.status === 'online' || cam.status === 'LIVE') && (
              <>
                <div className="absolute border-2 border-green-500 w-24 h-24 top-1/4 left-1/3 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute -top-5 left-0 bg-green-500 text-black text-[10px] px-1 font-bold">NGƯỜI (98%)</div>
                </div>
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-[scan_3s_ease-in-out_infinite]"></div>
              </>
            )}
          </div>
        ))}
        {displayedCameras.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center text-slate-500 h-64 bg-slate-900/50 rounded-xl border border-slate-800 border-dashed">
            <Video size={48} className="mb-4 opacity-20" />
            <p>Vui lòng chọn camera để hiển thị</p>
          </div>
        )}
      </div>
    </div>
  );
}
