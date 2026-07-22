import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Clock, 
  CheckCircle, 
  Share2, 
  History, 
  BarChart3, 
  Check, 
  ShieldCheck, 
  Sparkles,
  HeartPulse,
  ChevronRight,
  User
} from 'lucide-react';
import { MedicationReminder, CareChecklistTemplate, CareChecklistCompletion, CareLogEntry } from '../types';
import { translations } from '../lib/constants';
import SmartMedicationStrip from './SmartMedicationStrip';
import { CaregiverStatusPill, AttentionBanner } from './NurseConfidenceIndicator';

interface HomeDashboardProps {
  onStartTriage: () => void;
  onNavigateToTab: (tab: string) => void;
  reminders: MedicationReminder[];
  onUpdateReminders: (updatedReminders: MedicationReminder[]) => void;
  onTakeMedication: (id: string) => void;
  lastSeenText: string;
  lang: 'en' | 'de';
  careLogs: CareLogEntry[];
  onAddCareLogEntry: (entry: CareLogEntry) => void;
}

export default function HomeDashboard({
  onStartTriage,
  onNavigateToTab,
  reminders,
  onUpdateReminders,
  onTakeMedication,
  lastSeenText,
  lang,
  careLogs,
  onAddCareLogEntry
}: HomeDashboardProps) {
  const [pulse, setPulse] = useState(false);
  const t = translations[lang];

  // Trigger occasional presence-ring pulse mimic
  useEffect(() => {
    const timer = setInterval(() => {
      if (Math.random() > 0.7) {
        setPulse(true);
        setTimeout(() => setPulse(false), 400);
      }
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const todayDateFormatted = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'de-DE', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="space-y-6 pb-28 animate-fade-in text-left max-w-xl mx-auto">
      
      {/* Persistent Attention Notification Banner */}
      <AttentionBanner familyId="johnes_family" nurseName="Nurse Sarah Meyer" />

      {/* Greeting Section */}
      <section className="bg-surface-container-low p-6 rounded-3xl border border-outline-variant/20 shadow-xs relative overflow-hidden">
        <div className="absolute right-4 top-4 text-primary/10">
          <HeartPulse size={80} strokeWidth={1} />
        </div>
        <h2 className="font-sans text-2xl font-extrabold text-[#2F4F4F] tracking-tight">
          {t.goodMorning}
        </h2>
        
        {/* Date & Caregiver Status Line */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="font-sans text-xs font-semibold text-[#3F6E68]">
            {todayDateFormatted}
          </span>
          <span className="text-[#A8C5BC]">•</span>
          <CaregiverStatusPill familyId="johnes_family" nurseName="Nurse Sarah Meyer" />
        </div>
      </section>

      {/* Main Action Area */}
      <div className="flex flex-col items-center justify-center space-y-4">
        
        {/* Smart Medication Strip (Slim, active reminders, ABOVE primary CTA) */}
        <div className="w-full">
          <SmartMedicationStrip
            reminders={reminders}
            careLogs={careLogs}
            familyId="johnes_family"
            caregiverId="joanna_user"
            caregiverName="Joanna (Primary)"
            onUpdateReminders={onUpdateReminders}
            onAddCareLogEntry={onAddCareLogEntry}
            lang={lang}
          />
        </div>

        {/* ONE Primary CTA: "What's wrong?" button */}
        <button 
          onClick={onStartTriage}
          className="w-full min-h-[145px] bg-[#2F4F4F] hover:bg-[#253f3f] text-white rounded-3xl flex flex-col items-center justify-center primary-shadow active:scale-[0.98] transition-all duration-200 group cursor-pointer border border-[#2F4F4F]/20 relative overflow-hidden p-6"
        >
          <div className="absolute -right-6 -bottom-6 text-white/5 group-hover:scale-110 transition-transform duration-300">
            <Activity size={150} />
          </div>
          <Activity size={36} className="text-[#E0B16E] mb-2 group-hover:scale-110 transition-transform duration-200" strokeWidth={2.5} />
          <span className="font-sans text-2xl font-extrabold tracking-tight">{t.whatsWrong}</span>
          <span className="font-sans text-xs text-white/80 mt-1 max-w-[250px] text-center px-4 leading-normal">
            {t.tapToAssess}
          </span>
        </button>

        {/* Secondary Text Links BELOW Primary CTA */}
        <div className="flex items-center justify-center gap-3 text-xs font-semibold text-[#2F4F4F] pt-2 flex-wrap text-center">
          <button 
            type="button"
            onClick={() => onNavigateToTab('log')}
            className="hover:underline hover:text-[#3F6E68] cursor-pointer transition-colors px-1"
          >
            {t.careLog}
          </button>
          <span className="text-[#A8C5BC] select-none">•</span>
          <button 
            type="button"
            onClick={() => onNavigateToTab('family')}
            className="hover:underline hover:text-[#3F6E68] cursor-pointer transition-colors px-1"
          >
            {lang === 'en' ? 'Weekly Summary' : 'Wochenbericht'}
          </button>
          <span className="text-[#A8C5BC] select-none">•</span>
          <button 
            type="button"
            onClick={() => onNavigateToTab('family')}
            className="hover:underline hover:text-[#3F6E68] cursor-pointer transition-colors px-1"
          >
            {t.family}
          </button>
          <span className="text-[#A8C5BC] select-none">•</span>
          <button 
            type="button"
            onClick={() => onNavigateToTab('profile')}
            className="hover:underline hover:text-[#3F6E68] cursor-pointer transition-colors px-1"
          >
            {lang === 'en' ? 'Profile' : 'Profil'}
          </button>
        </div>
      </div>

      {/* Floating Nurse Presence Indicator (Tapping opens nurse/profile) */}
      <div className="pt-2 flex justify-center">
        <div 
          onClick={() => onNavigateToTab('profile')}
          className="bg-surface-container-high/95 backdrop-blur-xs px-4.5 py-3 rounded-2xl flex items-center shadow-2xs border border-outline-variant/30 hover:bg-surface-container hover:border-primary/20 transition-all cursor-pointer w-full justify-between"
        >
          <div className="flex items-center">
            <div className={`presence-ring w-9 h-9 rounded-full mr-3 flex-shrink-0 ${pulse ? 'pulse-once' : ''}`}>
              <img 
                className="w-full h-full object-cover rounded-full" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJNjRpfhxMuP0qnfT3byPe9EWqbuT5e1q0GWbxx2S2JyGjc0tXG8OdDCOIsjspd_Ez7r4ifPtQvxCmK4s7dYLM6R2SbLMDVPKDjR0L2rmCBk8munNOr2OrbLGYeT6-OnYkTjL6BEuA1TqQU5n35ghUVmproOAJr-vwrrOTqui9qTVROowmU17QtUewo32lvhf2r0veo5mJellVQClzSx8AZM4wL1BWX4P-u6SHfXDjKHIMsQscJHely23hFm7fLmajcGncfelzjA"
                alt="Nurse Sarah" 
              />
            </div>
            <div className="text-left">
              <p className="font-sans text-[12px] text-[#2F4F4F] font-extrabold flex items-center gap-1.5">
                <span>Nurse Sarah Meyer</span>
                <span className="text-[10px] font-bold text-[#3F6E68] bg-[#3F6E68]/10 px-2 py-0.5 rounded-full">Your Nurse</span>
              </p>
              <p className="font-sans text-[11px] text-[#3F6E68] font-medium">
                {lastSeenText}
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-[#3F6E68]" />
        </div>
      </div>

    </div>
  );
}


