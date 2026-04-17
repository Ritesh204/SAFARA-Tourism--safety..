import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, MapPin, Target, Trophy, FileText, Phone, MessageSquare, 
  Map, User, Settings, CheckCircle, Copy, LogOut, Bell, AlertTriangle, Upload, Trash2, File, Download, Sun, Moon
} from 'lucide-react';
import { getSession, getUserItem } from '@/lib/session';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface HomeScreenProps {
  userPhone?: string;
  isGuest?: boolean;
  onNavigate: (section: string) => void;
  onLogout?: () => void;
}

export default function HomeScreen({ userPhone, isGuest = false, onNavigate, onLogout }: HomeScreenProps) {
  const [personalId, setPersonalId] = useState<string | null>(null);
  const [documents, setDocuments] = useState<Array<{ id: string; name: string; type: string; size: number; uploadedAt: Date; data?: string }>>([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [documentTitle, setDocumentTitle] = useState("");
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    setPersonalId(getUserItem('pid_personal_id', getSession()));
    // Load stored documents from localStorage
    const storedDocs = localStorage.getItem('safara_documents');
    if (storedDocs) {
      setDocuments(JSON.parse(storedDocs));
    }
    const root = document.querySelector('.lp-root');
    const isLight = root?.classList.contains('lp-light') || localStorage.getItem('safara_theme') === 'light';
    setIsLightMode(!!isLight);
    if (isLight) root?.classList.add('lp-light');
  }, []);

  const handleThemeToggle = () => {
    const root = document.querySelector('.lp-root');
    if (root) {
      root.classList.toggle('lp-light');
      const lightNow = root.classList.contains('lp-light');
      setIsLightMode(lightNow);
      localStorage.setItem('safara_theme', lightNow ? 'light' : 'dark');
    }
  };

  const handleDocumentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setPendingFiles(Array.from(files));
      setDocumentTitle(files[0].name.split('.')[0]); // default title
      setUploadModalOpen(true);
    }
  };

  const confirmUpload = () => {
    if (pendingFiles.length === 0) return;
    setUploadingDoc(true);
    setUploadModalOpen(false);
    
    pendingFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const finalName = pendingFiles.length > 1 ? `${documentTitle} (${index+1})` : documentTitle;
        const newDoc = {
          id: Date.now().toString() + index,
          name: finalName,
          type: file.type,
          size: file.size,
          uploadedAt: new Date(),
          data: e.target?.result as string,
        };
        setDocuments(prev => {
          const updated = [...prev, newDoc];
          localStorage.setItem('safara_documents', JSON.stringify(updated));
          return updated;
        });
        if (index === pendingFiles.length - 1) setUploadingDoc(false);
      };
      reader.readAsDataURL(file);
    });
    setPendingFiles([]);
    setDocumentTitle("");
  };

  const handleDeleteDocument = (id: string) => {
    const updatedDocs = documents.filter((doc) => doc.id !== id);
    setDocuments(updatedDocs);
    localStorage.setItem('safara_documents', JSON.stringify(updatedDocs));
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return '📄';
    if (type.includes('image')) return '🖼️';
    if (type.includes('video')) return '🎥';
    if (type.includes('audio')) return '🎵';
    return '📎';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--lp-text)] font-sans">
      
      {/* ── Header with Profile in Top Right ── */}
      <header className="border-b border-[var(--lp-border)] sticky top-0 z-50 bg-[var(--lp-surface)]/95 backdrop-blur-md">
        <div className="px-6 py-4 flex items-center justify-between">
          
          {/* Left: Welcome Section */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-[var(--lp-accent)]">Welcome to SaFara</h1>
            <p className="text-sm text-[var(--lp-muted)] mt-1">{isGuest ? 'Explore safely as a guest' : 'Your travel safety companion'}</p>
          </div>

          {/* Right: Quick Actions + Profile */}
          <div className="flex items-center gap-4">
            
            {/* Theme Toggle */}
            <Button variant="outline" size="icon" onClick={handleThemeToggle} className="rounded-full w-10 h-10 border-[var(--lp-border)] bg-transparent text-[var(--lp-text)] hover:bg-[var(--lp-card)] hidden md:flex items-center justify-center">
              {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>

            {/* Quick Access Buttons (visible on larger screens) */}
            <div className="hidden md:flex items-center gap-2">
              <Button variant="outline" className="gap-2 rounded-lg shadow-sm bg-transparent border-[var(--lp-border)] text-[var(--lp-text)] hover:bg-[var(--lp-card)] transition-colors" onClick={() => onNavigate('personal-safety')}>
                <Shield className="w-4 h-4" /> Safety Center
              </Button>
              <Button className="lp-btn lp-primary rounded-lg px-6 border-0 font-medium transition-all hover:shadow-lg" onClick={() => onNavigate('plan-journey')}>
                + Plan Trip
              </Button>
            </div>

            {/* Profile Dropdown - Right Corner */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="relative h-12 w-12 rounded-full border-2 border-[var(--lp-accent)]/30 hover:border-[var(--lp-accent)]/60 transition-all shadow-md hover:shadow-lg"
                >
                  <Avatar className="h-12 w-12">
                    <AvatarImage src="" alt="Profile" />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white font-bold text-lg">
                      {isGuest ? 'G' : 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="end" forceMount>
                <DropdownMenuLabel className="font-normal py-3 px-4">
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src="" alt="Profile" />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white font-bold">
                          {isGuest ? 'G' : 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-bold leading-tight text-[var(--lp-text)]">{isGuest ? 'Guest User' : (userPhone || 'Tourist Profile')}</p>
                        <p className="text-xs leading-tight text-[var(--lp-muted)]">
                          {isGuest ? 'Temporary Session' : 'Active Account'}
                        </p>
                      </div>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('personal-id')} className="cursor-pointer py-2">
                  <User className="mr-3 h-4 w-4 text-[var(--lp-accent)]" />
                  <span>My Profile & Tourist ID</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('plan-journey')} className="cursor-pointer py-2">
                  <Map className="mr-3 h-4 w-4 text-blue-400" />
                  <span>My Trips</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('personal-safety')} className="cursor-pointer py-2">
                  <Shield className="mr-3 h-4 w-4 text-green-400" />
                  <span>Safety Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer py-2">
                  <Settings className="mr-3 h-4 w-4 text-slate-400" />
                  <span>Preferences</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} className="text-red-600 focus:text-red-700 cursor-pointer py-2 font-medium">
                  <LogOut className="mr-3 h-4 w-4" />
                  <span>Log Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile: Quick Actions Below Header */}
        <div className="md:hidden border-t border-[var(--lp-border)] px-6 py-3 flex gap-2 overflow-x-auto items-center">
          <Button variant="outline" size="icon" onClick={handleThemeToggle} className="rounded-full w-10 h-10 border-[var(--lp-border)] bg-transparent text-[var(--lp-text)] hover:bg-[var(--lp-card)] flex-shrink-0 flex items-center justify-center">
            {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </Button>
          <Button variant="outline" className="gap-2 rounded-lg shadow-sm bg-transparent border-[var(--lp-border)] text-[var(--lp-text)] hover:bg-[var(--lp-card)] whitespace-nowrap flex-shrink-0" onClick={() => onNavigate('personal-safety')}>
            <Shield className="w-4 h-4" /> Safety
          </Button>
          <Button className="lp-btn lp-primary rounded-lg px-4 border-0 font-medium whitespace-nowrap flex-shrink-0" onClick={() => onNavigate('plan-journey')}>
            + Plan
          </Button>
        </div>
      </header>

      {/* ── Main Dashboard Content ── */}
      <main className="px-4 py-6 w-full space-y-4">
        
        {/* Top Split: Safety Status & Current Trip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Safety Status Card */}
          <Card className="lg:col-span-2 lp-card border-0">
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-[var(--lp-accent)]" />
              <h2 className="font-semibold text-[var(--lp-text)]">Safety Status</h2>
            </div>
            
            <div className="flex flex-col items-center mb-4">
              <div className="relative w-24 h-24 flex items-center justify-center bg-green-500 rounded-full shadow-lg border-4 border-green-100 text-white shadow-green-200">
                <span className="text-3xl font-bold">85</span>
              </div>
              <h3 className="mt-4 font-bold text-green-400">Excellent Safety</h3>
              <p className="text-xs text-[var(--lp-muted)]">Overall safety score</p>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center mb-4">
              <div className="bg-green-500/10 rounded-xl p-3 border border-green-500/20 flex flex-col items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mb-1" />
                <span className="font-bold text-green-300">0</span>
                <span className="text-[10px] text-green-400 uppercase font-semibold">Family Circle</span>
              </div>
              <div className="bg-blue-500/10 rounded-xl p-3 border border-blue-500/20 flex flex-col items-center">
                <MapPin className="w-5 h-5 text-blue-400 mb-1" />
                <span className="font-bold text-blue-300">0</span>
                <span className="text-[10px] text-blue-400 uppercase font-semibold">Safe Zones</span>
              </div>
              <div className="bg-yellow-500/10 rounded-xl p-3 border border-yellow-500/20 flex flex-col items-center">
                <Target className="w-5 h-5 text-yellow-400 mb-1" />
                <span className="font-bold text-yellow-300">0</span>
                <span className="text-[10px] text-yellow-400 uppercase font-semibold">Caution Zones</span>
              </div>
              <div className="bg-red-500/10 rounded-xl p-3 border border-red-500/20 flex flex-col items-center">
                <Shield className="w-5 h-5 text-red-400 mb-1" />
                <span className="font-bold text-red-300">0</span>
                <span className="text-[10px] text-red-400 uppercase font-semibold">Risk Zones</span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[var(--lp-text)] mb-2">Recent Safety Activity</h3>
              <div className="bg-green-500/10 text-green-400 p-3 rounded-lg flex items-center gap-2 text-sm border border-green-500/20">
                <CheckCircle className="w-4 h-4" /> No recent safety incidents
              </div>
            </div>
          </Card>

          {/* Current Trip Card */}
          <Card className="lp-card flex flex-col border-0">
            <div className="flex items-center gap-2 mb-auto">
              <MapPin className="w-5 h-5 text-[var(--lp-accent)]" />
              <h2 className="font-semibold text-[var(--lp-text)]">Current Trip</h2>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center py-8">
              <div className="w-16 h-16 bg-[var(--lp-bg-soft)] rounded-full flex items-center justify-center mb-3 text-[var(--lp-muted)] border border-[var(--lp-border)]">
                <Map className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-[var(--lp-text)]">No active trip</h3>
              <p className="text-sm text-[var(--lp-muted)] mt-1 mb-4">Start planning your next adventure</p>
              <Button className="lp-btn lp-primary rounded-md px-6 border-0" onClick={() => onNavigate('plan-journey')}>
                Plan New Trip
              </Button>
            </div>
          </Card>
        </div>

        {/* Quick Actions List (Grid) */}
        <div>
          <h2 className="font-semibold text-[var(--lp-text)] mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <button className="flex flex-col items-center justify-center p-6 lp-feature rounded-xl text-center border-0" onClick={() => onNavigate('personal-safety')}>
              <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                <Shield className="w-6 h-6 text-red-400" />
              </div>
              <span className="font-bold text-[var(--lp-text)] text-sm">Emergency SOS</span>
              <span className="text-xs text-[var(--lp-muted)] mt-1">Instant emergency alert</span>
            </button>

            <button className="flex flex-col items-center justify-center p-6 lp-feature rounded-xl text-center border-0" onClick={() => onNavigate('personal-safety')}>
              <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                <MapPin className="w-6 h-6 text-amber-400" />
              </div>
              <span className="font-bold text-[var(--lp-text)] text-sm">Risk Zones</span>
              <span className="text-xs text-[var(--lp-muted)] mt-1">View safety areas</span>
            </button>

            <button className="flex flex-col items-center justify-center p-6 lp-feature rounded-xl text-center border-0" onClick={() => onNavigate('plan-journey')}>
              <div className="w-12 h-12 bg-teal-500/20 rounded-xl flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(20,184,166,0.2)]">
                <Map className="w-6 h-6 text-teal-400" />
              </div>
              <span className="font-bold text-[var(--lp-text)] text-sm">Plan Trip</span>
              <span className="text-xs text-[var(--lp-muted)] mt-1">AI travel planning</span>
            </button>

            <button className="flex flex-col items-center justify-center p-6 lp-feature rounded-xl text-center border-0" onClick={() => onNavigate('personal-id')}>
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                <FileText className="w-6 h-6 text-blue-400" />
              </div>
              <span className="font-bold text-[var(--lp-text)] text-sm">Documents</span>
              <span className="text-xs text-[var(--lp-muted)] mt-1">Travel documents</span>
            </button>

            <button className="flex flex-col items-center justify-center p-6 lp-feature rounded-xl text-center border-0" onClick={() => onNavigate('community')}>
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                <User className="w-6 h-6 text-purple-400" />
              </div>
              <span className="font-bold text-[var(--lp-text)] text-sm">Community</span>
              <span className="text-xs text-[var(--lp-muted)] mt-1">Connect with travelers</span>
            </button>

            <button className="flex flex-col items-center justify-center p-6 lp-feature rounded-xl text-center border-0" onClick={() => onNavigate('personal-safety')}>
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
                <Phone className="w-6 h-6 text-green-400" />
              </div>
              <span className="font-bold text-[var(--lp-text)] text-sm">Family Circle</span>
              <span className="text-xs text-[var(--lp-muted)] mt-1">Manage family</span>
            </button>

          </div>
        </div>

        {/* Document Storage Section */}
        <Card className="lp-card border-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--lp-accent)]" />
              <h2 className="font-semibold text-[var(--lp-text)]">Document Storage</h2>
            </div>
            <label className="cursor-pointer">
              <input
                type="file"
                multiple
                onChange={handleDocumentUpload}
                disabled={uploadingDoc}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt,.mp4,.mov"
              />
              <Button
                variant="outline"
                size="sm"
                className="gap-2 rounded-lg bg-transparent border-[var(--lp-border)] text-[var(--lp-text)] hover:bg-[var(--lp-card)]"
                disabled={uploadingDoc}
                onClick={(e) => {
                  e.preventDefault();
                  const input = (e.target as HTMLButtonElement).parentElement?.querySelector('input[type="file"]') as HTMLInputElement;
                  input?.click();
                }}
              >
                <Upload className="w-4 h-4" />
                {uploadingDoc ? 'Uploading...' : 'Upload Documents'}
              </Button>
            </label>
          </div>

          {documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center border-2 border-dashed border-[var(--lp-border)] rounded-lg">
              <FileText className="w-10 h-10 text-[var(--lp-muted)] mb-3 opacity-50" />
              <p className="text-sm font-medium text-[var(--lp-text)]">No documents yet</p>
              <p className="text-xs text-[var(--lp-muted)] mt-1">Upload your travel documents, passport, visas, and insurance documents</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 bg-[var(--lp-bg-soft)] rounded-lg border border-[var(--lp-border)] hover:bg-[var(--lp-card)] transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-2xl flex-shrink-0">{getFileIcon(doc.type)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[var(--lp-text)] text-sm truncate">{doc.name}</p>
                      <p className="text-xs text-[var(--lp-muted)]">{formatFileSize(doc.size)} • {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1 h-auto hover:bg-blue-500/20 text-blue-400"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1 h-auto hover:bg-red-500/20 text-red-400"
                      onClick={() => handleDeleteDocument(doc.id)}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {documents.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[var(--lp-border)] flex items-center justify-between text-xs text-[var(--lp-muted)]">
              <span>{documents.length} document{documents.length !== 1 ? 's' : ''} stored</span>
              <span>Total size: {formatFileSize(documents.reduce((sum, doc) => sum + doc.size, 0))}</span>
            </div>
          )}
        </Card>

        {/* Bottom Split: Stats & Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          
          <Card className="lp-card border-0">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-[var(--lp-accent)]" />
              <h2 className="font-semibold text-[var(--lp-text)]">Your Travel Stats</h2>
            </div>
            
            <div className="grid grid-cols-4 gap-2 text-center mb-4">
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-2 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-lg font-bold text-[var(--lp-text)]">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-0.5\">Total Trips</span>
              </div>
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-2 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-lg font-bold text-blue-400\">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-0.5\">Days Traveled</span>
              </div>
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-2 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-lg font-bold text-purple-400\">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-0.5\">Regions Visited</span>
              </div>
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-2 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-lg font-bold text-yellow-400\">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-0.5\">Safety Points</span>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-[var(--lp-text)] mb-2\">Badges</h3>
              <p className="text-sm text-[var(--lp-muted)]\">No badges earned yet. Complete trips and report safety issues to earn them!</p>
            </div>
          </Card>

          <Card className="lp-card flex flex-col border-0">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
                <h2 className="font-semibold text-[var(--lp-text)]\">Recent Alerts</h2>
              </div>
              <Button variant="ghost" size="sm" className="text-[var(--lp-muted)] text-xs hover:text-[var(--lp-text)] hover:bg-[var(--lp-bg-soft)]\">View All</Button>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center py-4">
              <div className="w-14 h-14 bg-green-500/10 rounded-full flex items-center justify-center mb-3 text-green-400">
                <Shield className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-[var(--lp-text)]\">All Clear</h3>
              <p className="text-sm text-[var(--lp-muted)] mt-1\">No recent safety alerts</p>
            </div>
          </Card>

        </div>
      </main>

      {/* Document Upload Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[var(--lp-bg-soft)] border border-[var(--lp-border)] rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-500/20 p-2 rounded-xl text-blue-400">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[var(--lp-text)]">Name Your Document</h3>
            </div>
            <p className="text-sm text-[var(--lp-muted)] mb-5">
              Specify a title for this document so authorities or medics can easily recognize its purpose in an emergency.
            </p>
            <input
              autoFocus
              type="text"
              placeholder="e.g. Identity Card, Health Insurance..."
              className="w-full bg-transparent border border-[var(--lp-border)] rounded-xl px-4 py-3 text-[var(--lp-text)] mb-6 focus:ring-2 focus:ring-[var(--lp-accent)] outline-none transition-shadow"
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setUploadModalOpen(false)} className="text-[var(--lp-muted)] hover:text-[var(--lp-text)]">Cancel</Button>
              <Button className="lp-btn lp-primary px-6" onClick={confirmUpload}>Save Document</Button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button (Optional Chatbot bubble) */}
      <div className="fixed bottom-6 right-6">
        <button className="w-14 h-14 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-fuchsia-300 transition-transform hover:scale-105" onClick={() => onNavigate('guide-chatbot')}>
          <MessageSquare className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
