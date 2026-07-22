import { useState, useEffect } from 'react';
import { 
  Trophy, 
  Share2, 
  CheckCircle2, 
  Lock, 
  Sparkles, 
  ArrowLeft, 
  Copy, 
  Check, 
  MessageCircle,
  X,
  ChevronRight
} from 'lucide-react';
import { CareLogEntry, TriageSession } from '../types';
import { 
  evaluateMilestones, 
  markMilestoneDisplayed, 
  MILESTONE_DEFINITIONS, 
  MilestoneProgress, 
  CareMilestone, 
  MilestoneType 
} from '../utils/journeyEngine';

interface CareJourneyViewProps {
  familyId?: string;
  familyCreatedAt?: string;
  careLogs?: CareLogEntry[];
  triageSessions?: TriageSession[];
  weeklySummaryCount?: number;
  familyMemberCount?: number;
  checklistStreakDays?: number;
  onBackToHome?: () => void;
}

export default function CareJourneyView({
  familyId = 'johnes_family',
  familyCreatedAt = '2026-01-22T08:00:00Z',
  careLogs = [],
  triageSessions = [],
  weeklySummaryCount = 1,
  familyMemberCount = 2,
  checklistStreakDays = 7,
  onBackToHome
}: CareJourneyViewProps) {
  const [shareMilestone, setShareMilestone] = useState<MilestoneProgress | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  // Evaluate current milestones
  const evaluation = evaluateMilestones({
    familyId,
    familyCreatedAt,
    careLogs,
    triageSessions,
    weeklySummaryCount,
    familyMemberCount,
    checklistStreakDays
  });

  const achievedList = evaluation.progressList.filter(p => p.isAchieved);
  const lockedList = evaluation.progressList.filter(p => !p.isAchieved);

  // Overall journey stats
  const totalMilestones = evaluation.progressList.length;
  const achievedCount = achievedList.length;
  const overallPercent = Math.round((achievedCount / totalMilestones) * 100);

  const handleShareClick = (p: MilestoneProgress) => {
    setShareMilestone(p);
    setCopiedText(false);
  };

  const shareMessageText = shareMilestone
    ? `🎉 I just achieved "${MILESTONE_DEFINITIONS[shareMilestone.type].title}" on CareCircle while caring for my family!\n${MILESTONE_DEFINITIONS[shareMilestone.type].description}`
    : '';

  const handleCopyShare = () => {
    navigator.clipboard.writeText(shareMessageText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareMessageText)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-in text-left max-w-2xl mx-auto">
      
      {/* Navigation Header */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBackToHome}
          className="flex items-center gap-1.5 font-sans text-xs font-bold text-[#2F4F4F] hover:underline cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back to Care Home</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8C5BC]/25 border border-[#A8C5BC]/40 text-[#2F4F4F] text-xs font-bold">
          <Trophy size={14} className="text-[#E0B16E]" />
          <span>{achievedCount} of {totalMilestones} Milestones Achieved</span>
        </div>
      </div>

      {/* Main Requirement Header */}
      <div className="space-y-1 bg-surface-container-low p-6 rounded-3xl border border-outline-variant/20 shadow-xs relative overflow-hidden">
        <div className="absolute -right-4 -top-4 opacity-10 text-[#2F4F4F]">
          <Trophy size={120} />
        </div>

        {/* Header: "Your Care Journey" in Poppins Bold 28px, Deep Teal */}
        <h1 className="font-bold text-[28px] text-[#2F4F4F] tracking-tight leading-tight">
          Your Care Journey
        </h1>

        {/* Subheader: "Celebrating the care you give every day" in Poppins Regular 16px, Slate Teal */}
        <p className="font-normal text-[16px] text-[#3F6E68] leading-relaxed">
          Celebrating the care you give every day
        </p>

        {/* Overall Progress Bar */}
        <div className="pt-3 space-y-1.5">
          <div className="flex justify-between items-center text-xs font-bold text-[#2F4F4F]">
            <span>Journey Progress</span>
            <span>{overallPercent}% Completed</span>
          </div>
          <div className="w-full bg-surface-container h-3 rounded-full overflow-hidden border border-outline-variant/30">
            <div 
              className="bg-[#2F4F4F] h-full rounded-full transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Section 1: Achieved Milestones (Vertical Timeline) */}
      <div className="space-y-4">
        <h2 className="font-sans text-base font-bold text-[#2F4F4F] flex items-center gap-2">
          <Sparkles size={18} className="text-[#E0B16E]" />
          <span>Unlocked Milestones ({achievedList.length})</span>
        </h2>

        {achievedList.length === 0 ? (
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/20 text-center space-y-2">
            <p className="font-sans text-sm text-on-surface-variant font-medium">
              Your care journey is just beginning!
            </p>
            <p className="font-sans text-xs text-outline">
              Log daily care items, complete checklist tasks, and check symptoms to unlock your first milestone.
            </p>
          </div>
        ) : (
          <div className="relative border-l-2 border-[#E0B16E]/40 pl-6 ml-4 space-y-6">
            {achievedList.map((progress) => {
              const def = MILESTONE_DEFINITIONS[progress.type];
              const dateStr = progress.achievedAt 
                ? new Date(progress.achievedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Recently achieved';

              return (
                <div key={progress.type} className="relative group">
                  
                  {/* Timeline node icon */}
                  <div className="absolute -left-[37px] top-1 w-6 h-6 rounded-full bg-[#E0B16E] border-2 border-white flex items-center justify-center text-white shadow-xs">
                    <CheckCircle2 size={14} strokeWidth={3} />
                  </div>

                  {/* Milestone Card */}
                  <div className="bg-surface-container-lowest p-5 rounded-3xl border border-outline-variant/20 shadow-2xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      
                      <div className="flex items-start gap-3.5">
                        {/* Requirement: Emoji / icon in Amber #E0B16E circle (48px) */}
                        <div className="w-[48px] h-[48px] rounded-full bg-[#E0B16E]/20 border border-[#E0B16E]/40 flex items-center justify-center shrink-0 text-2xl shadow-2xs">
                          {def.icon}
                        </div>

                        <div className="space-y-1 text-left">
                          {/* Requirement: Title in Poppins SemiBold 18px, Deep Teal */}
                          <h3 className="font-semibold text-[18px] text-[#2F4F4F] leading-snug">
                            {def.title}
                          </h3>

                          {/* Requirement: Description in Poppins Regular 14px, Slate Teal */}
                          <p className="font-normal text-[14px] text-[#3F6E68] leading-relaxed">
                            {def.description}
                          </p>
                        </div>
                      </div>

                    </div>

                    <div className="flex items-center justify-between border-t border-outline-variant/15 pt-3">
                      {/* Date achieved in caption style */}
                      <span className="font-sans text-xs text-outline font-medium">
                        Unlocked on {dateStr}
                      </span>

                      {/* Requirement: Share button */}
                      <button
                        type="button"
                        onClick={() => handleShareClick(progress)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2F4F4F]/10 hover:bg-[#2F4F4F]/20 text-[#2F4F4F] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Share2 size={13} />
                        <span>Share</span>
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Locked / Next Milestones */}
      <div className="space-y-4 pt-4">
        <h2 className="font-sans text-base font-bold text-[#2F4F4F] flex items-center gap-2">
          <Lock size={18} className="text-outline" />
          <span>Upcoming Milestones ({lockedList.length})</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lockedList.map((progress) => {
            const def = MILESTONE_DEFINITIONS[progress.type];

            return (
              <div 
                key={progress.type} 
                className="bg-[#A8C5BC]/15 p-5 rounded-3xl border border-[#A8C5BC]/30 opacity-90 space-y-3 text-left"
              >
                <div className="flex items-start gap-3">
                  {/* Icon as muted outline circle */}
                  <div className="w-[44px] h-[44px] rounded-full bg-surface border border-outline-variant/50 flex items-center justify-center shrink-0 text-xl grayscale opacity-70">
                    {def.icon}
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-semibold text-base text-[#2F4F4F]/80 leading-snug">
                      {def.title}
                    </h3>
                    <p className="font-normal text-xs text-[#3F6E68] line-clamp-2">
                      {def.description}
                    </p>
                  </div>
                </div>

                {/* Progress bar toward next milestone */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between items-center text-[11px] font-bold text-[#3F6E68]">
                    <span>{progress.currentValue} / {progress.targetValue} {def.unitLabel}</span>
                    <span>{progress.progressPercent}%</span>
                  </div>
                  <div className="w-full bg-surface h-2 rounded-full overflow-hidden border border-outline-variant/30">
                    <div 
                      className="bg-[#3F6E68] h-full rounded-full"
                      style={{ width: `${progress.progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Encouragement text */}
                <p className="font-sans text-[11px] text-outline italic">
                  "{def.encouragement}"
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Share Modal for WhatsApp / Family */}
      {shareMilestone && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-md rounded-3xl border border-outline-variant/30 shadow-2xl p-6 space-y-5 text-left animate-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <h3 className="font-sans text-base font-bold text-[#2F4F4F] flex items-center gap-2">
                <Share2 size={18} className="text-[#E0B16E]" />
                <span>Share Milestone Achievement</span>
              </h3>
              <button
                type="button"
                onClick={() => setShareMilestone(null)}
                className="text-outline hover:text-primary p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Visual Card Preview for WhatsApp */}
            <div className="bg-gradient-to-br from-[#2F4F4F] to-[#233f3f] p-6 rounded-2xl text-white space-y-3 shadow-md relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 text-white/10">
                <Trophy size={100} />
              </div>
              <div className="w-12 h-12 rounded-full bg-[#E0B16E] flex items-center justify-center text-2xl shadow-xs">
                {MILESTONE_DEFINITIONS[shareMilestone.type].icon}
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#E0B16E] font-bold">
                  CareCircle Milestone
                </span>
                <h4 className="font-bold text-xl leading-tight">
                  {MILESTONE_DEFINITIONS[shareMilestone.type].title}
                </h4>
              </div>
              <p className="text-xs text-white/90 leading-relaxed">
                "{MILESTONE_DEFINITIONS[shareMilestone.type].description}"
              </p>
            </div>

            {/* Sharing Options */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="w-full h-12 bg-[#25D366] hover:bg-[#20bd5a] text-white font-sans text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <MessageCircle size={18} />
                <span>Share via WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShare}
                className="w-full h-12 bg-surface-container hover:bg-surface-container-high text-[#2F4F4F] font-sans text-xs font-bold rounded-2xl flex items-center justify-center gap-2 border border-outline-variant/30 cursor-pointer"
              >
                {copiedText ? <Check size={18} className="text-[#3E6B44]" /> : <Copy size={18} />}
                <span>{copiedText ? 'Copied to Clipboard!' : 'Copy Text Snippet'}</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// ==========================================
// 4. NEW MILESTONE CELEBRATION MODAL (FULL-SCREEN)
// ==========================================
interface MilestoneCelebrationModalProps {
  familyId?: string;
  familyCreatedAt?: string;
  careLogs?: CareLogEntry[];
  triageSessions?: TriageSession[];
  weeklySummaryCount?: number;
  familyMemberCount?: number;
  checklistStreakDays?: number;
  onNavigateToJourney?: () => void;
}

export function MilestoneCelebrationModal({
  familyId = 'johnes_family',
  familyCreatedAt = '2026-01-22T08:00:00Z',
  careLogs = [],
  triageSessions = [],
  weeklySummaryCount = 1,
  familyMemberCount = 2,
  checklistStreakDays = 7,
  onNavigateToJourney
}: MilestoneCelebrationModalProps) {
  const [activeCelebration, setActiveCelebration] = useState<CareMilestone | null>(null);

  useEffect(() => {
    const evaluation = evaluateMilestones({
      familyId,
      familyCreatedAt,
      careLogs,
      triageSessions,
      weeklySummaryCount,
      familyMemberCount,
      checklistStreakDays
    });

    if (evaluation.undisplayedCelebration) {
      setActiveCelebration(evaluation.undisplayedCelebration);
    }
  }, [familyId, careLogs.length, triageSessions.length, checklistStreakDays]);

  // Auto-dismiss after 10 seconds if not tapped
  useEffect(() => {
    if (!activeCelebration) return;

    const timer = setTimeout(() => {
      handleDismiss();
    }, 10000);

    return () => clearTimeout(timer);
  }, [activeCelebration]);

  if (!activeCelebration) return null;

  const def = MILESTONE_DEFINITIONS[activeCelebration.milestone_type];

  const handleDismiss = () => {
    markMilestoneDisplayed(familyId, activeCelebration.milestone_type);
    setActiveCelebration(null);
  };

  const handleGoToJourney = () => {
    markMilestoneDisplayed(familyId, activeCelebration.milestone_type);
    setActiveCelebration(null);
    if (onNavigateToJourney) {
      onNavigateToJourney();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden">
      
      {/* Confetti Animation Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 3.3) % 100}%`,
              animationDelay: `${(i * 0.15) % 2.5}s`,
              backgroundColor: ['#E0B16E', '#A8C5BC', '#2F4F4F', '#3E6B44'][i % 4]
            }}
          />
        ))}
      </div>

      {/* Full-Screen Modal Card */}
      <div className="bg-surface w-full max-w-md rounded-3xl border border-[#E0B16E]/50 shadow-2xl p-8 text-center space-y-6 relative animate-in zoom-in-95 duration-200">
        
        {/* Requirement: Large milestone icon (80px) */}
        <div className="w-[80px] h-[80px] rounded-full bg-[#E0B16E]/25 border-2 border-[#E0B16E] flex items-center justify-center mx-auto text-4xl shadow-lg ring-4 ring-[#E0B16E]/20 animate-pulse">
          {def.icon}
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs text-[#E0B16E] font-bold tracking-widest uppercase flex items-center justify-center gap-1">
            <Sparkles size={14} />
            <span>Milestone Unlocked</span>
          </span>

          <h2 className="font-bold text-2xl text-[#2F4F4F] leading-tight">
            {def.title}
          </h2>

          <p className="font-normal text-sm text-[#3F6E68] leading-relaxed max-w-xs mx-auto">
            {def.description}
          </p>
        </div>

        {/* Action CTAs */}
        <div className="space-y-2.5 pt-2">
          {/* Requirement: Primary CTA: "Continue" (Deep Teal fill #2F4F4F) */}
          <button
            type="button"
            onClick={handleDismiss}
            className="w-full h-[56px] bg-[#2F4F4F] hover:bg-[#253f3f] text-white font-sans text-base font-bold rounded-2xl shadow-md cursor-pointer active:scale-98 transition-all"
          >
            Continue
          </button>

          {/* Requirement: Secondary CTA: "View my journey" -> navigates to /app/journey */}
          <button
            type="button"
            onClick={handleGoToJourney}
            className="w-full h-12 bg-transparent hover:bg-surface-container text-[#2F4F4F] font-sans text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>View my journey</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <p className="font-mono text-[10px] text-outline">
          Auto-closing in 10s...
        </p>

      </div>
    </div>
  );
}
