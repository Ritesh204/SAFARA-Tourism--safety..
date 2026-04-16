import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  ArrowLeft,
  Shield, 
  MapPin, 
  Map, 
  AlertTriangle,
  Users, 
  Phone, 
  Bell, 
  MessageCircle,
  Mic,
  PhoneCall,
  VolumeX,
  Wifi,
  Download,
  Search,
  CheckCircle2,
  Share2,
  Clock,
  UserPlus,
  Bot,
  Send,
  Plus
} from 'lucide-react';
import { useLocation } from 'wouter';
import VoiceSOS from '@/components/VoiceSOS';
import MapComponent from '@/components/MapComponent';
import RiskZoneMap from '@/components/RiskZoneMap';
import ReportIncidentForm from '@/components/ReportIncidentForm';
import FamilyCirclePanel from '@/components/FamilyCirclePanel';

interface PersonalSafetyProps {
  isGuest?: boolean;
  userPhone?: string;
  onBack: () => void;
}

export default function PersonalSafety({ isGuest = false, userPhone, onBack }: PersonalSafetyProps) {
  const [, navigate] = useLocation();

  const [activeTab, setActiveTab] = useState<string>('Emergency SOS');
  const [voiceActive, setVoiceActive] = useState<boolean>(true);
  const [trackingActive, setTrackingActive] = useState<boolean>(true);
  const [selectedState, setSelectedState] = useState<string>('');
  const [downloadedMaps, setDownloadedMaps] = useState<Record<string, boolean>>({'South Goa, Goa': true});
  const [riskFilter, setRiskFilter] = useState<'all' | 'safe' | 'caution' | 'unsafe'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const speechRecognition = useRef<any>(null);
  
  const tabs = [
    { id: 'Emergency SOS', icon: <Shield className="w-4 h-4" /> },
    { id: 'Live Tracking', icon: <MapPin className="w-4 h-4" /> },
    { id: 'Offline Maps', icon: <Map className="w-4 h-4" /> },
    { id: 'Report Incident', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'Risk Zones', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'Family Circle', icon: <Users className="w-4 h-4" /> },
    { id: 'Contacts', icon: <Phone className="w-4 h-4" /> }
  ];

  const regionsData = {
    "Goa": [
      { name: "North Goa", size: "32 MB" },
      { name: "South Goa", size: "25 MB" }
    ],
    "Rajasthan": [
      { name: "Jaipur", size: "45 MB" },
      { name: "Udaipur", size: "38 MB" },
      { name: "Jodhpur", size: "41 MB" }
    ],
    "Maharashtra": [
      { name: "Mumbai", size: "120 MB" },
      { name: "Pune", size: "85 MB" }
    ]
  };

  const handleSosPress = () => {
    alert("Emergency SOS Activated! Broadcasting 10-second audio and live location...");
    navigate('/sos-emergency');
  };

  return (
    <div className="min-h-screen bg-[#fafafc] text-slate-800 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 pt-8 pb-4">
        <div className="max-w-5xl mx-auto px-4 flex flex-col items-center">
          <div className="absolute top-4 left-4">
            <Button size="icon" variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </div>
          <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-200 mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Safety Center</h1>
          <p className="text-sm text-slate-500">Your comprehensive safety and emergency management hub</p>
        </div>
      </header>

      {/* Scrollable Tabs */}
      <div className="bg-white border-b overflow-x-auto whitespace-nowrap flex no-scrollbar shadow-sm rounded-lg mx-4 lg:mx-auto max-w-5xl mt-6">
        {tabs.map((tab) => {
          let tabColorCls = '';
          if (activeTab === tab.id) {
            if (tab.id === 'Emergency SOS') tabColorCls = 'text-red-500 border-red-500 bg-red-50';
            else if (tab.id === 'Live Tracking') tabColorCls = 'text-blue-500 border-blue-500 bg-blue-50';
            else if (tab.id === 'Offline Maps') tabColorCls = 'text-red-500 border-red-500 bg-red-50';
            else if (tab.id === 'Report Incident') tabColorCls = 'text-white border-red-600 bg-red-600';
            else if (tab.id === 'Risk Zones') tabColorCls = 'text-white border-red-600 bg-red-600';
            else if (tab.id === 'Family Circle') tabColorCls = 'text-white border-red-600 bg-red-600';
            else if (tab.id === 'Contacts') tabColorCls = 'text-white border-red-600 bg-red-600';
            else tabColorCls = 'text-blue-500 border-blue-500 bg-blue-50';
          }

          let inactiveCol = '';
          if (tab.id === 'Emergency SOS') inactiveCol = 'text-red-500';
          else if (tab.id === 'Live Tracking') inactiveCol = 'text-blue-500';
          else if (tab.id === 'Offline Maps') inactiveCol = 'text-indigo-600';
          else if (tab.id === 'Report Incident') inactiveCol = 'text-orange-600';
          else if (tab.id === 'Risk Zones') inactiveCol = 'text-amber-500';
          else if (tab.id === 'Family Circle') inactiveCol = 'text-purple-500';
          else if (tab.id === 'Contacts') inactiveCol = 'text-green-600';
          else if (tab.id === 'Monitoring') inactiveCol = 'text-blue-500';
          else if (tab.id === 'AI Assistant') inactiveCol = 'text-fuchsia-500';

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold transition-colors cursor-pointer border-b-2 ${
                activeTab === tab.id
                  ? tabColorCls
                  : `border-transparent ${inactiveCol} hover:bg-slate-50`
              }`}
            >
              {tab.icon}
              {tab.id.replace(' Incident', ' In...').replace(' Circle', ' Cir...')}
            </button>
          )
        })}
      </div>

      <main className="flex-1 p-4 lg:p-8 max-w-5xl mx-auto w-full">
        
        {/* 1. EMERGENCY SOS */}
        {activeTab === 'Emergency SOS' && (
           <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
             <div className="text-center py-8">
               <button 
                 onContextMenu={(e) => e.preventDefault()}
                 onClick={handleSosPress}
                 className="relative w-52 h-52 mx-auto rounded-full bg-red-600 text-white flex flex-col items-center justify-center shadow-2xl shadow-red-500/50 hover:bg-red-700 active:scale-95 transition-transform border-8 border-red-200"
               >
                 <Shield className="w-16 h-16 mb-2" />
                 <span className="text-2xl font-black tracking-widest uppercase">SOS</span>
                 <p className="text-xs mt-2 text-red-100 font-semibold uppercase tracking-wider">Press for Emergency</p>
               </button>
               <p className="text-slate-500 text-sm mt-6">Press and hold for 3 seconds to activate silent alarm</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-5 flex items-start gap-4 border-l-4 border-l-blue-500 shadow-sm flex-col md:flex-row">
                  <div className="w-full">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-slate-700 flex items-center gap-2"><Mic className="w-5 h-5"/> Voice Activation Module</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">{voiceActive ? 'Active' : 'Offline'}</span>
                        <Switch checked={voiceActive} onCheckedChange={setVoiceActive} />
                      </div>
                    </div>
                    <VoiceSOS isActive={voiceActive} userId={userPhone} userPhone={userPhone} />
                  </div>
                </Card>

                <Card className="p-5 shadow-sm">
                  <h3 className="font-bold text-slate-700 mb-4">Emergency Options</h3>
                  <div className="space-y-3">
                    <button className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-left" onClick={handleSosPress}>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 text-red-600 rounded-lg"><Bell className="w-5 h-5"/></div>
                        <div>
                          <p className="font-bold text-slate-700 text-sm">Immediate SOS Alert</p>
                          <p className="text-xs text-slate-500">Broadcasts location immediately</p>
                        </div>
                      </div>
                    </button>
                    <button className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-left">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-200 text-slate-700 rounded-lg"><PhoneCall className="w-5 h-5"/></div>
                        <div>
                          <p className="font-bold text-slate-700 text-sm">Call Emergency Services</p>
                          <p className="text-xs text-slate-500">Dials 112 directly</p>
                        </div>
                      </div>
                    </button>
                    <button className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-left">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><VolumeX className="w-5 h-5"/></div>
                        <div>
                          <p className="font-bold text-slate-700 text-sm">Silent Alert Mode</p>
                          <p className="text-xs text-slate-500">No screen activity or sounds</p>
                        </div>
                      </div>
                    </button>
                  </div>
                </Card>
             </div>

             <Card className="p-5 mt-6 shadow-sm">
               <h3 className="font-bold text-slate-700 mb-3">Recent SOS Events</h3>
               <div className="text-center py-6 text-sm text-slate-500 bg-slate-50 border border-dashed rounded-lg">
                 No recent emergency events
               </div>
             </Card>
           </div>
        )}

         {/* 1.5. LIVE TRACKING */}
         {activeTab === 'Live Tracking' && (
           <div className="space-y-6 animate-in fade-in duration-200">
             <Card className="p-6 border-slate-200 shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white shadow-md">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold flex items-center gap-2">Real-time Tracking</h2>
                      <p className="text-sm text-slate-500">Live location monitoring {trackingActive ? 'active' : 'paused'}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setTrackingActive(!trackingActive)}
                    variant={trackingActive ? "destructive" : "default"} 
                    className="font-bold shadow-sm"
                  >
                    {trackingActive ? 'Stop Tracking' : 'Start Tracking'}
                  </Button>
                </div>

                <div className="p-5 bg-[#f5f8ff] border border-blue-100 rounded-xl mb-6">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-blue-100">
                    <h3 className="font-bold text-blue-800 flex items-center gap-2">
                       <MapPin className="w-4 h-4"/> Current Location
                    </h3>
                    <Badge variant="secondary" className="bg-blue-600 text-white font-bold hover:bg-blue-700">±95m</Badge>
                  </div>
                  <div className="flex items-center gap-8 mb-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">Latitude</p>
                      <p className="text-sm font-medium text-slate-800">18.932487</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">Longitude</p>
                      <p className="text-sm font-medium text-slate-800">73.161967</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full bg-blue-50/50 border-blue-200 text-blue-700 hover:bg-blue-100 font-bold">
                    Share Location with Emergency Contacts
                  </Button>
                </div>

                <div className="relative w-full h-[400px] mb-6 rounded-xl overflow-hidden border border-slate-200 shadow-sm z-10">
                  <MapComponent />
                </div>

                <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                   <AlertTriangle className="w-4 h-4 text-amber-500"/> Nearby Risk Zones (14)
                </h3>

                <div className="space-y-3 mb-6 h-64 overflow-y-auto pr-2 no-scrollbar">
                  {[
                    { name: "Marine Drive Flooding Zone", cat: "Natural_disaster", level: "unsafe", color: "red" },
                    { name: "Old Goa Heritage Area Evening", cat: "Crime", level: "caution", color: "yellow" },
                    { name: "Paharganj Night Market", cat: "Crime", level: "caution", color: "yellow" },
                  ].map((zone, i) => (
                    <div key={i} className={`p-4 border rounded-xl flex items-center justify-between ${zone.color === 'red' ? 'bg-red-50 border-red-200' : 'bg-yellow-50/50 border-yellow-200'}`}>
                      <div>
                        <h4 className="font-bold text-slate-800">{zone.name}</h4>
                        <p className="text-xs font-medium text-slate-500">{zone.cat}</p>
                      </div>
                      <Badge variant="outline" className={`font-bold border-transparent ${zone.color === 'red' ? 'bg-red-200 text-red-700' : 'bg-yellow-200 text-yellow-800'}`}>
                        {zone.level}
                      </Badge>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-4 border-t pt-4">
                  <div className="text-center">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-green-600">
                       <MapPin className="w-4 h-4"/>
                    </div>
                    <p className="text-xs font-semibold text-slate-500">Updates</p>
                    <p className="font-bold text-slate-800">Live</p>
                  </div>
                  <div className="text-center">
                     <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-blue-600">
                       <MapPin className="w-4 h-4"/>
                     </div>
                     <p className="text-xs font-semibold text-slate-500">Accuracy</p>
                     <p className="font-bold text-slate-800">95m</p>
                  </div>
                  <div className="text-center">
                     <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-purple-600">
                       <Users className="w-4 h-4"/>
                     </div>
                     <p className="text-xs font-semibold text-slate-500">Contacts</p>
                     <p className="font-bold text-slate-800">0</p>
                  </div>
                </div>
             </Card>
           </div>
         )}

        {/* 2. OFFLINE MAPS */}
        {activeTab === 'Offline Maps' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Card className="p-6 border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md">
                    <Map className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">Offline Maps</h2>
                    <p className="text-sm text-slate-500">Download regions for offline access</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-green-500 hover:bg-green-600 px-3 py-1 text-sm font-bold"><Wifi className="w-4 h-4 mr-1.5"/> Online</Badge>
                  <Button variant="outline" size="sm" className="font-bold bg-white"><Download className="w-4 h-4 mr-1.5"/> 1 Downloaded</Button>
                </div>
              </div>

              <div className="p-5 bg-[#f5f8ff] border border-blue-100 rounded-xl mb-6">
                <div className="flex justify-between text-sm font-semibold text-slate-700 mb-3">
                  <span>Storage Used</span>
                  <span className="text-blue-600">25 MB</span>
                </div>
                <div className="h-2.5 bg-slate-200/60 rounded-full w-full mb-3 overflow-hidden">
                  <div className="h-full bg-slate-400 w-[12%]"></div>
                </div>
                <p className="text-xs text-slate-500 font-medium">1 of 8 regions downloaded</p>
              </div>

              <div className="relative w-full h-[300px] mb-6 rounded-xl overflow-hidden border border-slate-200 shadow-sm z-10">
                 <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 font-bold px-3 py-1 text-xs rounded shadow-md z-[1000] flex items-center gap-1">
                   <Wifi className="w-4 h-4" /> OFFLINE MODE
                 </div>
                 <MapComponent />
              </div>

              <h3 className="font-bold text-green-700 mb-3 flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4"/> Downloaded Maps ({Object.keys(downloadedMaps).length})</h3>
              <div className="space-y-3 mb-6">
                {Object.keys(downloadedMaps).map((mapKey, index) => {
                  const [dist, st] = mapKey.split(", ");
                  return (
                    <div key={index} className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center justify-between shadow-sm">
                       <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white">
                            <MapPin className="w-5 h-5"/>
                         </div>
                         <div>
                           <h4 className="font-bold text-slate-800 text-base">{dist}</h4>
                           <p className="text-xs font-medium text-slate-500">Downloaded from {st}</p>
                         </div>
                       </div>
                       <div className="flex gap-2">
                         <Button variant="outline" size="sm" className="bg-white border-slate-200 font-bold text-slate-700">
                           <Map className="w-4 h-4 mr-2"/> View
                         </Button>
                         <Button variant="outline" size="sm" 
                           onClick={() => {
                             const ndm = { ...downloadedMaps };
                             delete ndm[mapKey];
                             setDownloadedMaps(ndm);
                           }} 
                           className="bg-white border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                           <VolumeX className="w-4 h-4"/>
                         </Button>
                       </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
                <h3 className="font-bold text-blue-700 flex items-center gap-2 text-sm"><Download className="w-4 h-4"/> Available Regions</h3>
                <select 
                  value={selectedState} 
                  onChange={(e) => setSelectedState(e.target.value)} 
                  className="h-10 px-3 w-full sm:w-64 text-sm bg-white border border-slate-200 rounded-md font-medium text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="">Select a State to download</option>
                  {Object.keys(regionsData).map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 h-64 overflow-y-auto pr-2 no-scrollbar">
                {!selectedState && (
                  <div className="text-center p-8 text-slate-500 font-medium">Please select a state above to view available districts.</div>
                )}
                {selectedState && (regionsData as any)[selectedState].map((r: any, i: number) => {
                  const mapKey = `${r.name}, ${selectedState}`;
                  const isDownloaded = downloadedMaps[mapKey];
                  return (
                    <div key={i} className="flex items-center justify-between p-4 shadow-sm border border-slate-200 rounded-xl hover:border-blue-300 transition-colors bg-white">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                           <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-base">{r.name}</h4>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">{selectedState} • {r.size}</p>
                        </div>
                      </div>
                      {isDownloaded ? (
                        <Badge className="bg-green-500 text-white font-bold hover:bg-green-600 gap-1 px-3 py-1.5"><CheckCircle2 className="w-3.5 h-3.5"/> Locally Saved</Badge>
                      ) : (
                        <Button 
                          size="sm" 
                          onClick={() => setDownloadedMaps(prev => ({ ...prev, [mapKey]: true }))}
                          className="bg-blue-500 hover:bg-blue-600 text-white gap-2 h-9 px-4 shadow-sm font-bold"
                        >
                          <Download className="w-4 h-4" /> Download Locally
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}

        {/* 3. REPORT INCIDENT */}
        {activeTab === 'Report Incident' && (
          <ReportIncidentForm />
        )}

        {/* 4. RISK ZONES */}
        {activeTab === 'Risk Zones' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Card className="p-6 border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 text-lg">
                  <MapPin className="w-5 h-5 text-amber-500"/> Risk Zone Intelligence Map
                </h3>
                <div className="flex gap-3">
                  <select
                    value={riskFilter}
                    onChange={(e) => setRiskFilter(e.target.value as any)}
                    className="h-10 border border-slate-200 rounded-lg px-4 text-sm font-medium text-slate-700 bg-white outline-none focus:border-amber-500 min-w-[130px]"
                  >
                    <option value="all">All Levels</option>
                    <option value="safe">Safe</option>
                    <option value="caution">Caution</option>
                    <option value="unsafe">Unsafe</option>
                  </select>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="h-10 border border-slate-200 rounded-lg px-4 text-sm font-medium text-slate-700 bg-white outline-none focus:border-amber-500 min-w-[150px]"
                  >
                    <option value="all">All Categories</option>
                    <option value="Crime">Crime</option>
                    <option value="Natural Disaster">Natural Disaster</option>
                    <option value="Wildlife">Wildlife</option>
                    <option value="Crowd/Traffic">Crowd / Traffic</option>
                    <option value="Natural Hazard">Natural Hazard</option>
                    <option value="Tourism">Tourism (Safe)</option>
                  </select>
                </div>
              </div>

              <div className="relative w-full h-[440px] rounded-xl overflow-hidden border border-slate-200 shadow-sm z-10">
                <RiskZoneMap filterRisk={riskFilter} filterCategory={categoryFilter} />
              </div>

              <p className="text-xs text-slate-400 mt-3 font-medium text-center">
                🗂️ Data sourced from: Police records, IMD flood maps, NDMA data, Tourist reviews, Social reports & Authority alerts
              </p>
            </Card>

            {/* Legend */}
            <Card className="p-5 border-slate-200 shadow-sm">
              <h4 className="font-bold text-slate-800 mb-4 text-sm">Zone Severity Legend</h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                  <div className="w-6 h-6 bg-green-500 rounded-full mx-auto mb-2 shadow-sm" />
                  <h4 className="font-bold text-green-700 text-sm">Safe</h4>
                  <p className="text-xs font-medium text-slate-500 mt-1">Severity 1–3</p>
                  <p className="text-xs text-slate-400 mt-1">Low risk, tourist-friendly areas</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="w-6 h-6 bg-amber-500 rounded-full mx-auto mb-2 shadow-sm" />
                  <h4 className="font-bold text-amber-700 text-sm">Caution</h4>
                  <p className="text-xs font-medium text-slate-500 mt-1">Severity 4–6</p>
                  <p className="text-xs text-slate-400 mt-1">Exercise vigilance, avoid night visits</p>
                </div>
                <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                  <div className="w-6 h-6 bg-red-500 rounded-full mx-auto mb-2 shadow-sm" />
                  <h4 className="font-bold text-red-700 text-sm">Unsafe</h4>
                  <p className="text-xs font-medium text-slate-500 mt-1">Severity 7–10</p>
                  <p className="text-xs text-slate-400 mt-1">High risk — avoid or take precautions</p>
                </div>
              </div>
            </Card>

            {/* Precaution cards by category */}
            <Card className="p-5 border-slate-200 shadow-sm">
              <h4 className="font-bold text-slate-800 mb-4 text-sm">Precautions by Risk Category</h4>
              <div className="space-y-3">
                {[
                  { cat: "Crime",            icon: "🔒", color: "red",    tips: "Avoid isolated areas at night. Keep valuables concealed. Stay near populated zones." },
                  { cat: "Natural Disaster", icon: "🌊", color: "red",    tips: "Monitor IMD alerts. Avoid flood-prone zones during monsoons. Follow evacuation routes." },
                  { cat: "Wildlife",         icon: "🐾", color: "amber",  tips: "Stay on marked trails only. Do not feed animals. Keep windows closed in forest routes." },
                  { cat: "Crowd/Traffic",   icon: "👥", color: "amber",  tips: "Keep emergency contacts ready. Watch belongings in crowds. Plan routes in advance." },
                  { cat: "Natural Hazard",   icon: "⛰️", color: "amber",  tips: "Check weather before trekking. Carry first-aid kit. Check road conditions via BRO." },
                ].map((item, i) => (
                  <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border ${
                    item.color === "red" ? "bg-red-50/60 border-red-200" : "bg-amber-50/60 border-amber-200"
                  }`}>
                    <span className="text-xl">{item.icon}</span>
                    <div>
                      <p className={`font-bold text-sm ${ item.color === "red" ? "text-red-700" : "text-amber-700" }`}>{item.cat}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.tips}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* 5. FAMILY CIRCLE */}
        {activeTab === 'Family Circle' && (
          <FamilyCirclePanel />
        )}

        {/* 6. CONTACTS */}
        {activeTab === 'Contacts' && (
          <div className="animate-in fade-in duration-200">
            <Card className="p-6 min-h-[500px] flex flex-col border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 text-base">
                  <Phone className="w-5 h-5 text-green-600"/> Emergency Contacts
                </h3>
                <Button className="bg-[#16a34a] hover:bg-green-700 text-white gap-2 h-9 px-4 font-bold shadow-sm shadow-green-200/50 rounded-lg">
                  <Plus className="w-4 h-4 -mr-0.5"/> Add Contact
                </Button>
              </div>

              <div className="flex-1 flex flex-col items-center justify-center pb-12">
                <div className="mb-4">
                  <UserPlus className="w-16 h-16 text-slate-300 stroke-[1.5]" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">No Emergency Contacts</h3>
                <p className="text-sm font-medium text-slate-500 mb-8 max-w-[280px] text-center leading-relaxed">
                  Add trusted contacts for emergency situations
                </p>
                <Button className="bg-[#16a34a] hover:bg-green-700 text-white shadow-md shadow-green-200/50 px-8 h-11 font-bold rounded-xl active:scale-95 transition-all">
                  Add Your First Contact
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* 7. AI ASSISTANT */}
        {activeTab === 'AI Assistant' && (
          <div className="animate-in fade-in duration-200">
            <Card className="flex flex-col border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
              <div className="bg-[#bc3eb0] p-5 text-white flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">AI Travel Assistant</h3>
                  <p className="text-xs text-white/90">Ask me anything about your trip</p>
                </div>
              </div>

              <div className="flex-1 flex flex-col items-center justify-center bg-white min-h-[300px]">
                <div className="mb-4">
                  <Bot className="w-16 h-16 text-[#e8cbe1] stroke-[1.5]" />
                </div>
                <p className="text-sm font-medium text-slate-500 mb-8">Start chatting to get travel assistance</p>
              </div>

              <div className="p-4 border-t border-slate-100 bg-white flex gap-3">
                <Input placeholder="Ask me anything..." className="flex-1" />
                <Button className="bg-[#dda7d0] hover:bg-[#c980b7] text-white px-4 shrink-0 transition-colors">
                  <Send className="w-4 h-4 ml-0.5" />
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Temporary placeholders for other tabs just so it looks functional */}
        {activeTab !== 'Emergency SOS' && activeTab !== 'Report Incident' && activeTab !== 'Risk Zones' && activeTab !== 'Contacts' && activeTab !== 'Family Circle' && activeTab !== 'Offline Maps' && activeTab !== 'AI Assistant' && (
           <div className="flex flex-col items-center justify-center py-20 text-slate-500">
             <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
               {tabs.find(t => t.id === activeTab)?.icon}
             </div>
             <p className="font-medium text-lg">{activeTab}</p>
             <p className="text-sm mt-1">This module is currently being optimized.</p>
           </div>
        )}
      </main>
    </div>
  );
}