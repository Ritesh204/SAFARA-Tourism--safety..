import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Compass, 
  MapPin, 
  Calendar, 
  Sparkles, 
  Clock, 
  Users, 
  DollarSign,
  ArrowLeft
} from 'lucide-react';
import { useLocation } from 'wouter';

export default function PlanTripHub() {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState('Trip Planner');

  const tabs = [
    { id: 'Trip Planner', icon: <Compass className="w-4 h-4" /> },
    { id: 'Collaborate', icon: <Users className="w-4 h-4" /> },
    { id: 'AI Recommendations', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'Budget Planner', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'My Trips', icon: <MapPin className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#fdfefd] text-slate-800 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 pt-8 pb-6">
        <div className="max-w-5xl mx-auto px-4 flex flex-col items-center">
          <div className="absolute top-4 left-4">
            <Button size="icon" variant="ghost" onClick={() => history.back()}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </div>
          <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center text-white mb-3 shadow-lg shadow-teal-200">
            <Compass className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold mb-2 text-slate-800">Travel Planning</h1>
          <p className="text-sm font-medium text-slate-500">AI-powered itineraries with safety-first recommendations for India</p>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-8 max-w-5xl mx-auto w-full">
        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-6 text-center shadow-sm border-slate-200">
            <MapPin className="w-6 h-6 mx-auto mb-3 text-teal-600 stroke-[1.5]" />
            <div className="text-2xl font-bold text-slate-800">0</div>
            <div className="text-xs font-medium text-slate-500 mt-1">Total Trips</div>
          </Card>
          <Card className="p-6 text-center shadow-sm border-slate-200">
            <Calendar className="w-6 h-6 mx-auto mb-3 text-blue-500 stroke-[1.5]" />
            <div className="text-2xl font-bold text-slate-800">0</div>
            <div className="text-xs font-medium text-slate-500 mt-1">Active Trips</div>
          </Card>
          <Card className="p-6 text-center shadow-sm border-slate-200">
            <Sparkles className="w-6 h-6 mx-auto mb-3 text-purple-600 stroke-[1.5]" />
            <div className="text-2xl font-bold text-slate-800">0</div>
            <div className="text-xs font-medium text-slate-500 mt-1">AI Itineraries</div>
          </Card>
          <Card className="p-6 text-center shadow-sm border-slate-200">
            <Clock className="w-6 h-6 mx-auto mb-3 text-orange-500 stroke-[1.5]" />
            <div className="text-2xl font-bold text-slate-800">0</div>
            <div className="text-xs font-medium text-slate-500 mt-1">Planned</div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="bg-white border border-slate-200 overflow-x-auto whitespace-nowrap flex no-scrollbar shadow-sm rounded-lg mb-6">
          {tabs.map((tab) => {
            let activeStyles = 'text-teal-600 bg-teal-50 border-teal-600';
            let inactiveCol = '';
            
            if (tab.id === 'Trip Planner') inactiveCol = 'text-teal-600';
            else if (tab.id === 'Collaborate') inactiveCol = 'text-indigo-500';
            else if (tab.id === 'AI Recommendations') inactiveCol = 'text-purple-600';
            else if (tab.id === 'Budget Planner') inactiveCol = 'text-teal-600';
            else if (tab.id === 'My Trips') inactiveCol = 'text-blue-600';

            // Exception formatting based on active state matching screenshot exactly.
            if (activeTab === tab.id) {
               if (tab.id === 'Trip Planner' || tab.id === 'AI Recommendations' || tab.id === 'Budget Planner' || tab.id === 'My Trips') {
                 activeStyles = 'bg-[#159f8c] text-white'; 
               }
            }

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? activeStyles
                    : `${inactiveCol} hover:bg-slate-50 border-r border-slate-100 last:border-0`
                }`}
              >
                {tab.icon}
                {tab.id}
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'Trip Planner' && (
          <div className="animate-in fade-in duration-200">
            <Card className="p-6 shadow-sm border-slate-200">
              <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-6">
                <MapPin className="w-4 h-4 text-teal-600" /> Create New Trip in India
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Trip Title</Label>
                   <Input placeholder="e.g., Golden Triangle Tour" className="h-10 text-sm bg-white" />
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Destination</Label>
                   <Input placeholder="e.g., Delhi, Agra, Jaipur" className="h-10 text-sm bg-white" />
                 </div>

                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Start Date</Label>
                   <Input type="date" className="h-10 text-sm bg-white text-slate-600" />
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">End Date</Label>
                   <Input type="date" className="h-10 text-sm bg-white text-slate-600" />
                 </div>

                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Budget (₹)</Label>
                   <Input type="number" placeholder="e.g., 50000" className="h-10 text-sm bg-white" />
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Group Size</Label>
                   <select className="h-10 w-full border border-slate-200 rounded-md px-3 text-sm text-slate-600 bg-white outline-none focus:ring-2 focus:ring-teal-500">
                     <option>Solo (1 person)</option>
                     <option>Couple (2 persons)</option>
                     <option>Family (3-5 persons)</option>
                     <option>Group (6+ persons)</option>
                   </select>
                 </div>
              </div>

              <h4 className="font-bold text-slate-700 text-sm mb-4">Travel Preferences</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Travel Pace</Label>
                   <select className="h-10 w-full border border-slate-200 rounded-md px-3 text-sm text-slate-600 bg-white outline-none">
                     <option>Moderate</option>
                     <option>Relaxed</option>
                     <option>Fast</option>
                   </select>
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Budget Range</Label>
                   <select className="h-10 w-full border border-slate-200 rounded-md px-3 text-sm text-slate-600 bg-white outline-none">
                     <option>Mid-Range</option>
                     <option>Economy</option>
                     <option>Luxury</option>
                   </select>
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-xs font-semibold text-slate-700">Safety Priority</Label>
                   <select className="h-10 w-full border border-slate-200 rounded-md px-3 text-sm text-slate-600 bg-white outline-none">
                     <option>High</option>
                     <option>Medium</option>
                   </select>
                 </div>
              </div>

              <Button 
                onClick={() => navigate('/tourist-id-generate')}
                className="w-full h-12 bg-[#81bfae] hover:bg-[#68a796] text-white font-bold gap-2 text-base transition-colors"
               >
                 <Sparkles className="w-5 h-5" /> Create Trip & Generate Tourist ID
              </Button>
            </Card>
          </div>
        )}

        {/* AI Recommendations */}
        {activeTab === 'AI Recommendations' && (
          <div className="animate-in fade-in duration-200">
            <Card className="p-6 min-h-[400px] flex flex-col border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm mb-6">
                <Sparkles className="w-5 h-5 text-purple-600"/> AI-Powered Recommendations
              </h3>

              <div className="flex-1 flex flex-col items-center justify-center pb-12">
                <div className="mb-4">
                  <Sparkles className="w-16 h-16 text-slate-300 stroke-[1.5]" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">No Trips Available</h3>
                <p className="text-sm font-medium text-slate-500 mb-8 max-w-[280px] text-center">
                  Create a trip first to get AI recommendations
                </p>
              </div>
            </Card>
          </div>
        )}

        {/* Budget Planner */}
        {activeTab === 'Budget Planner' && (
          <div className="animate-in fade-in duration-200">
            <Card className="p-6 min-h-[400px] flex flex-col border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm mb-6">
                <DollarSign className="w-4 h-4 text-green-600"/> Budget Planner
              </h3>

              <div className="space-y-1.5 mb-12">
                 <Label className="text-xs font-semibold text-slate-700">Select Trip</Label>
                 <select className="h-10 w-full border border-slate-200 rounded-md px-3 text-sm text-slate-500 bg-white outline-none">
                   <option>Choose a trip to manage budget</option>
                 </select>
               </div>

              <div className="flex-1 flex flex-col items-center justify-center pb-12">
                <div className="mb-4">
                  <DollarSign className="w-20 h-20 text-slate-300 stroke-[1]" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">No Trips Available</h3>
                <p className="text-sm font-medium text-slate-500 mb-8 text-center">
                  Create a trip first to start budget planning
                </p>
              </div>
            </Card>
          </div>
        )}

        {/* My Trips */}
        {activeTab === 'My Trips' && (
          <div className="animate-in fade-in duration-200">
            <Card className="p-6 min-h-[400px] flex flex-col border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm mb-6">
                My Trips to India (0)
              </h3>

              <div className="flex-1 flex flex-col items-center justify-center pb-12">
                <div className="mb-4">
                  <MapPin className="w-16 h-16 text-slate-300 stroke-[1.5]" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">No Trips Yet</h3>
                <p className="text-sm font-medium text-slate-500 mb-6 text-center">
                  Start planning your first adventure with Safara
                </p>
                <Button 
                   onClick={() => setActiveTab('Trip Planner')}
                   className="bg-[#159f8c] hover:bg-[#118172] text-white px-6 font-bold"
                >
                  Plan Your First Trip
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Temporary placeholders */}
        {activeTab === 'Collaborate' && (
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
