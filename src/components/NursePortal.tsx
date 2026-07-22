import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  CheckCircle, 
  Clock, 
  ShieldCheck, 
  Send, 
  MessageSquare, 
  Check, 
  Award,
  BookOpen,
  FolderLock,
  Image as ImageIcon,
  Paperclip,
  Mic,
  MicOff,
  Play,
  Pause,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  FileText,
  Plus,
  Search,
  Filter,
  Eye,
  Calendar,
  Lock,
  Edit2,
  X,
  Tag
} from 'lucide-react';
import { CareLogEntry, Message, Role, NoteVisibility, NurseNoteCategory, AuditLogEntry } from '../types';
import ContinuityTracker from './ContinuityTracker';
import { NurseConfidenceSelector } from './NurseConfidenceIndicator';
import { NurseMilestonesSummary } from './NurseMilestonesSummary';
import SmartQueue from './SmartQueue';
import { 
  filterEntriesForNurse, 
  CATEGORY_DEFINITIONS, 
  createAuditLogEntry 
} from '../utils/privateNurseNotes';

interface NursePortalProps {
  entries: CareLogEntry[];
  onAcknowledgeEntry: (
    id: string, 
    assessmentIndicator?: 'looks_okay' | 'monitor_closely' | 'please_contact',
    nurseNote?: string
  ) => void;
  onSaveNurseNote?: (entry: CareLogEntry, auditLog: AuditLogEntry) => void;
  messages: Message[];
  onSendMessage: (
    text: string, 
    attachmentType?: 'photo' | 'file' | 'voice', 
    attachmentName?: string,
    voiceDuration?: number
  ) => void;
  onLogout: () => void;
  notifications?: any[];
  onClearNotification?: (id: string) => void;
  lang?: 'en' | 'de';
}

export default function NursePortal({
  entries,
  onAcknowledgeEntry,
  onSaveNurseNote,
  messages,
  onSendMessage,
  onLogout,
  notifications = [],
  onClearNotification = () => {},
  lang = 'en'
}: NursePortalProps) {
  const [selectedFamily, setSelectedFamily] = useState('johnes_family');
  
  // Track nurse portal review inputs for each unacknowledged care log entry
  const [reviewAssessments, setReviewAssessments] = useState<Record<string, 'looks_okay' | 'monitor_closely' | 'please_contact'>>({});
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  // Private Nurse Notes: Search & Filtering state
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'nurse_only' | 'family_visible'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | NurseNoteCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateRange, setDateRange] = useState<'all' | 'today' | '7d' | '30d'>('all');

  // Private Nurse Notes: Add / Edit Modal state
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState<NurseNoteCategory>('observation');
  // Visibility toggle: "Visible to family" (default OFF) / "Staff only"
  const [visibleToFamily, setVisibleToFamily] = useState(false);

  const [activeSubTab, setActiveSubTab] = useState<'queue' | 'workspace'>(() => {
    if (window.location.pathname === '/nurse/queue') {
      return 'queue';
    }
    return 'workspace';
  });

  const [msgText, setMsgText] = useState('');

  // Nurse portal timeline shows ALL entries matching filters
  const filteredEntries = filterEntriesForNurse(entries, {
    visibilityFilter,
    categoryFilter,
    searchQuery,
    dateRange
  });

  const handleOpenAddNote = () => {
    setEditingEntryId(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteCategory('observation');
    setVisibleToFamily(false); // Default OFF => Staff only
    setIsNoteModalOpen(true);
  };

  const handleOpenEditNote = (entry: CareLogEntry) => {
    setEditingEntryId(entry.id);
    setNoteTitle(entry.title || '');
    setNoteContent(entry.content || '');
    const category = entry.nurse_note_type ?? entry.nurseNoteType ?? 'observation';
    setNoteCategory(category);
    setVisibleToFamily(entry.visibility === 'family_visible');
    setIsNoteModalOpen(true);
  };

  const handleSaveNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;

    const categoryDef = CATEGORY_DEFINITIONS[noteCategory];
    const visibility: NoteVisibility = visibleToFamily ? 'family_visible' : 'nurse_only';
    
    const entryId = editingEntryId || `nurse_note_${Date.now()}`;
    const newEntry: CareLogEntry = {
      id: entryId,
      familyId: selectedFamily,
      caregiverId: 'sarah_nurse',
      caregiverName: 'Sarah Meyer, RN',
      entryType: 'note',
      title: noteTitle.trim() || `Nurse Note: ${categoryDef.label}`,
      content: noteContent.trim(),
      createdAt: 'Today, ' + new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' }),
      acknowledgedByNurseId: 'sarah_nurse',
      acknowledgedAt: 'Just now',
      visibility: visibility,
      nurse_note_type: noteCategory,
      nurseNoteType: noteCategory
    };

    const auditLog = createAuditLogEntry({
      userId: 'sarah_nurse',
      userRole: 'nurse',
      action: editingEntryId ? 'NURSE_NOTE_EDITED' : 'NURSE_NOTE_CREATED',
      entityId: entryId,
      details: {
        category: noteCategory,
        visibility: visibility,
        familyId: selectedFamily,
        title: newEntry.title
      }
    });

    if (onSaveNurseNote) {
      onSaveNurseNote(newEntry, auditLog);
    }

    setIsNoteModalOpen(false);
  };
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Synchronize with URL location changes (like direct hits to /nurse/queue)
  useEffect(() => {
    const handleLocationChange = () => {
      if (window.location.pathname === '/nurse/queue') {
        setActiveSubTab('queue');
      } else {
        setActiveSubTab('workspace');
      }
    };
    window.addEventListener('popstate', handleLocationChange);
    // Initial check
    handleLocationChange();
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const changeSubTab = (tab: 'queue' | 'workspace') => {
    setActiveSubTab(tab);
    const newPath = tab === 'queue' ? '/nurse/queue' : '/nurse/workspace';
    window.history.pushState(null, '', newPath);
  };

  const unacknowledgedCount = entries.filter(e => !e.acknowledgedByNurseId).length;

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Voice recording timer hook
  useEffect(() => {
    if (isRecording) {
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds(s => s + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    onSendMessage(msgText);
    setMsgText('');
  };

  const handleStartRecord = () => {
    setIsRecording(true);
  };

  const handleStopRecord = () => {
    setIsRecording(false);
    const duration = recordSeconds > 0 ? recordSeconds : 4;
    
    // Append simulated nurse voice response
    const replies = [
      "Hi Joanna, I reviewed the symptom log. Please monitor Clara's fluid intake. I'm scheduling a brief video check-in for 11:30 AM.",
      "Hello, I examined the skin rash photo. It looks like a mild irritation, possibly from the new laundry soap. Stop using it and let's check again tonight.",
      "Good morning, Joanna. The medication double dose is indeed an emergency. Please head to the nearest clinic right away, I have alerted the duty team."
    ];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];

    onSendMessage(`[Nurse Voice Response] ${randomReply}`, 'voice', `Nurse Voice Reply (${duration}s)`, duration);
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-in text-left">
      
      {/* Portal Hero Banner */}
      <section className="bg-primary text-white p-5 rounded-3xl border border-primary-container shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-sans text-xs bg-white/20 text-white font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Clinical Console — Secure ePA Link
          </span>
          <h2 className="font-serif text-2xl font-bold mt-2">Nurse Portal — Sarah Meyer, RN</h2>
          <p className="font-sans text-xs text-white/80 mt-1">Partner Agency: Berlin Pflegedienst Nord-West</p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-center">
          <div className="bg-white/10 p-2.5 rounded-2xl flex items-center gap-2">
            <Award className="text-alert-amber" size={20} />
            <div className="text-right">
              <p className="font-sans text-[9px] text-white/70 uppercase">Roster Status</p>
              <p className="font-sans text-xs font-bold text-white">Licensed & Vetted</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-sans text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer active:scale-95"
          >
            Sign Out
          </button>
        </div>
      </section>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-outline-variant/35 gap-6 pt-2">
        <button
          onClick={() => changeSubTab('queue')}
          className={`pb-3 font-sans text-sm font-bold transition-all cursor-pointer relative ${
            activeSubTab === 'queue' ? 'text-primary' : 'text-outline hover:text-primary'
          }`}
        >
          Priority Care Queue
          {activeSubTab === 'queue' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
          )}
        </button>
        <button
          onClick={() => changeSubTab('workspace')}
          className={`pb-3 font-sans text-sm font-bold transition-all cursor-pointer relative ${
            activeSubTab === 'workspace' ? 'text-primary' : 'text-outline hover:text-primary'
          }`}
        >
          Patient Care Workspace
          {activeSubTab === 'workspace' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
          )}
        </button>
      </div>

      {activeSubTab === 'queue' ? (
        <SmartQueue 
          lang={lang}
          onSelectFamily={(familyId) => {
            setSelectedFamily(familyId);
            changeSubTab('workspace');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Hand: Active Queue */}
        <section className="lg:col-span-1 space-y-4">
          <h3 className="font-sans text-xs font-bold text-on-surface-variant uppercase tracking-wider px-1">
            Active Care Queue
          </h3>

          <div className="space-y-2">
            {/* Joanna Johnes family row */}
            <button
              onClick={() => setSelectedFamily('johnes_family')}
              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer block relative ${
                selectedFamily === 'johnes_family'
                  ? 'bg-surface-container-high border-primary/40 shadow-sm'
                  : 'bg-surface-container-low hover:bg-surface-container-high border-outline-variant/20'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-sans text-sm font-bold text-primary">Johnes Family</h4>
                  <p className="font-sans text-xs text-on-surface-variant mt-0.5">Caregiver: Joanna Johnes</p>
                  <p className="font-sans text-[10px] text-primary/80 font-bold mt-1 bg-primary/5 px-2 py-0.5 rounded-md inline-block">
                    Patient: Clara Johnes (78)
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-alert-amber-dark flex items-center gap-1">
                    <Clock size={10} />
                    SLA Active (2h)
                  </span>

                  {unacknowledgedCount > 0 ? (
                    <span className="bg-alert-amber-dark text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                      {unacknowledgedCount} New Logs
                    </span>
                  ) : (
                    <span className="bg-monitor-moss/10 text-monitor-moss text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Up to date
                    </span>
                  )}
                </div>
              </div>
            </button>

            {/* Other static mock family for roster demo */}
            <div className="w-full text-left p-4 rounded-2xl bg-surface-container-low/40 border border-outline-variant/10 opacity-55">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-sans text-sm font-bold text-primary">Miller Family</h4>
                  <p className="font-sans text-xs text-on-surface-variant mt-0.5">Caregiver: Robert Miller</p>
                  <p className="font-sans text-[10px] text-outline mt-1">Patient: Heinrich Miller (82)</p>
                </div>
                <span className="bg-monitor-moss/10 text-monitor-moss text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Up to date
                </span>
              </div>
            </div>
          </div>

          {/* Real-time Patient Profile Alerts */}
          <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/25 space-y-3">
            <div className="flex items-center justify-between border-b border-outline-variant/15 pb-2">
              <h4 className="font-sans text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                Real-time Clinical Alerts
              </h4>
              <span className="bg-red-600/10 text-red-700 text-[10px] font-black px-2 py-0.5 rounded-full">
                {notifications.length} Active
              </span>
            </div>

            {notifications.length === 0 ? (
              <p className="font-sans text-xs text-outline italic text-center py-4">
                No active patient profile edits or file updates.
              </p>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {notifications.map((notif) => (
                  <div key={notif.id} className="p-3 bg-surface rounded-xl border border-outline-variant/10 text-xs text-left relative group shadow-2xs hover:border-red-600/20 transition-all">
                    <button
                      onClick={() => onClearNotification(notif.id)}
                      className="absolute right-2 top-2 text-outline hover:text-red-600 font-bold text-xs p-0.5 cursor-pointer"
                      title="Clear alert"
                    >
                      <Check size={12} strokeWidth={3} />
                    </button>
                    <p className="font-sans font-bold text-primary flex items-center gap-1.5">
                      <span>{notif.patientName}</span>
                      <span className="font-normal text-[10px] text-outline">• {notif.timestamp}</span>
                    </p>
                    <p className="font-sans text-[11px] text-on-surface-variant mt-1 leading-relaxed pr-4 font-medium">
                      {notif.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Hand: Action Workspace */}
        <section className="lg:col-span-2 space-y-6">
          
          {/* Requirement 1B: Continuity Tracker Family Detail Header */}
          <ContinuityTracker
            assignedAt="2026-01-22T08:00:00Z"
            nurseName="Nurse Sarah Meyer"
            variant="nurse_portal_header"
          />

          {/* Requirement 2: Nurse Confidence Indicator Status Selector & History */}
          <NurseConfidenceSelector
            familyId="johnes_family"
            assignedNurseId="sarah_nurse"
            nurseId="sarah_nurse"
            nurseName="Nurse Sarah Meyer"
            nurseRole="nurse"
          />

          {/* Requirement 6: Nurse Portal Caregiver Engagement & Milestones Summary */}
          <NurseMilestonesSummary
            familyId="johnes_family"
            familyCreatedAt="2026-01-22T08:00:00Z"
            careLogs={entries}
            triageSessions={[]}
            weeklySummaryCount={1}
            familyMemberCount={2}
            checklistStreakDays={7}
          />

          {/* Timeline and Acknowledge Block with Private Nurse Notes Search & Filters */}
          <div className="bg-surface-container-lowest p-5 rounded-3xl border border-outline-variant/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/20 pb-3">
              <div>
                <h3 className="font-sans text-base font-bold text-primary flex items-center gap-2">
                  <span>Review Patient Care Logs</span>
                  <span className="text-xs bg-[#2F4F4F]/10 text-[#2F4F4F] font-bold px-2.5 py-0.5 rounded-full">
                    {filteredEntries.length} total
                  </span>
                </h3>
                <p className="font-sans text-xs text-on-surface-variant">Review family entries and record private clinical observations</p>
              </div>

              {/* Requirement 2: "Add note" button opens form */}
              <button
                type="button"
                onClick={handleOpenAddNote}
                className="bg-[#2F4F4F] hover:bg-[#253f3f] text-white font-bold text-xs px-4 py-2.5 rounded-2xl flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer self-start sm:self-center"
              >
                <Plus size={16} strokeWidth={2.5} />
                <span>Add Note</span>
              </button>
            </div>

            {/* Requirement 5: Search & Filter bar */}
            <div className="bg-surface-container-low p-3 rounded-2xl border border-outline-variant/15 space-y-2.5">
              <div className="flex flex-col md:flex-row gap-2.5 items-center">
                {/* Search input */}
                <div className="relative flex-1 w-full">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search note text or caregiver..."
                    className="w-full bg-surface border border-outline-variant/40 rounded-xl pl-9 pr-3 py-1.5 font-sans text-xs text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-primary cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Date Range Picker */}
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value as any)}
                  className="w-full md:w-auto bg-surface border border-outline-variant/40 rounded-xl px-3 py-1.5 font-sans text-xs text-primary font-bold focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="all">📅 All dates</option>
                  <option value="today">Today</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                </select>
              </div>

              {/* Filter pills: Visibility & Category */}
              <div className="flex flex-wrap gap-2 items-center text-xs">
                <span className="font-sans text-[10px] font-bold uppercase tracking-wider text-outline flex items-center gap-1">
                  <Filter size={10} /> Filters:
                </span>

                {/* Visibility Filter Dropdown */}
                <select
                  value={visibilityFilter}
                  onChange={(e) => setVisibilityFilter(e.target.value as any)}
                  className="bg-surface border border-outline-variant/30 rounded-lg px-2.5 py-1 font-sans text-[11px] text-primary font-bold focus:outline-none"
                >
                  <option value="all">All Notes (Visible + Staff)</option>
                  <option value="nurse_only">🔒 Staff Only</option>
                  <option value="family_visible">👁️ Family Visible</option>
                </select>

                {/* Category Filter Dropdown */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as any)}
                  className="bg-surface border border-outline-variant/30 rounded-lg px-2.5 py-1 font-sans text-[11px] text-primary font-bold focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  <option value="observation">Observation</option>
                  <option value="follow_up">Follow-up needed</option>
                  <option value="education_needed">Education needed</option>
                  <option value="family_dynamic">Family dynamic</option>
                </select>

                {(visibilityFilter !== 'all' || categoryFilter !== 'all' || searchQuery || dateRange !== 'all') && (
                  <button
                    onClick={() => {
                      setVisibilityFilter('all');
                      setCategoryFilter('all');
                      setSearchQuery('');
                      setDateRange('all');
                    }}
                    className="text-[10px] text-red-600 font-bold hover:underline cursor-pointer ml-auto"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            {/* Care Log Timeline */}
            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredEntries.length === 0 ? (
                <div className="text-center py-8 text-outline text-xs space-y-1">
                  <p className="font-bold">No care log entries found matching selected filters.</p>
                  <p className="text-[10px]">Try adjusting your search keywords or visibility filter.</p>
                </div>
              ) : (
                filteredEntries.map((entry) => {
                  const categoryKey = entry.nurse_note_type ?? entry.nurseNoteType;
                  const categoryMeta = categoryKey ? CATEGORY_DEFINITIONS[categoryKey] : null;

                  return (
                    <div 
                      key={entry.id} 
                      className={`p-4 rounded-2xl border flex flex-col md:flex-row md:items-start justify-between gap-5 text-left shadow-2xs transition-colors ${
                        entry.visibility === 'nurse_only'
                          ? 'bg-[#3F6E68]/5 border-[#3F6E68]/30'
                          : 'bg-background border-outline-variant/15 hover:border-primary/10'
                      }`}
                    >
                      <div className="flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[9px] bg-surface-container px-2.5 py-0.5 rounded-full text-on-surface-variant font-bold">
                            {entry.createdAt}
                          </span>

                          {/* Requirement 2: Nurse-only entries have a "Staff only" badge in Slate Teal #3F6E68 */}
                          {entry.visibility === 'nurse_only' && (
                            <span className="bg-[#3F6E68] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                              <Lock size={10} />
                              Staff only
                            </span>
                          )}

                          {/* Category Badge */}
                          {categoryMeta && (
                            <span className="bg-[#7FAAA2]/20 text-[#2F4F4F] text-[10px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 border border-[#7FAAA2]/30">
                              <Tag size={10} className="text-[#7FAAA2]" />
                              {categoryMeta.label}
                            </span>
                          )}

                          {entry.urgent && (
                            <span className="bg-red-500 text-white text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-xs animate-pulse">
                              Urgent Triage Log
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <h4 className="font-sans text-xs font-bold text-primary">{entry.title}</h4>
                          
                          {/* Option to Edit Nurse Note */}
                          {entry.caregiverId === 'sarah_nurse' && (
                            <button
                              type="button"
                              onClick={() => handleOpenEditNote(entry)}
                              className="text-outline hover:text-[#2F4F4F] p-1 rounded-md hover:bg-surface transition-colors cursor-pointer"
                              title="Edit nurse note"
                            >
                              <Edit2 size={12} />
                            </button>
                          )}
                        </div>

                        <p className="font-sans text-[11px] text-on-surface-variant leading-relaxed">
                          {entry.content}
                        </p>

                        <div className="font-sans text-[10px] text-outline pt-1">
                          Author: <span className="font-bold text-primary">{entry.caregiverName}</span>
                        </div>
                      </div>

                      {/* Acknowledge Action Panel for Caregiver-logged entries */}
                      {entry.caregiverId !== 'sarah_nurse' && (!entry.acknowledgedByNurseId ? (
                        <div className="w-full md:w-64 flex flex-col gap-2.5 bg-surface-container-low p-3 rounded-2xl border border-outline-variant/15 flex-shrink-0">
                          <div className="space-y-1">
                            <label className="font-sans text-[10px] font-bold text-on-surface-variant block uppercase tracking-wider">
                              {lang === 'en' ? 'Clinical Assessment' : 'Klinische Einschätzung'}
                            </label>
                            <select
                              value={reviewAssessments[entry.id] || 'looks_okay'}
                              onChange={(e) => setReviewAssessments(prev => ({ ...prev, [entry.id]: e.target.value as any }))}
                              className="w-full bg-surface border border-outline-variant/40 rounded-xl px-2.5 py-1.5 font-sans text-xs text-primary font-bold focus:outline-none focus:ring-1 focus:ring-primary"
                            >
                              <option value="looks_okay">🟢 {lang === 'en' ? 'Looks okay' : 'Sieht gut aus'}</option>
                              <option value="monitor_closely">🟡 {lang === 'en' ? 'Monitor closely' : 'Genau beobachten'}</option>
                              <option value="please_contact">🔴 {lang === 'en' ? 'Please contact me' : 'Bitte kontaktieren'}</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="font-sans text-[10px] font-bold text-on-surface-variant block uppercase tracking-wider flex justify-between">
                              <span>{lang === 'en' ? 'Review Note (Optional)' : 'Pflegehinweis (Optional)'}</span>
                              <span className="text-[9px] font-normal text-outline">
                                {280 - (reviewNotes[entry.id] || '').length}
                              </span>
                            </label>
                            <textarea
                              value={reviewNotes[entry.id] || ''}
                              maxLength={280}
                              onChange={(e) => setReviewNotes(prev => ({ ...prev, [entry.id]: e.target.value }))}
                              placeholder={lang === 'en' ? 'Write guidance notes... (max 280 chars)' : 'Pflegehinweise schreiben... (max. 280 Zeichen)'}
                              className="w-full bg-surface border border-outline-variant/40 rounded-xl px-2.5 py-1.5 font-sans text-[11px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary h-14 resize-none"
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="font-sans text-[9px] text-[#7FAAA2] font-semibold max-w-[130px] leading-normal" title="This is a care guidance signal, not a medical diagnosis.">
                              ℹ️ {lang === 'en' ? 'Guidance signal, not diagnosis' : 'Pflegesignal, keine Diagnose'}
                            </span>
                            <button
                              onClick={() => onAcknowledgeEntry(
                                entry.id, 
                                reviewAssessments[entry.id] || 'looks_okay', 
                                reviewNotes[entry.id] || ''
                              )}
                              className="bg-primary hover:bg-primary-container text-white text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 active:scale-95 transition-all cursor-pointer shadow-sm"
                            >
                              <Check size={11} strokeWidth={3} />
                              {lang === 'en' ? 'Confirm' : 'Bestätigen'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-end gap-1.5 text-right flex-shrink-0 self-start">
                          <div className="flex items-center gap-1 text-monitor-moss text-xs font-bold">
                            <CheckCircle size={14} className="fill-current text-monitor-moss" />
                            <span>{lang === 'en' ? 'Reviewed' : 'Geprüft'}</span>
                          </div>
                          <div className="space-y-1 text-right">
                            <p className="font-sans text-[10px] text-on-surface-variant font-semibold">
                              Signal: <span className="font-extrabold capitalize text-primary">{entry.assessmentIndicator?.replace('_', ' ') || 'Looks okay'}</span>
                            </p>
                            {entry.nurseNote && (
                              <p className="font-sans text-[10px] text-outline italic max-w-[180px] truncate" title={entry.nurseNote}>
                                "{entry.nurseNote}"
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Secure Chat Module */}
          <div className="bg-surface-container-lowest p-5 rounded-3xl border border-outline-variant/30 space-y-4">
            <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-3">
              <MessageSquare className="text-primary" size={20} />
              <div>
                <h3 className="font-sans text-base font-bold text-primary">Family Media Chat</h3>
                <p className="font-sans text-xs text-on-surface-variant">Listen to voices, view photos, files & reply</p>
              </div>
            </div>

            {/* Live Message Log */}
            <div className="h-[280px] overflow-y-auto space-y-4 p-4 bg-background rounded-2xl border border-outline-variant/10">
              {messages.map((m) => {
                const isNurse = m.senderRole === 'nurse';
                
                return (
                  <div 
                    key={m.id} 
                    className={`flex flex-col ${isNurse ? 'items-end' : 'items-start'}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs shadow-2xs text-left ${
                        m.triageVerdict
                          ? 'w-full bg-surface-container border-2 border-primary/20 rounded-xl'
                          : isNurse 
                            ? 'bg-primary text-white rounded-tr-none' 
                            : 'bg-surface-container-high text-on-surface rounded-tl-none'
                      }`}
                    >
                      {m.triageVerdict ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 font-bold text-primary border-b border-outline-variant/10 pb-1.5">
                            <Sparkles size={14} className="text-alert-amber animate-pulse" />
                            <span>AI Triage Diagnosis Flag ({m.triageVerdict})</span>
                          </div>
                          <p className="font-sans text-xs text-on-surface-variant italic">
                            {m.triageExplanation}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          
                          {/* Media attachments inside Nurse Console */}
                          {m.attachmentType === 'photo' && (
                            <div className="p-2.5 bg-black/5 border border-outline-variant/25 rounded-xl flex flex-col gap-2">
                              <div className="flex items-center gap-3">
                                <ImageIcon className="text-primary" size={20} />
                                <div>
                                  <p className="font-sans text-xs font-bold text-primary">Joanna Attached Photo</p>
                                  <p className="font-mono text-[10px] text-on-surface-variant">{m.attachmentName}</p>
                                </div>
                              </div>
                              {m.attachmentUrl && (
                                <a 
                                  href={m.attachmentUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="mt-1 block max-w-xs overflow-hidden rounded-lg border border-outline-variant/30 hover:opacity-90 transition-opacity"
                                >
                                  <img src={m.attachmentUrl} alt={m.attachmentName} className="w-full max-h-40 object-cover" />
                                </a>
                              )}
                            </div>
                          )}

                          {m.attachmentType === 'file' && (
                            <div className="p-2.5 bg-black/5 border border-outline-variant/25 rounded-xl flex flex-col gap-2">
                              <div className="flex items-center gap-3">
                                <FileText className="text-primary" size={20} />
                                <div>
                                  <p className="font-sans text-xs font-bold text-primary">Joanna Attached Document</p>
                                  <p className="font-mono text-[10px] text-on-surface-variant">{m.attachmentName}</p>
                                </div>
                              </div>
                              {m.attachmentUrl && (
                                <a 
                                  href={m.attachmentUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="mt-1 text-primary hover:underline font-sans text-xs font-bold flex items-center gap-1.5 self-start bg-primary/5 hover:bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/10"
                                >
                                  Open/View Clinical Document
                                </a>
                              )}
                            </div>
                          )}

                          {m.attachmentType === 'voice' && (
                            <div className="p-2.5 bg-black/5 border border-outline-variant/25 rounded-xl flex flex-col gap-2">
                              <div className="flex items-center gap-3">
                                <Mic className="text-primary" size={20} />
                                <div>
                                  <p className="font-sans text-xs font-bold text-primary">Play Caregiver Audio ({m.voiceDuration || 5}s)</p>
                                  <p className="font-sans text-[10px] text-on-surface-variant italic">Transcribed: "{m.content}"</p>
                                </div>
                              </div>
                              {m.attachmentUrl ? (
                                <audio src={m.attachmentUrl} controls className="w-full h-8 mt-1 accent-primary" />
                              ) : (
                                <p className="font-sans text-[10px] text-red-600/70 italic">Audio source unavailable.</p>
                              )}
                            </div>
                          )}

                          {!m.attachmentType && <p className="font-sans leading-relaxed">{m.content}</p>}

                        </div>
                      )}

                      <p className="font-mono text-[8px] opacity-70 mt-1 text-right">{m.senderName} • {m.createdAt}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Recording Audio Row Overlay */}
            {isRecording && (
              <div className="p-3 bg-primary/5 border border-primary/25 rounded-xl flex items-center justify-between animate-pulse">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping" />
                  <span className="font-sans text-xs font-bold text-primary">Recording Voice Reply... (0:{recordSeconds < 10 ? `0${recordSeconds}` : recordSeconds})</span>
                </div>
                <button
                  type="button"
                  onClick={handleStopRecord}
                  className="px-3.5 py-1.5 bg-red-600 text-white rounded-xl font-bold font-sans text-xs cursor-pointer active:scale-95"
                >
                  Stop & Send Voice
                </button>
              </div>
            )}

            {/* Input fields */}
            {!isRecording && (
              <form onSubmit={handleSendText} className="flex gap-2">
                {/* Voice reply button */}
                <button
                  type="button"
                  onClick={handleStartRecord}
                  title="Reply by Voice message"
                  className="w-10 h-10 rounded-xl bg-surface border border-outline-variant/40 flex items-center justify-center text-primary hover:bg-surface-container active:scale-90 transition-all cursor-pointer flex-shrink-0"
                >
                  <Mic size={18} />
                </button>

                <input 
                  type="text" 
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Type your clinical response to Joanna..."
                  className="flex-grow bg-surface border border-outline-variant/40 rounded-xl px-3.5 py-2 font-sans text-xs text-on-surface focus:outline-none"
                />
                <button 
                  type="submit"
                  className="bg-primary hover:bg-primary-container text-white px-4 py-2 rounded-xl font-bold font-sans text-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer flex-shrink-0"
                >
                  Send
                  <Send size={12} className="rotate-45" />
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
      )}

      {/* Requirement 2: Private Nurse Note Modal Dialog */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-lg rounded-3xl border border-outline-variant/30 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#2F4F4F]/10 flex items-center justify-center text-[#2F4F4F]">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="font-sans text-base font-bold text-[#2F4F4F]">
                    {editingEntryId ? 'Edit Private Nurse Note' : 'Add Private Nurse Note'}
                  </h3>
                  <p className="font-sans text-xs text-on-surface-variant">
                    Record clinical observations, follow-ups, and family dynamics
                  </p>
                </div>
              </div>
              
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-outline hover:text-primary transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveNoteSubmit} className="space-y-4">
              
              {/* Category Dropdown */}
              <div className="space-y-1.5">
                <label className="font-sans text-xs font-bold text-[#2F4F4F] flex items-center gap-1">
                  <Tag size={13} className="text-[#7FAAA2]" />
                  Note Category
                </label>
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value as NurseNoteCategory)}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3 py-2.5 font-sans text-xs font-bold text-[#2F4F4F] focus:outline-none focus:ring-2 focus:ring-[#2F4F4F]/30"
                >
                  <option value="observation">Observation</option>
                  <option value="follow_up">Follow-up needed</option>
                  <option value="education_needed">Education needed</option>
                  <option value="family_dynamic">Family dynamic</option>
                </select>

                {/* Requirement 3: Category definitions helper text */}
                <div className="p-2.5 bg-[#7FAAA2]/10 rounded-xl border border-[#7FAAA2]/25 text-[11px] text-[#2F4F4F] italic leading-relaxed flex items-start gap-1.5">
                  <span className="text-base leading-none">💡</span>
                  <span>{CATEGORY_DEFINITIONS[noteCategory].helperText}</span>
                </div>
              </div>

              {/* Title (Optional) */}
              <div className="space-y-1">
                <label className="font-sans text-xs font-bold text-[#2F4F4F] block">
                  Note Title (Optional)
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder={`e.g. ${CATEGORY_DEFINITIONS[noteCategory].label} - July 22`}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3 py-2 font-sans text-xs text-primary focus:outline-none focus:ring-2 focus:ring-[#2F4F4F]/30"
                />
              </div>

              {/* Text Area (max 500 chars) */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="font-sans text-xs font-bold text-[#2F4F4F] block">
                    Note Details (Max 500 characters) <span className="text-red-500">*</span>
                  </label>
                  <span className="font-mono text-[10px] text-outline">
                    {500 - noteContent.length} left
                  </span>
                </div>
                <textarea
                  required
                  maxLength={500}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Enter detailed clinical observation or family guidance note..."
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl p-3 font-sans text-xs text-primary focus:outline-none focus:ring-2 focus:ring-[#2F4F4F]/30 h-28 resize-none"
                />
              </div>

              {/* Requirement 2: Visibility Toggle ("Visible to family" default OFF / "Staff only") */}
              <div className="p-3.5 bg-surface-container-low rounded-2xl border border-outline-variant/20 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-sans text-xs font-bold text-[#2F4F4F]">Visible to family</span>
                    {visibleToFamily ? (
                      <span className="bg-[#2F4F4F]/15 text-[#2F4F4F] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Eye size={10} /> Family Visible
                      </span>
                    ) : (
                      <span className="bg-[#3F6E68] text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Lock size={10} /> Staff only
                      </span>
                    )}
                  </div>
                  <p className="font-sans text-[10px] text-on-surface-variant">
                    {visibleToFamily
                      ? 'This note WILL be displayed on caregiver mobile devices.'
                      : 'Default OFF: Confidential clinical note strictly hidden from caregivers.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setVisibleToFamily(!visibleToFamily)}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer flex-shrink-0 ${
                    visibleToFamily ? 'bg-[#2F4F4F]' : 'bg-outline-variant/60'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform absolute top-0.5 ${
                      visibleToFamily ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Save button (Deep Teal fill #2F4F4F, 56px height) */}
              <button
                type="submit"
                disabled={!noteContent.trim()}
                className="w-full h-[56px] min-h-[56px] bg-[#2F4F4F] hover:bg-[#253f3f] disabled:opacity-50 text-white font-sans text-base font-bold rounded-2xl flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all cursor-pointer mt-2"
              >
                <Check size={20} strokeWidth={2.5} />
                <span>{editingEntryId ? 'Update Nurse Note' : 'Save Private Nurse Note'}</span>
              </button>

            </form>
          </div>
        </div>
      )}

      {/* Compliance / Regulatory Guardrail banner */}
      <footer className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/20 flex gap-2.5 items-start">
        <FolderLock className="text-primary flex-shrink-0 mt-0.5" size={18} />
        <p className="font-sans text-[11px] text-on-surface-variant italic leading-relaxed">
          <strong>Security Notice:</strong> Patient data is protected. All interactions, reads, and logs are tracked in compliance with GDPR Art. 9. Any prescription recommendation or clinical diagnosis is strictly prohibited. Provide care support and guidance only.
        </p>
      </footer>
    </div>
  );
}
