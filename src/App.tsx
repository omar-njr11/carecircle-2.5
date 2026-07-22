import React, { useState, useEffect } from 'react';
import { 
  Menu,
  Home, 
  History, 
  Users, 
  Settings, 
  LogOut,
  Stethoscope,
  Check,
  ListTodo,
  Trophy,
  User
} from 'lucide-react';
import { 
  CareLogEntry, 
  Message, 
  MedicationReminder, 
  FamilyMember, 
  CareProfile,
  CareChecklistTemplate,
  CareChecklistCompletion
} from './types';
import { createDefaultChecklistTemplates } from './data/defaultChecklists';
import { recalculateAllSmartReminders } from './utils/medicationSmartEngine';
import Login from './components/Login';
import HomeDashboard from './components/HomeDashboard';
import SymptomTriage from './components/SymptomTriage';
import CareLog from './components/CareLog';
import PatientProfile from './components/PatientProfile';
import FamilySharing from './components/FamilySharing';
import NursePortal from './components/NursePortal';
import ExportReport from './components/ExportReport';
import SettingsTab from './components/SettingsTab';
import DailyCareChecklist from './components/DailyCareChecklist';
import NurseWorkloadDashboard from './components/NurseWorkloadDashboard';
import NurseProfile from './components/NurseProfile';
import CareJourneyView, { MilestoneCelebrationModal } from './components/CareJourneyView';
import UserProfile from './components/UserProfile';
import { CareCircleLogo, translations } from './lib/constants';

// Initial Mock Seed Data
const initialProfile: CareProfile = {
  patientId: 'patient_1',
  familyId: 'johnes_family',
  patientName: 'Clara Johnes',
  patientAge: 78,
  chronicConditions: ['Mild-to-Moderate Dementia', 'Hypertension (Stable)', 'Osteoarthritis'],
  allergies: ['Penicillin', 'Sulfa Drugs'],
  medications: [
    { name: 'Donepezil', dose: '5mg', frequency: 'Once daily (morning)' },
    { name: 'Amlodipine', dose: '5mg', frequency: 'Once daily (evening)' },
    { name: 'Calcium + D3', dose: '600mg', frequency: 'Once daily' }
  ],
  medicalFiles: [
    { id: 'f_1', name: 'Brain MRI Scan - Neurologist Berlin.pdf', date: '14.01.2026', type: 'MRI Scan' },
    { id: 'f_2', name: 'Thyroid Blood Panel Results.pdf', date: '05.05.2026', type: 'Lab Report' },
    { id: 'f_3', name: 'GP Cardiology Discharger Letter.pdf', date: '22.06.2026', type: 'Clinical Letter' }
  ]
};

const initialRemindersRaw: MedicationReminder[] = [
  { 
    id: 'rem_1', 
    familyId: 'johnes_family', 
    medName: 'Donepezil', 
    dose: '5mg', 
    timeOfDay: '08:15', 
    status: 'due',
    contextNote: 'Mom usually takes this after breakfast',
    active: true
  },
  { 
    id: 'rem_2', 
    familyId: 'johnes_family', 
    medName: 'Amlodipine', 
    dose: '5mg', 
    timeOfDay: '19:00', 
    status: 'upcoming',
    contextNote: 'Mom usually takes this with evening dinner',
    active: true
  }
];

// Helper to generate 14 days of realistic historical medication log entries
const generateSeedMedicationLogs = (): CareLogEntry[] => {
  const logs: CareLogEntry[] = [];
  const now = new Date();

  for (let i = 1; i <= 12; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(8, 15, 0, 0); // 08:15 AM
    logs.push({
      id: `log_seed_med_${i}`,
      familyId: 'johnes_family',
      caregiverId: 'joanna_user',
      caregiverName: 'Joanna (Primary)',
      entryType: 'medication',
      title: 'Medication: Donepezil',
      content: 'Donepezil 5mg taken',
      createdAt: d.toISOString()
    });
  }

  for (let i = 1; i <= 8; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(19, 0, 0, 0); // 19:00 PM
    logs.push({
      id: `log_seed_aml_${i}`,
      familyId: 'johnes_family',
      caregiverId: 'joanna_user',
      caregiverName: 'Joanna (Primary)',
      entryType: 'medication',
      title: 'Medication: Amlodipine',
      content: 'Amlodipine 5mg taken',
      createdAt: d.toISOString()
    });
  }

  return logs;
};

const initialLogs: CareLogEntry[] = [
  ...generateSeedMedicationLogs(),
  {
    id: 'log_1',
    familyId: 'johnes_family',
    caregiverId: 'joanna_user',
    caregiverName: 'Joanna (Primary)',
    entryType: 'routine',
    title: 'Morning Routine Complete',
    content: 'Mom woke up in a pleasant mood. Assisted her with light stretching and walking to the dining table. Vital signs recorded as stable.',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    acknowledgedByNurseId: 'sarah_nurse',
    acknowledgedAt: '08:45 AM'
  },
  {
    id: 'log_2',
    familyId: 'johnes_family',
    caregiverId: 'joanna_user',
    caregiverName: 'Joanna (Primary)',
    entryType: 'symptom',
    title: 'Mild Disorientation observed',
    content: 'Mom had a brief moment of disorientation asking if her sister Clara was visiting today. Resolved after gentle redirection and some sips of water.',
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    urgent: true
  }
];

const initialReminders: MedicationReminder[] = recalculateAllSmartReminders(initialRemindersRaw, initialLogs);

const initialMessages: Message[] = [
  {
    id: 'msg_1',
    familyId: 'johnes_family',
    senderId: 'joanna_user',
    senderName: 'Joanna',
    senderRole: 'caregiver',
    content: 'Hi Sarah, mom had a stable sleep last night but woke up a bit groggy.',
    createdAt: 'Today, 08:35 AM'
  },
  {
    id: 'msg_2',
    familyId: 'johnes_family',
    senderId: 'sarah_nurse',
    senderName: 'Sarah',
    senderRole: 'nurse',
    content: 'Good morning Joanna. That is good to hear. Keep an eye on her hydration this morning, as dehydration is a very common trigger for morning fatigue or confusion in older adults.',
    createdAt: 'Today, 08:45 AM',
    readAt: 'Today, 08:47 AM'
  }
];

const initialFamily: FamilyMember[] = [
  { id: 'fam_1', name: 'Joanna Johnes', relationship: 'Daughter (Primary)', email: 'joanna@carecircle.com', role: 'primary', status: 'active' },
  { id: 'fam_2', name: 'David Johnes', relationship: 'Son (Sibling)', email: 'david@carecircle.com', role: 'secondary', status: 'active' },
  { id: 'fam_3', name: 'Clara Miller', relationship: 'Sister (Aunt)', email: 'clara@carecircle.com', role: 'secondary', status: 'invited' }
];

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string>('');

  // Preference Settings States
  const [lang, setLang] = useState<'en' | 'de'>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Navigation / Views states
  const [currentViewMode, setCurrentViewMode] = useState<'caregiver' | 'nurse_portal' | 'workload_dashboard'>('caregiver');
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isTriaging, setIsTriaging] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showProfile, setShowProfile] = useState<boolean>(false);

  // App-wide Mock Data States with Multi-Patient Support
  const [profiles, setProfiles] = useState<CareProfile[]>([
    { ...initialProfile, patientId: 'patient_1' },
    {
      familyId: 'johnes_family',
      patientId: 'patient_2',
      patientName: 'Heinrich Johnes',
      patientAge: 82,
      patientAvatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQq0nK8pP74D4T4M9H9N9P9Q9R9S9T9U9V9W9X9Y9Z',
      chronicConditions: ['Type 2 Diabetes (Stable)', 'Mild Heart Failure (NYHA Class I)'],
      allergies: ['Aspirin', 'Iodine Contrast'],
      medications: [
        { name: 'Metformin', dose: '1000mg', frequency: 'Twice daily with meals' },
        { name: 'Ramipril', dose: '2.5mg', frequency: 'Once daily (evening)' }
      ],
      medicalFiles: []
    }
  ]);
  const [activePatientId, setActivePatientId] = useState<string>('patient_1');
  const careProfile = profiles.find(p => p.patientId === activePatientId) || profiles[0];

  const [reminders, setReminders] = useState<MedicationReminder[]>(initialReminders);
  const [careLogs, setCareLogs] = useState<CareLogEntry[]>(initialLogs);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(initialFamily);

  // Daily Care Checklist State & Persistence
  const [checklistTemplates, setChecklistTemplates] = useState<CareChecklistTemplate[]>(() => {
    const saved = localStorage.getItem('carecircle_checklist_templates');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return createDefaultChecklistTemplates('johnes_family');
  });

  const [checklistCompletions, setChecklistCompletions] = useState<CareChecklistCompletion[]>(() => {
    const saved = localStorage.getItem('carecircle_checklist_completions');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('carecircle_checklist_templates', JSON.stringify(checklistTemplates));
  }, [checklistTemplates]);

  useEffect(() => {
    localStorage.setItem('carecircle_checklist_completions', JSON.stringify(checklistCompletions));
  }, [checklistCompletions]);

  // Real-time Nurse Notifications State
  const [nurseNotifications, setNurseNotifications] = useState<any[]>([
    {
      id: 'n_1',
      patientId: 'patient_1',
      patientName: 'Clara Johnes',
      message: 'Caregiver connected. Active care circle is live.',
      timestamp: 'Today, 08:30 AM',
      read: false
    }
  ]);

  const t = translations[lang];

  // Helper: Trigger notification to assigned nurse
  const notifyNurse = (messageText: string) => {
    const newNotif = {
      id: `notif_${Date.now()}`,
      patientId: careProfile.patientId,
      patientName: careProfile.patientName,
      message: messageText,
      timestamp: 'Today, ' + new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNurseNotifications(prev => [newNotif, ...prev]);
  };

  // Apply dark/light theme classes to document root
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Synchronize initial URL path to direct nurse portal routing or checklist path
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith('/partner') || path.startsWith('/ops')) {
      setCurrentViewMode('workload_dashboard');
      setIsLoggedIn(true);
      setActiveTab('workload_dashboard');
    } else if (path.startsWith('/nurse')) {
      // Auto-log in as Nurse Sarah for a frictionless developer/user experience!
      setUserEmail('sarah.meyer@berlin-care.de');
      setCurrentViewMode('nurse_portal');
      setIsLoggedIn(true);
      setActiveTab('nurse_portal');
    } else if (path.includes('/nurse-profile') || path.includes('/app/nurse-profile')) {
      setCurrentViewMode('caregiver');
      setIsLoggedIn(true);
      setActiveTab('nurse_profile');
    } else if (path.includes('/checklist')) {
      setActiveTab('checklist');
    }
  }, []);

  // Handler: Handle login event
  const handleLogin = (role: 'caregiver' | 'nurse_portal' | 'workload_dashboard', email: string) => {
    setUserEmail(email);
    setCurrentViewMode(role);
    setIsLoggedIn(true);
    // Route to appropriate initial screen
    if (role === 'nurse_portal') {
      setActiveTab('nurse_portal');
    } else if (role === 'workload_dashboard') {
      setActiveTab('workload_dashboard');
    } else {
      setActiveTab('home');
    }
  };

  // Handler: Handle logout event
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail('');
    setIsTriaging(false);
    setIsExporting(false);
    setShowProfile(false);
  };

  // Handler: Caregiver logs medication alert
  const handleTakeMedication = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, status: 'done', loggedAt: '11:15 AM' } : r));
    
    // Auto-create log entry of type 'medication'
    const targetRem = reminders.find(r => r.id === id);
    if (targetRem) {
      const newEntry: CareLogEntry = {
        id: `log_med_${Date.now()}`,
        familyId: 'johnes_family',
        caregiverId: 'joanna_user',
        caregiverName: 'Joanna (Primary)',
        entryType: 'medication',
        title: lang === 'en' ? `Logged Medication: ${targetRem.medName}` : `Medikament protokolliert: ${targetRem.medName}`,
        content: lang === 'en' 
          ? `Administered daily scheduled dose of ${targetRem.medName} (${targetRem.dose}) to Clara Johnes. Swallowed successfully with water.`
          : `Tägliche geplante Dosis von ${targetRem.medName} (${targetRem.dose}) an Clara Johnes verabreicht. Erfolgreich mit Wasser eingenommen.`,
        createdAt: 'Today, ' + new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' })
      };
      setCareLogs(prev => [newEntry, ...prev]);
    }
  };

  // Handler: Caregiver manual log activity
  const handleAddCareLogEntry = (
    type: 'medication' | 'mood' | 'symptom' | 'appointment' | 'routine', 
    title: string, 
    content: string, 
    urgent: boolean
  ) => {
    const newEntry: CareLogEntry = {
      id: `log_custom_${Date.now()}`,
      familyId: 'johnes_family',
      caregiverId: 'joanna_user',
      caregiverName: 'Joanna (Primary)',
      entryType: type,
      title: title,
      content: content,
      createdAt: 'Today, ' + new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' }),
      urgent: urgent
    };
    setCareLogs(prev => [newEntry, ...prev]);
  };

  // Handler: Nurse acknowledges caregiver care log
  const handleAcknowledgeEntry = (
    id: string, 
    assessmentIndicator?: 'looks_okay' | 'monitor_closely' | 'please_contact',
    nurseNote?: string
  ) => {
    setCareLogs(prev => prev.map(log => {
      if (log.id === id) {
        return {
          ...log,
          acknowledgedByNurseId: 'sarah_nurse',
          acknowledgedAt: 'Today, ' + new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' }),
          nurseName: 'Sarah Meyer, RN',
          nursePhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
          assessmentIndicator: assessmentIndicator || 'looks_okay',
          nurseNote: nurseNote
        };
      }
      return log;
    }));

    // Write the acknowledgement as an AuditLogEntry with action='NURSE_ACKNOWLEDGED'
    const savedAuditLogs = localStorage.getItem('carecircle_audit_logs');
    let currentLogs = [];
    if (savedAuditLogs) {
      try {
        currentLogs = JSON.parse(savedAuditLogs);
      } catch (e) {}
    }
    const targetEntry = careLogs.find(l => l.id === id);
    const newAuditLog = {
      id: `audit_${Date.now()}`,
      familyId: targetEntry?.familyId || 'johnes_family',
      action: 'NURSE_ACKNOWLEDGED',
      description: `Nurse Sarah reviewed log entry "${targetEntry?.title || 'Care Log'}" and set signal to [${assessmentIndicator || 'looks_okay'}]. Note: ${nurseNote || 'None'}.`,
      timestamp: new Date().toLocaleString(),
      nurseName: 'Sarah Meyer, RN',
      assessmentIndicator: assessmentIndicator || 'looks_okay'
    };
    currentLogs.unshift(newAuditLog);
    localStorage.setItem('carecircle_audit_logs', JSON.stringify(currentLogs));
  };

  // Handler: Save or edit private nurse note and record audit log entry
  const handleSaveNurseNote = (entry: CareLogEntry, auditLog: any) => {
    setCareLogs(prev => {
      const existingIdx = prev.findIndex(e => e.id === entry.id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = entry;
        return updated;
      }
      return [entry, ...prev];
    });

    const savedAuditLogs = localStorage.getItem('carecircle_audit_logs');
    let currentLogs = [];
    if (savedAuditLogs) {
      try {
        currentLogs = JSON.parse(savedAuditLogs);
      } catch (e) {}
    }
    currentLogs.unshift(auditLog);
    localStorage.setItem('carecircle_audit_logs', JSON.stringify(currentLogs));
  };

  // Handler: Send direct chat message with full attachment and triage compatibility
  const handleSendMessage = (
    text: string, 
    attachmentType?: 'photo' | 'file' | 'voice', 
    attachmentName?: string,
    voiceDuration?: number,
    triageVerdict?: 'MONITOR' | 'CALL_NURSE' | 'ER',
    triageExplanation?: string
  ) => {
    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      familyId: 'johnes_family',
      senderId: currentViewMode === 'caregiver' ? 'joanna_user' : 'sarah_nurse',
      senderName: currentViewMode === 'caregiver' ? 'Joanna' : 'Nurse Sarah',
      senderRole: currentViewMode === 'caregiver' ? 'caregiver' : 'nurse',
      content: text,
      createdAt: new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' }),
      attachmentType,
      attachmentName,
      voiceDuration,
      triageVerdict,
      triageExplanation
    };
    setMessages(prev => [...prev, newMsg]);

    // Integrate direct logging into Care logs for urgent symptoms or clinical assets!
    if (currentViewMode === 'caregiver' && !triageVerdict) {
      const lower = text.toLowerCase();
      const isUrgent = lower.includes('pain') || lower.includes('fall') || lower.includes('fever') || lower.includes('headache') || lower.includes('confusion') || lower.includes('sturz') || lower.includes('schmerz');
      
      if (isUrgent || attachmentType) {
        const titleText = attachmentType 
          ? (lang === 'en' ? `Symptom Attachment: ${attachmentType}` : `Symptom-Anhang: ${attachmentType}`)
          : (lang === 'en' ? `Symptom: ${text.substring(0, 30)}...` : `Symptom: ${text.substring(0, 30)}...`);

        const newEntry: CareLogEntry = {
          id: `log_symptom_${Date.now()}`,
          familyId: 'johnes_family',
          caregiverId: 'joanna_user',
          caregiverName: 'Joanna (Primary)',
          entryType: 'symptom',
          title: titleText,
          content: text,
          createdAt: 'Today, ' + new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' }),
          urgent: isUrgent
        };
        setCareLogs(prev => [newEntry, ...prev]);
      }
    }
  };

  // Handler: Invite sibling
  const handleInviteMember = (name: string, email: string, relationship: string) => {
    const newMember: FamilyMember = {
      id: `fam_${Date.now()}`,
      name: name,
      email: email,
      relationship: `${relationship} (${t.invited})`,
      role: 'secondary',
      status: 'invited'
    };
    setFamilyMembers(prev => [...prev, newMember]);
  };

  // Handler: Update an existing patient profile
  const handleUpdateProfile = (updated: CareProfile) => {
    let changeMsg = `Edited medical details for ${updated.patientName}`;
    const old = profiles.find(p => p.patientId === updated.patientId);
    if (old) {
      if (old.patientName !== updated.patientName) {
        changeMsg = `Patient name changed from ${old.patientName} to ${updated.patientName}.`;
      } else if ((old.medicalFiles?.length || 0) !== (updated.medicalFiles?.length || 0)) {
        const addedFile = updated.medicalFiles?.[0];
        changeMsg = `Uploaded document: "${addedFile?.name || 'New file'}" (${addedFile?.type || 'General Document'})`;
      } else if (old.chronicConditions.length !== updated.chronicConditions.length) {
        changeMsg = `Medical history & conditions updated for ${updated.patientName}`;
      } else if (old.allergies.length !== updated.allergies.length) {
        changeMsg = `Allergy entries modified for ${updated.patientName}`;
      }
    }
    setProfiles(prev => prev.map(p => p.patientId === updated.patientId ? updated : p));
    notifyNurse(changeMsg);
  };

  // Handler: Add a brand new patient profile
  const handleAddPatientProfile = (newProfile: CareProfile) => {
    setProfiles(prev => [...prev, newProfile]);
    setActivePatientId(newProfile.patientId);
    
    // Add custom seed reminder for the new patient to prevent blank screens
    const newRem: MedicationReminder = {
      id: `rem_${Date.now()}`,
      familyId: 'johnes_family',
      medName: 'Multivitamin',
      dose: '1 tab',
      timeOfDay: 'Morning',
      status: 'due'
    };
    setReminders(prev => [newRem, ...prev]);

    // Send immediate alert notification to nurse console
    const newNotif = {
      id: `notif_${Date.now()}`,
      patientId: newProfile.patientId,
      patientName: newProfile.patientName,
      message: `Created new patient profile: ${newProfile.patientName}`,
      timestamp: 'Today, ' + new Date().toLocaleTimeString(lang === 'en' ? 'en-US' : 'de-DE', { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNurseNotifications(prev => [newNotif, ...prev]);
  };

  // Handler: Add new medication reminder
  const handleAddReminder = (reminder: Omit<MedicationReminder, 'id' | 'familyId' | 'status'>) => {
    const newReminder: MedicationReminder = {
      ...reminder,
      id: `rem_${Date.now()}`,
      familyId: 'johnes_family',
      status: 'due'
    };
    setReminders(prev => [newReminder, ...prev]);

    // Sync medicine list on care profile
    const updatedMeds = [...careProfile.medications, { name: reminder.medName, dose: reminder.dose, frequency: reminder.timeOfDay }];
    const updatedProfile = { ...careProfile, medications: updatedMeds };
    setProfiles(prev => prev.map(p => p.patientId === careProfile.patientId ? updatedProfile : p));

    notifyNurse(`Added medication reminder: ${reminder.medName} (${reminder.dose})`);
  };

  // Text computed for active seen badge
  const unacknowledgedLogs = careLogs.filter(e => !e.acknowledgedByNurseId);
  const lastSeenText = unacknowledgedLogs.length > 0 
    ? (lang === 'en' 
        ? `Last seen by Nurse Sarah 10m ago • ${unacknowledgedLogs.length} updates pending`
        : `Zuletzt online Schwester Sarah vor 10m • ${unacknowledgedLogs.length} offen`)
    : (lang === 'en'
        ? `Last seen by Nurse Sarah 10m ago • All logs acknowledged`
        : `Zuletzt online Schwester Sarah vor 10m • Alle geprüft`);

  // Unauthenticated Flow
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background text-on-surface flex flex-col items-center justify-center">
        <Login onLogin={handleLogin} lang={lang} />
      </div>
    );
  }

  // Authenticated Flow: Standalone Nurse Workload Dashboard
  if (currentViewMode === 'workload_dashboard') {
    return (
      <NurseWorkloadDashboard
        careLogs={careLogs}
        messages={messages}
        lang={lang}
        onLogout={handleLogout}
      />
    );
  }

  // Authenticated Flow: Standalone Nurse Dashboard Web Page (Bypasses the Mobile Wrapper)
  if (currentViewMode === 'nurse_portal') {
    return (
      <div className="min-h-screen w-full bg-surface-container-lowest text-on-surface select-none antialiased flex flex-col">
        <NursePortal 
          entries={careLogs} 
          onAcknowledgeEntry={handleAcknowledgeEntry}
          onSaveNurseNote={handleSaveNurseNote}
          messages={messages}
          onSendMessage={handleSendMessage}
          onLogout={handleLogout}
          notifications={nurseNotifications}
          onClearNotification={(id) => setNurseNotifications(prev => prev.filter(n => n.id !== id))}
          lang={lang}
        />
      </div>
    );
  }

  // Authenticated Flow: Sleek Caregiver Mobile Application Layout
  return (
    <div className="min-h-screen bg-background text-on-surface font-sans flex flex-col items-center select-none antialiased">
      
      {/* Sleek Mobile Device Wrapper */}
      <div className="w-full max-w-lg min-h-screen flex flex-col bg-surface shadow-2xl relative border-x border-outline-variant/10">
        
        {/* Top AppBar */}
        {currentViewMode === 'caregiver' && !isTriaging && !isExporting && (
          <header className="fixed top-0 w-full max-w-lg z-40 flex items-center justify-between px-6 h-14 bg-surface/90 backdrop-blur-md border-b border-outline-variant/10">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  if (activeTab === 'settings') {
                    setActiveTab('home');
                  } else {
                    setActiveTab('settings');
                    setIsTriaging(false);
                  }
                }}
                className="text-primary hover:text-primary-container p-1 rounded-full hover:bg-surface-container-high transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
                title="App Settings"
              >
                <Menu size={22} />
              </button>
              <h1 className="font-sans text-xl font-black text-primary tracking-tight flex items-center gap-1.5">
                <CareCircleLogo className="w-6 h-6 text-primary" />
                {t.appName}
              </h1>
            </div>
            
            {/* Top-right spacer for balance since duplicate profile was removed */}
            <div className="w-9 h-9"></div>
          </header>
        )}

        {/* Content Area with Top Header offset */}
        <main className={`flex-grow px-6 pt-6 pb-28 ${currentViewMode === 'caregiver' && !isTriaging && !isExporting ? 'mt-14' : ''}`}>
          
          {/* Simulated EHR Export Sheet Overlay */}
          {isExporting ? (
            <ExportReport 
              onClose={() => setIsExporting(false)} 
              careProfile={careProfile} 
              entries={careLogs}
              lang={lang}
            />
          ) : isTriaging ? (
            /* Symptom Triage Assessment View Mode - Unified Chat and Triage Media Room */
            <SymptomTriage 
              onBackToHome={() => setIsTriaging(false)}
              messages={messages}
              onSendMessage={handleSendMessage}
              lang={lang}
              theme={theme}
              onTriggerExport={() => setIsExporting(true)}
            />
          ) : (
            /* Caregiver Tab Navigation routing */
            <>
              {activeTab === 'home' && (
                <HomeDashboard 
                  onStartTriage={() => setIsTriaging(true)}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                  reminders={reminders}
                  onUpdateReminders={setReminders}
                  onTakeMedication={handleTakeMedication}
                  lastSeenText={lastSeenText}
                  lang={lang}
                  careLogs={careLogs}
                  onAddCareLogEntry={(entry) => setCareLogs(prev => [entry, ...prev])}
                />
              )}

              {activeTab === 'checklist' && (
                <DailyCareChecklist 
                  familyId="johnes_family"
                  caregiverId="joanna_user"
                  caregiverName="Joanna (Primary)"
                  templates={checklistTemplates}
                  onUpdateTemplates={setChecklistTemplates}
                  completions={checklistCompletions}
                  onUpdateCompletions={setChecklistCompletions}
                  onAddCareLogEntry={(entry) => setCareLogs(prev => [entry, ...prev])}
                  onRemoveCareLogEntry={(logId) => setCareLogs(prev => prev.filter(l => l.id !== logId))}
                  onNavigateToCareLog={() => setActiveTab('log')}
                  lang={lang}
                />
              )}

              {activeTab === 'log' && (
                <CareLog 
                  entries={careLogs} 
                  onAddEntry={handleAddCareLogEntry}
                  onTriggerExport={() => setIsExporting(true)}
                  lang={lang}
                />
              )}

              {activeTab === 'family' && (
                <FamilySharing 
                  members={familyMembers}
                  onInviteMember={handleInviteMember}
                  careProfile={careProfile}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsTab 
                  lang={lang}
                  setLang={setLang}
                  theme={theme}
                  setTheme={setTheme}
                  onLogout={handleLogout}
                />
              )}

              {(activeTab === 'profile' || activeTab === 'nurse_profile' || activeTab === 'journey') && (
                <UserProfile 
                  onBackToHome={() => setActiveTab('home')}
                  messages={messages}
                  onSendMessage={(text) => handleSendMessage(text)}
                  careLogs={careLogs}
                  triageSessions={[]}
                  familyMembers={familyMembers}
                  onTriggerExport={() => setIsExporting(true)}
                  lang={lang}
                  onToggleLang={() => setLang(l => l === 'en' ? 'de' : 'en')}
                />
              )}
            </>
          )}

          {/* Requirement 4: Milestone Celebration Modal */}
          {currentViewMode === 'caregiver' && !isTriaging && (
            <MilestoneCelebrationModal
              familyId="johnes_family"
              familyCreatedAt="2026-01-22T08:00:00Z"
              careLogs={careLogs}
              triageSessions={[]}
              weeklySummaryCount={1}
              familyMemberCount={familyMembers.length}
              checklistStreakDays={7}
              onNavigateToJourney={() => setActiveTab('profile')}
            />
          )}
        </main>

        {/* Patient Profile Overlay Drawer */}
        {showProfile && (
          <PatientProfile 
            onClose={() => setShowProfile(false)}
            profiles={profiles}
            activePatientId={activePatientId}
            onSetActivePatientId={setActivePatientId}
            onAddPatientProfile={handleAddPatientProfile}
            onUpdateProfile={handleUpdateProfile}
            onAddReminder={handleAddReminder}
            lang={lang}
          />
        )}

        {/* Fixed Bottom Navigation Bar for Caregiver Mode */}
        {currentViewMode === 'caregiver' && !isTriaging && !isExporting && (
          <nav className="fixed bottom-0 w-full max-w-lg z-40 flex justify-around items-center px-4 py-3 bg-surface/95 backdrop-blur-md rounded-t-3xl shadow-lg border-t border-outline-variant/15">
            {/* Active Patient Circle Avatar Photo (Bottom-Left) */}
            <button 
              onClick={() => setShowProfile(true)}
              className="flex flex-col items-center justify-center transition-all duration-200 cursor-pointer text-outline hover:text-primary active:scale-95"
              title={lang === 'en' ? 'Patient Profile & Files' : 'Patientenakte & Dateien'}
            >
              <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#2F4F4F]/35 hover:border-[#2F4F4F] transition-all shadow-inner bg-surface-container-high">
                <img 
                  className="w-full h-full object-cover animate-pulse-subtle" 
                  src={careProfile.patientAvatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuBPN52kn35YyMyWcsoOHmZS6zXYRPmfxTo06ZDbcBitsODhQgdhxjV86sleckPw8zPb-P1nH58WTSjciz7qFkFM_O5caC46xEe4gDGAuCIrRl_BwfOhNYVAUN_wqZuAcR_avoFu72onv7txJFo_bGOwi5H-X63HgJp14RSvLEYg4FDw2nn_JBT_yYnOcoVQN76-anDcNvnIzc27FzYFevuDAQB_4IjZl1u4GtSFvIG-ny4ELyrTgSUOdzh3us3bsyJ2jlUgueLKqA"}
                  alt={careProfile.patientName} 
                />
              </div>
              <span className="font-sans text-[10px] font-bold text-[#2F4F4F] max-w-[56px] truncate mt-0.5">
                {careProfile.patientName.split(' ')[0]}
              </span>
            </button>

            {/* Home Tab */}
            <button 
              onClick={() => {
                setActiveTab('home');
                setIsTriaging(false);
              }}
              className={`flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                activeTab === 'home' 
                  ? 'bg-[#2F4F4F]/10 text-[#2F4F4F] font-bold px-3.5 py-1.5 rounded-2xl' 
                  : 'text-outline hover:text-[#2F4F4F] p-2'
              }`}
            >
              <Home size={18} className={activeTab === 'home' ? 'fill-current text-[#2F4F4F]' : ''} />
              <span className="font-sans text-[10px] mt-0.5">{t.home || 'Home'}</span>
            </button>

            {/* Checklist Tab */}
            <button 
              onClick={() => {
                setActiveTab('checklist');
                setIsTriaging(false);
              }}
              className={`flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                activeTab === 'checklist' 
                  ? 'bg-[#2F4F4F]/10 text-[#2F4F4F] font-bold px-3.5 py-1.5 rounded-2xl' 
                  : 'text-outline hover:text-[#2F4F4F] p-2'
              }`}
            >
              <ListTodo size={18} />
              <span className="font-sans text-[10px] mt-0.5">{lang === 'de' ? 'Checkliste' : 'Checklist'}</span>
            </button>

            {/* Care Log Tab */}
            <button 
              onClick={() => {
                setActiveTab('log');
                setIsTriaging(false);
              }}
              className={`flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                activeTab === 'log' 
                  ? 'bg-[#2F4F4F]/10 text-[#2F4F4F] font-bold px-3.5 py-1.5 rounded-2xl' 
                  : 'text-outline hover:text-[#2F4F4F] p-2'
              }`}
            >
              <History size={18} />
              <span className="font-sans text-[10px] mt-0.5">{t.careLog}</span>
            </button>

            {/* Family Tab */}
            <button 
              onClick={() => {
                setActiveTab('family');
                setIsTriaging(false);
              }}
              className={`flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                activeTab === 'family' 
                  ? 'bg-[#2F4F4F]/10 text-[#2F4F4F] font-bold px-3.5 py-1.5 rounded-2xl' 
                  : 'text-outline hover:text-[#2F4F4F] p-2'
              }`}
            >
              <Users size={18} />
              <span className="font-sans text-[10px] mt-0.5">{t.family}</span>
            </button>

            {/* Profile Tab */}
            <button 
              onClick={() => {
                setActiveTab('profile');
                setIsTriaging(false);
              }}
              className={`flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                activeTab === 'profile' || activeTab === 'nurse_profile' || activeTab === 'journey'
                  ? 'bg-[#2F4F4F]/10 text-[#2F4F4F] font-bold px-3.5 py-1.5 rounded-2xl' 
                  : 'text-outline hover:text-[#2F4F4F] p-2'
              }`}
            >
              <User size={18} />
              <span className="font-sans text-[10px] mt-0.5">{lang === 'de' ? 'Profil' : 'Profile'}</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
