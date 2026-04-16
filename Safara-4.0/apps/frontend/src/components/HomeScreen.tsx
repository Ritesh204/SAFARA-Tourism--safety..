import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, MapPin, Target, Trophy, FileText, Phone, MessageSquare, 
  Map, User, Settings, CheckCircle, Copy, LogOut, Bell, AlertTriangle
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

  useEffect(() => {
    setPersonalId(getUserItem('pid_personal_id', getSession()));
  }, []);

  return (
    <div className="min-h-screen bg-transparent text-[var(--lp-text)] font-sans">
      
      {/* ── Header ── */}
      <header className="flex items-center justify-between px-6 py-4 lp-nav border-b border-[var(--lp-border)] sticky top-0 z-50">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[var(--lp-accent)]">Welcome to SaFara</h1>
          <p className="text-sm text-[var(--lp-muted)] mt-1">{isGuest ? 'Explore safely as a guest' : 'Your travel safety companion'}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2 rounded-full shadow-sm hidden sm:flex bg-transparent border-[var(--lp-border)] text-[var(--lp-text)] hover:bg-[var(--lp-card)]" onClick={() => onNavigate('personal-safety')}>
            <Shield className="w-4 h-4" /> Safety Center
          </Button>
          <Button className="lp-btn lp-primary rounded-full px-5 hidden sm:flex border-0" onClick={() => onNavigate('plan-journey')}>
            + Plan Trip
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full border border-slate-200 ml-2">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="" alt="Profile" />
                  <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">{isGuest ? 'G' : 'U'}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{isGuest ? 'Guest User' : (userPhone || 'Tourist Profile')}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {isGuest ? 'Temporary Session' : 'Account Details'}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('personal-id')} className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                <span>My Profile / Tourist ID</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('plan-journey')} className="cursor-pointer">
                <Map className="mr-2 h-4 w-4" />
                <span>My Trips</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogout} className="text-red-600 focus:text-red-700 cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* ── Main Dashboard Content ── */}
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        
        {/* Top Split: Safety Status & Current Trip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Safety Status Card */}
          <Card className="lg:col-span-2 lp-card border-0">
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-[var(--lp-accent)]" />
              <h2 className="font-semibold text-[var(--lp-text)]">Safety Status</h2>
            </div>
            
            <div className="flex flex-col items-center mb-6">
              <div className="relative w-24 h-24 flex items-center justify-center bg-green-500 rounded-full shadow-lg border-4 border-green-100 text-white shadow-green-200">
                <span className="text-3xl font-bold">85</span>
              </div>
              <h3 className="mt-4 font-bold text-green-400">Excellent Safety</h3>
              <p className="text-xs text-[var(--lp-muted)]">Overall safety score</p>
            </div>

            <div className="grid grid-cols-4 gap-3 text-center mb-6">
              <div className="bg-green-500/10 rounded-xl p-3 border border-green-500/20 flex flex-col items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mb-1" />
                <span className="font-bold text-green-300">0</span>
                <span className="text-[10px] text-green-400 uppercase font-semibold">Emergency Contacts</span>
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
              <h3 className="text-sm font-semibold text-[var(--lp-text)] mb-3">Recent Safety Activity</h3>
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
            
            <div className="flex-1 flex flex-col items-center justify-center py-10">
              <div className="w-16 h-16 bg-[var(--lp-bg-soft)] rounded-full flex items-center justify-center mb-4 text-[var(--lp-muted)] border border-[var(--lp-border)]">
                <Map className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-[var(--lp-text)]">No active trip</h3>
              <p className="text-sm text-[var(--lp-muted)] mt-1 mb-6">Start planning your next adventure</p>
              <Button className="lp-btn lp-primary rounded-md px-6 border-0" onClick={() => onNavigate('plan-journey')}>
                Plan New Trip
              </Button>
            </div>
          </Card>
        </div>

        {/* Quick Actions List (Grid) */}
        <div>
          <h2 className="font-semibold text-[var(--lp-text)] mb-4 px-1">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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
              <span className="font-bold text-[var(--lp-text)] text-sm">Emergency Contacts</span>
              <span className="text-xs text-[var(--lp-muted)] mt-1">Manage contacts</span>
            </button>

          </div>
        </div>

        {/* Bottom Split: Stats & Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <Card className="lp-card border-0">
            <div className="flex items-center gap-2 mb-6">
              <Trophy className="w-5 h-5 text-[var(--lp-accent)]" />
              <h2 className="font-semibold text-[var(--lp-text)]">Your Travel Stats</h2>
            </div>
            
            <div className="grid grid-cols-4 gap-3 text-center mb-6">
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-3 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-xl font-bold text-[var(--lp-text)]">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-1">Total Trips</span>
              </div>
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-3 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-xl font-bold text-blue-400">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-1">Days Traveled</span>
              </div>
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-3 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-xl font-bold text-purple-400">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-1">Regions Visited</span>
              </div>
              <div className="bg-[var(--lp-bg-soft)] rounded-xl p-3 border border-[var(--lp-border)] flex flex-col items-center">
                <span className="text-xl font-bold text-yellow-400">0</span>
                <span className="text-xs text-[var(--lp-muted)] mt-1">Safety Points</span>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-[var(--lp-text)] mb-2">Badges</h3>
              <p className="text-sm text-[var(--lp-muted)]">No badges earned yet. Complete trips and report safety issues to earn them!</p>
            </div>
          </Card>

          <Card className="lp-card flex flex-col border-0">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
                <h2 className="font-semibold text-[var(--lp-text)]">Recent Alerts</h2>
              </div>
              <Button variant="ghost" size="sm" className="text-[var(--lp-muted)] text-xs hover:text-[var(--lp-text)] hover:bg-[var(--lp-bg-soft)]">View All</Button>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center py-6">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4 text-green-400">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-[var(--lp-text)]">All Clear</h3>
              <p className="text-sm text-[var(--lp-muted)] mt-1">No recent safety alerts</p>
            </div>
          </Card>

        </div>
      </main>

      {/* Floating Action Button (Optional Chatbot bubble) */}
      <div className="fixed bottom-6 right-6">
        <button className="w-14 h-14 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-fuchsia-300 transition-transform hover:scale-105" onClick={() => onNavigate('guide-chatbot')}>
          <MessageSquare className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
