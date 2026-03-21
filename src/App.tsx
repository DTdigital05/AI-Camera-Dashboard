import React, { useState, useEffect, useRef } from 'react';
// @ts-ignore
import * as faceapi from 'face-api.js';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { 
  LayoutDashboard, Video, Users, TriangleAlert, Settings, Bell, Search, Activity, Camera, Clock, UserCheck, UserCog, Cctv
} from 'lucide-react';
import { format } from 'date-fns';
import Employees from './components/Employees';
import CameraConfig from './components/CameraConfig';
import LiveCameras from './components/LiveCameras';
import Attendance from './components/Attendance';
import AlertsEvents from './components/AlertsEvents';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      active 
        ? 'bg-blue-600/10 text-blue-500 border border-blue-500/20' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ title, value, subtitle, icon: Icon, colorClass }: any) => (
  <div className="glass-panel p-5 flex items-start justify-between">
    <div>
      <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-100">{value}</h3>
      <p className="text-slate-500 text-xs mt-1">{subtitle}</p>
    </div>
    <div className={`p-3 rounded-lg ${colorClass}`}>
      <Icon size={24} />
    </div>
  </div>
);

const CameraFeed = ({ name, status, id, streamUrl }: { name: string, status: 'active' | 'offline', id: string, streamUrl?: string }) => {
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceBox, setFaceBox] = useState<{ x: number, y: number, width: number, height: number } | null>(null);
  const [objectBoxes, setObjectBoxes] = useState<any[]>([]);
  const cocoModelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const translateClass = (cls: string) => {
    const dict: Record<string, string> = {
      person: 'NGƯỜI',
      backpack: 'BALO',
      handbag: 'TÚI XÁCH',
      umbrella: 'Ô/DÙ',
      'cell phone': 'ĐIỆN THOẠI',
      laptop: 'LAPTOP',
      bottle: 'CHAI NƯỚC',
      cup: 'CỐC',
      chair: 'GHẾ',
      book: 'SÁCH',
      clock: 'ĐỒNG HỒ',
      tie: 'CÀ VẠT',
      glasses: 'KÍNH',
      car: 'Ô TÔ',
      motorcycle: 'XE MÁY',
      bicycle: 'XE ĐẠP',
      tv: 'MÀN HÌNH',
      mouse: 'CHUỘT',
      keyboard: 'BÀN PHÍM'
    };
    return dict[cls] || cls.toUpperCase();
  };

  // Load face-api & coco-ssd models
  useEffect(() => {
    const loadModels = async () => {
      try {
        // We use a public CDN for the models to avoid needing to host them
        const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          tf.ready().then(() => cocoSsd.load()).then(model => {
            cocoModelRef.current = model;
          })
        ]);
        setModelsLoaded(true);
      } catch (e) {
        console.error("Failed to load AI models", e);
      }
    };
    loadModels();
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let detectionInterval: any;

    if (isWebcamActive && status === 'active') {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch(err => {
          console.error("Error accessing webcam:", err);
          setIsWebcamActive(false);
          alert("Không thể truy cập Webcam. Vui lòng kiểm tra quyền truy cập.");
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (detectionInterval) {
        clearInterval(detectionInterval);
      }
      setFaceBox(null);
      setObjectBoxes([]);
    };
  }, [isWebcamActive, status]);

  const handleVideoPlay = () => {
    if (!modelsLoaded || !videoRef.current || !containerRef.current) return;

    const video = videoRef.current;
    
    const detectFrames = async () => {
      if (!video || video.paused || video.ended) return;
      
      try {
        const [faceDetection, objectDetections] = await Promise.all([
          faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.3 })),
          cocoModelRef.current ? cocoModelRef.current.detect(video) : Promise.resolve([])
        ]);

        // Get the video element's actual rendered dimensions
        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;
        const containerWidth = video.clientWidth;
        const containerHeight = video.clientHeight;

        // Calculate scale to map from video resolution to container size
        const scaleX = containerWidth / videoWidth;
        const scaleY = containerHeight / videoHeight;

        // The video has object-fit: cover, which means it might be cropped.
        // We need to adjust the coordinates based on how it's cropped.
        const videoRatio = videoWidth / videoHeight;
        const containerRatio = containerWidth / containerHeight;

        let offsetX = 0;
        let offsetY = 0;
        let effectiveScale = 1;

        if (containerRatio > videoRatio) {
          // Container is wider than video (video is cropped top/bottom)
          effectiveScale = containerWidth / videoWidth;
          offsetY = (containerHeight - (videoHeight * effectiveScale)) / 2;
        } else {
          // Container is taller than video (video is cropped left/right)
          effectiveScale = containerHeight / videoHeight;
          offsetX = (containerWidth - (videoWidth * effectiveScale)) / 2;
        }

        if (faceDetection) {
          // Apply scale and offset
          let x = (faceDetection.box.x * effectiveScale) + offsetX;
          let y = (faceDetection.box.y * effectiveScale) + offsetY;
          let width = faceDetection.box.width * effectiveScale;
          let height = faceDetection.box.height * effectiveScale;

          // Since the video is mirrored (scale-x-[-1]), we need to flip the X coordinate
          x = containerWidth - x - width;

          setFaceBox({ x, y, width, height });
        } else {
          setFaceBox(null);
        }

        if (objectDetections) {
          const scaledObjects = objectDetections
            .filter(obj => obj.score > 0.45) // Filter low confidence
            .map(obj => {
              let x = (obj.bbox[0] * effectiveScale) + offsetX;
              let y = (obj.bbox[1] * effectiveScale) + offsetY;
              let width = obj.bbox[2] * effectiveScale;
              let height = obj.bbox[3] * effectiveScale;
              x = containerWidth - x - width;
              return { ...obj, box: { x, y, width, height } };
            });
          setObjectBoxes(scaledObjects);
        }

      } catch (e) {
        // Ignore detection errors
      }

      if (isWebcamActive) {
        requestAnimationFrame(detectFrames);
      }
    };

    detectFrames();
  };

  return (
    <div className="glass-panel overflow-hidden flex flex-col relative group">
      <div className="absolute top-3 left-3 z-10 flex items-center space-x-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs font-mono">
        <div className={`w-2 h-2 rounded-full ${status === 'active' ? 'bg-red-500 live-indicator' : 'bg-slate-500'}`} />
        <span>{name}</span>
      </div>
      <div className="absolute top-3 right-3 z-10 flex items-center space-x-2">
        <span className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs font-mono text-blue-400">
          AI: ĐANG THEO DÕI
        </span>
        {status === 'active' && (
          <button
            onClick={() => setIsWebcamActive(!isWebcamActive)}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${isWebcamActive ? 'bg-red-500/80 text-white hover:bg-red-600' : 'bg-blue-500/80 text-white hover:bg-blue-600'}`}
            title="Dùng Webcam máy tính để test"
          >
            {isWebcamActive ? 'Tắt Webcam' : 'Test Webcam'}
          </button>
        )}
      </div>
      
      {/* Simulated Camera Feed Background */}
      <div ref={containerRef} className="relative w-full aspect-video bg-slate-900 flex items-center justify-center overflow-hidden">
        {status === 'active' ? (
          isWebcamActive ? (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                onPlay={handleVideoPlay}
                className="w-full h-full object-cover transform scale-x-[-1]" 
              />
              {/* Dynamic Bounding Box for Webcam (Face) */}
              {faceBox && (
                <div 
                  className="absolute border-2 border-green-500 rounded-sm transition-all duration-75 ease-linear z-20"
                  style={{
                    left: `${faceBox.x}px`,
                    top: `${faceBox.y}px`,
                    width: `${faceBox.width}px`,
                    height: `${faceBox.height}px`,
                  }}
                >
                  <div className="absolute -top-5 left-0 bg-green-500 text-black text-[10px] px-1 font-bold whitespace-nowrap">
                    KHUÔN MẶT (99%)
                  </div>
                </div>
              )}
              {/* Dynamic Bounding Box for Objects */}
              {objectBoxes.map((obj, idx) => (
                <div 
                  key={idx}
                  className={`absolute border-2 rounded-sm transition-all duration-75 ease-linear z-10 ${obj.class === 'person' ? 'border-purple-500' : 'border-blue-500'}`}
                  style={{
                    left: `${obj.box.x}px`,
                    top: `${obj.box.y}px`,
                    width: `${obj.box.width}px`,
                    height: `${obj.box.height}px`,
                  }}
                >
                  <div className={`absolute -top-5 left-0 text-white text-[10px] px-1 font-bold whitespace-nowrap ${obj.class === 'person' ? 'bg-purple-500' : 'bg-blue-500'}`}>
                    {translateClass(obj.class)} ({Math.round(obj.score * 100)}%)
                  </div>
                </div>
              ))}
              {!modelsLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="text-white text-sm">Đang tải mô hình AI...</span>
                </div>
              )}
            </>
          ) : streamUrl ? (
            <img 
              src={streamUrl} 
              alt={`Camera ${id}`} 
              className="w-full h-full object-cover" 
              onError={(e) => {
                // Hide broken image if python server is not running
                e.currentTarget.style.display = 'none';
              }} 
            />
          ) : (
            <>
              <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center mix-blend-luminosity"></div>
              {/* Simulated Bounding Boxes */}
              <div className="absolute border-2 border-green-500 w-24 h-24 top-1/4 left-1/3 rounded-sm">
                <div className="absolute -top-5 left-0 bg-green-500 text-black text-[10px] px-1 font-bold">ID: 1042 (98%)</div>
              </div>
              <div className="absolute border-2 border-blue-500 w-32 h-40 top-1/3 right-1/4 rounded-sm">
                <div className="absolute -top-5 left-0 bg-blue-500 text-black text-[10px] px-1 font-bold">KHÁCH</div>
              </div>
              {/* Scanning line effect */}
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-[scan_3s_ease-in-out_infinite]"></div>
            </>
          )
        ) : (
          <div className="text-slate-600 flex flex-col items-center">
            <Video size={32} className="mb-2 opacity-50" />
            <span className="text-sm font-mono">MẤT TÍN HIỆU</span>
          </div>
        )}
      </div>
      
      <div className="p-3 border-t border-slate-800 bg-slate-900/50 flex justify-between items-center text-xs">
        <span className="text-slate-400 font-mono">{id}</span>
        <span className="text-slate-500">{format(new Date(), 'HH:mm:ss')}</span>
      </div>
    </div>
  );
};

const EventFeed = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('/api/events');
        if (response.ok) {
          const data = await response.json();
          setEvents(data);
        }
      } catch (error) {
        console.error("Lỗi khi tải sự kiện:", error);
      }
    };

    // Tải lần đầu
    fetchEvents();

    // Polling mỗi 2 giây để lấy sự kiện mới từ Python AI Core
    const interval = setInterval(fetchEvents, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-panel flex flex-col h-full">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <h3 className="font-semibold text-slate-200 flex items-center">
          <Activity size={18} className="mr-2 text-blue-500" />
          Luồng sự kiện trực tiếp
        </h3>
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {events.map((event) => (
          <div key={event.id} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-start space-x-3 animate-in fade-in slide-in-from-top-2">
            <div className={`mt-0.5 p-1.5 rounded-full ${
              event.type === 'alert' ? 'bg-red-500/20 text-red-400' :
              event.type === 'behavior' ? 'bg-orange-500/20 text-orange-400' :
              'bg-green-500/20 text-green-400'
            }`}>
              {event.type === 'alert' ? <TriangleAlert size={14} /> :
               event.type === 'behavior' ? <Activity size={14} /> :
               <UserCheck size={14} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-200 truncate">{event.message}</p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-slate-500 font-mono">{event.camera}</span>
                <span className="text-[10px] text-slate-500">{format(new Date(event.time), 'HH:mm:ss')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabTitles: Record<string, string> = {
    'dashboard': 'Bảng điều khiển',
    'cameras': 'Camera trực tiếp',
    'attendance': 'Chấm công',
    'alerts': 'Cảnh báo & Sự kiện',
    'employees': 'Nhân viên',
    'camera-config': 'Cấu hình Camera'
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0f1115]">
      {/* Top Banner */}
      <div className="bg-blue-900/30 border-b border-blue-500/20 py-1.5 px-4 text-center z-50 flex-shrink-0">
        <p className="text-xs font-medium text-blue-400 uppercase tracking-wider">
          Phần mềm được phát triển bởi Phòng CNTT Bệnh viện đa khoa 153
        </p>
      </div>
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <aside className="w-64 border-r border-[#2a2e37] bg-[#14171c] flex flex-col">
        <div className="p-6 flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Camera size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Vision<span className="text-blue-500">AI</span></span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <SidebarItem icon={LayoutDashboard} label="Bảng điều khiển" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={Video} label="Camera trực tiếp" active={activeTab === 'cameras'} onClick={() => setActiveTab('cameras')} />
          <SidebarItem icon={Users} label="Chấm công" active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} />
          <SidebarItem icon={TriangleAlert} label="Cảnh báo & Sự kiện" active={activeTab === 'alerts'} onClick={() => setActiveTab('alerts')} />
          <SidebarItem icon={UserCog} label="Nhân viên" active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} />
          <SidebarItem icon={Cctv} label="Cấu hình Camera" active={activeTab === 'camera-config'} onClick={() => setActiveTab('camera-config')} />
        </nav>

        <div className="p-4 border-t border-[#2a2e37]">
          <SidebarItem icon={Settings} label="Cài đặt" onClick={() => {}} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 border-b border-[#2a2e37] bg-[#14171c]/80 backdrop-blur-md flex items-center justify-between px-8 z-20">
          <h1 className="text-lg font-semibold text-slate-200">
            {tabTitles[activeTab] || activeTab}
          </h1>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Tìm kiếm sự kiện, người..." 
                className="bg-[#0f1115] border border-[#2a2e37] rounded-full pl-10 pr-4 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors w-64"
              />
            </div>
            <button className="relative p-2 text-slate-400 hover:text-slate-200 transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 border-2 border-[#2a2e37]"></div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'dashboard' && (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard 
                  title="Tổng số Camera" 
                  value="8 / 8" 
                  subtitle="Tất cả hệ thống trực tuyến" 
                  icon={Video} 
                  colorClass="bg-blue-500/10 text-blue-500" 
                />
                <StatCard 
                  title="Chấm công hôm nay" 
                  value="142" 
                  subtitle="Trên tổng số 150 nhân viên" 
                  icon={Users} 
                  colorClass="bg-green-500/10 text-green-500" 
                />
                <StatCard 
                  title="Cảnh báo đang hoạt động" 
                  value="3" 
                  subtitle="Cần chú ý" 
                  icon={TriangleAlert} 
                  colorClass="bg-red-500/10 text-red-500" 
                />
                <StatCard 
                  title="Tốc độ xử lý" 
                  value="124 fps" 
                  subtitle="Trên tất cả các node" 
                  icon={Activity} 
                  colorClass="bg-purple-500/10 text-purple-500" 
                />
              </div>

              {/* Main Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
                {/* Camera Grid (Takes up 2 columns) */}
                <div className="lg:col-span-2 flex flex-col space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-200">Luồng trực tiếp</h2>
                    <button className="text-sm text-blue-400 hover:text-blue-300">Xem tất cả</button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 flex-1">
                    <CameraFeed name="Cổng chính" status="active" id="CAM-01" streamUrl="http://localhost:5000/video_feed/CAM-01" />
                    <CameraFeed name="Sảnh chính" status="active" id="CAM-02" />
                    <CameraFeed name="Cửa sau" status="active" id="CAM-03" />
                    <CameraFeed name="Bãi xe" status="active" id="CAM-04" />
                  </div>
                </div>

                {/* Event Stream (Takes up 1 column) */}
                <div className="lg:col-span-1 h-full">
                  <EventFeed />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'employees' && <Employees />}
          {activeTab === 'camera-config' && <CameraConfig />}
          {activeTab === 'cameras' && <LiveCameras />}
          {activeTab === 'attendance' && <Attendance />}
          {activeTab === 'alerts' && <AlertsEvents />}

          {activeTab !== 'dashboard' && activeTab !== 'employees' && activeTab !== 'camera-config' && activeTab !== 'cameras' && activeTab !== 'attendance' && activeTab !== 'alerts' && (
            <div className="flex items-center justify-center h-full text-slate-500 flex-col">
              <Activity size={48} className="mb-4 opacity-20" />
              <p>Module "{tabTitles[activeTab] || activeTab}" hiện đang được phát triển.</p>
              <p className="text-sm mt-2">Kết nối Python AI Core của bạn để hiển thị dữ liệu.</p>
            </div>
          )}
        </div>
      </main>
      </div>

      {/* Global styles for animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}} />
    </div>
  );
}
