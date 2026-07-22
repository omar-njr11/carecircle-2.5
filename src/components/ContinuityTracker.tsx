import React, { useState, useEffect } from 'react';
import { Heart, Clock, MessageSquare, ShieldCheck, Sparkles, Award, Repeat } from 'lucide-react';
import { calculateContinuityInfo, checkAndTriggerMilestoneToast, DurationInfo } from '../utils/continuityEngine';
import { CaregiverProfileStatusBadge } from './NurseConfidenceIndicator';

interface ContinuityTrackerProps {
  assignedAt?: string;
  nurseName?: string;
  nursePhoto?: string;
  agencyName?: string;
  variant?: 'caregiver_profile' | 'nurse_portal_header' | 'compact';
  averageResponseTime?: string;
  onMessageNurse?: () => void;
}

export default function ContinuityTracker({
  assignedAt = '2026-01-22T08:00:00Z',
  nurseName = 'Nurse Sarah Meyer',
  nursePhoto = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBJNjRpfhxMuP0qnfT3byPe9EWqbuT5e1q0GWbxx2S2JyGjc0tXG8OdDCOIsjspd_Ez7r4ifPtQvxCmK4s7dYLM6R2SbLMDVPKDjR0L2rmCBk8munNOr2OrbLGYeT6-OnYkTjL6BEuA1TqQU5n35ghUVmproOAJr-vwrrOTqui9qTVROowmU17QtUewo32lvhf2r0veo5mJellVQClzSx8AZM4wL1BWX4P-u6SHfXDjKHIMsQscJHely23hFm7fLmajcGncfelzjA',
  agencyName = 'Berlin Care Partners',
  variant = 'caregiver_profile',
  averageResponseTime = '1h 23m',
  onMessageNurse
}: ContinuityTrackerProps) {
  // Format toggle for duration vs. date format ("6 months together" vs "Since January 2026")
  const [formatMode, setFormatMode] = useState<'duration' | 'since'>('duration');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const continuity: DurationInfo = calculateContinuityInfo(assignedAt, new Date(), nurseName);

  // Check for milestone toast on mount
  useEffect(() => {
    if (continuity.dueMilestone) {
      const msg = checkAndTriggerMilestoneToast(continuity.dueMilestone);
      if (msg) {
        setToastMessage(msg);
      }
    }
  }, [assignedAt, nurseName, continuity.dueMilestone]);

  // Variant B: Nurse portal family detail header
  if (variant === 'nurse_portal_header') {
    return (
      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/30 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="space-y-0.5 text-left">
          <div className="font-mono text-xs text-outline font-semibold">
            Family since {continuity.formattedFamilySince}
          </div>
          <div className="font-sans text-sm font-extrabold text-[#2F4F4F] flex items-center gap-1.5">
            <span>Working together for {continuity.totalMonths >= 1 ? `${continuity.totalMonths} months` : continuity.formattedDuration}</span>
            <Heart size={14} className="fill-[#E0B16E] text-[#E0B16E] shrink-0" />
          </div>
        </div>

        {continuity.isLongTerm && (
          <div className="bg-[#3F6E68]/10 border border-[#3F6E68]/20 px-3 py-1 rounded-full text-[#3F6E68] text-xs font-bold flex items-center gap-1 shadow-2xs">
            <Award size={13} className="text-[#3F6E68]" />
            <span>Long-term relationship</span>
          </div>
        )}

        {continuity.isAnniversary && continuity.anniversaryText && (
          <div className="w-full mt-1 bg-[#A8C5BC]/30 text-[#2F4F4F] text-xs font-bold px-3 py-1.5 rounded-xl border border-[#A8C5BC]/50 flex items-center gap-1.5 animate-fade-in">
            <Sparkles size={14} className="text-[#E0B16E]" />
            <span>Anniversary: {continuity.anniversaryText}</span>
          </div>
        )}
      </div>
    );
  }

  // Variant A: Caregiver app - Professional Profile Card
  return (
    <div className="bg-[#F2F4F3] rounded-3xl p-6 border border-outline-variant/30 shadow-md space-y-6 text-left relative overflow-hidden">
      
      {/* Milestone Toast Banner (Non-intrusive) */}
      {toastMessage && (
        <div className="bg-[#A8C5BC] text-[#2F4F4F] p-3 rounded-2xl shadow-sm border border-[#A8C5BC]/60 flex items-center justify-between gap-2 animate-slide-in">
          <div className="flex items-center gap-2 font-sans text-xs font-bold">
            <Sparkles size={16} className="text-[#E0B16E] shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-[#2F4F4F] text-xs font-bold hover:underline px-2 py-0.5 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header section */}
      <div className="space-y-1">
        {/* Requirement 1: "Your Nurse" in Poppins Light 22px, Slate Teal */}
        <h3 className="font-light text-[22px] text-[#3F6E68] tracking-tight">
          Your Nurse
        </h3>

        {/* Requirement 1: Nurse name in Poppins Bold 40px, Deep Teal */}
        <h2 className="font-bold text-[32px] sm:text-[40px] text-[#2F4F4F] leading-tight tracking-tight">
          {nurseName}
        </h2>
      </div>

      {/* Nurse Avatar with THE PRESENCE RING */}
      <div className="flex items-center justify-between pt-1">
        <div className="space-y-1.5">
          {/* Requirement 1: Credential line in Poppins Regular 16px */}
          <div className="font-normal text-base text-[#2F4F4F] flex items-center gap-1.5">
            <span>Licensed Nurse</span>
            <span className="text-outline">·</span>
            <span className="font-semibold">{agencyName}</span>
            <ShieldCheck size={18} className="text-[#3E6B44] shrink-0 inline ml-0.5" />
          </div>

          {/* Requirement 1: Response time badge in caption style */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant/40">
            <Clock size={12} className="text-[#3F6E68]" />
            <span className="font-sans text-xs font-semibold text-[#3F6E68]">
              Average response: {averageResponseTime}
            </span>
          </div>
        </div>

        {/* Presence Ring Container */}
        <div className="presence-ring w-20 h-20 sm:w-24 sm:h-24 shrink-0 mr-1">
          <div className="w-full h-full rounded-full overflow-hidden border-3 border-surface shadow-md">
            <img 
              src={nursePhoto} 
              alt={nurseName}
              className="w-full h-full object-cover" 
            />
          </div>
        </div>
      </div>

      {/* Requirement 3B: Nurse Confidence Status Badge */}
      <CaregiverProfileStatusBadge familyId="johnes_family" nurseName={nurseName} />

      {/* Continuity Block */}
      <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/20 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          {/* Requirement 1: "Supporting your family" in Poppins Regular 16px, Slate Teal */}
          <span className="font-normal text-base text-[#3F6E68]">
            Supporting your family
          </span>

          {/* Toggle button format */}
          <button
            type="button"
            onClick={() => setFormatMode(formatMode === 'duration' ? 'since' : 'duration')}
            className="text-[10px] font-mono text-outline hover:text-[#2F4F4F] flex items-center gap-1 p-1 rounded hover:bg-surface transition-colors cursor-pointer"
            title="Toggle format"
          >
            <Repeat size={11} />
            <span>Toggle</span>
          </button>
        </div>

        {/* Requirement 1: Duration in Poppins Bold 28px, Deep Teal with small Amber heart icon */}
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-[24px] sm:text-[28px] text-[#2F4F4F] leading-none">
            {formatMode === 'duration' ? continuity.formattedDuration : continuity.formattedSince}
          </span>
          <Heart size={22} className="fill-[#E0B16E] text-[#E0B16E] shrink-0 animate-pulse" />
        </div>

        {/* Anniversary Detection Banner in Light Sage */}
        {continuity.isAnniversary && continuity.anniversaryText && (
          <div className="mt-2 bg-[#A8C5BC]/40 text-[#2F4F4F] font-bold text-xs p-2.5 rounded-xl border border-[#A8C5BC] flex items-center gap-2 animate-fade-in">
            <Sparkles size={16} className="text-[#E0B16E] shrink-0" />
            <span>🎉 {continuity.anniversaryText}</span>
          </div>
        )}
      </div>

      {/* Requirement 1: "Message [Name]" button (Deep Teal #2F4F4F fill, white text, 56px height, full width) */}
      <button
        type="button"
        onClick={onMessageNurse}
        className="w-full h-[56px] min-h-[56px] bg-[#2F4F4F] hover:bg-[#253f3f] text-white font-sans text-base font-bold rounded-2xl flex items-center justify-center gap-2.5 shadow-md active:scale-[0.99] transition-all cursor-pointer"
      >
        <MessageSquare size={18} />
        <span>Message {nurseName.split(' ')[1] || nurseName}</span>
      </button>

    </div>
  );
}
