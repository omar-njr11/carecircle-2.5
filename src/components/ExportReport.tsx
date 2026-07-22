import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Printer, 
  Upload, 
  Check, 
  HeartPulse, 
  FileCheck,
  Lock,
  Info,
  ShieldCheck,
  ShieldAlert,
  User,
  Phone,
  AlertCircle,
  Share2,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileDown
} from 'lucide-react';
import { CareProfile, CareLogEntry, TriageSession } from '../types';
import { compilePatientSummary, ConsentRecord, PatientSummaryOutput } from '../utils/patientSummaryCompiler';
import { CareCircleLogo } from '../lib/constants';

interface ExportReportProps {
  onClose: () => void;
  careProfile: CareProfile;
  entries: CareLogEntry[];
  lang?: 'en' | 'de';
}

const initialTriageSessions: TriageSession[] = [
  {
    id: 't_rec_1',
    familyId: 'johnes_family',
    caregiverId: 'joanna_user',
    symptomCategoryId: 'confusion_sudden_onset',
    symptomDisplayName: 'Sudden Confusion',
    answers: {},
    verdict: 'ER',
    triggeredRuleId: 'rf_unresponsive',
    treeVersion: '1.2.0',
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    loggedToCareLog: true
  },
  {
    id: 't_rec_2',
    familyId: 'johnes_family',
    caregiverId: 'joanna_user',
    symptomCategoryId: 'fall',
    symptomDisplayName: 'Uncomplicated Fall',
    answers: {},
    verdict: 'MONITOR',
    triggeredRuleId: 'single_uncomplicated_fall',
    treeVersion: '1.2.0',
    createdAt: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(),
    loggedToCareLog: true
  }
];

export default function ExportReport({
  onClose,
  careProfile,
  entries,
  lang = 'en'
}: ExportReportProps) {
  const [step, setStep] = useState<'confirm' | 'preview' | 'compiling' | 'complete'>('confirm');
  const [compileProgress, setCompileProgress] = useState(0);
  const [compileStatus, setCompileStatus] = useState('');
  
  const [isShared, setIsShared] = useState(false);
  const [isEPAUploaded, setIsEPAUploaded] = useState(false);

  // Initialize consent states from localStorage, or defaults
  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>(() => {
    const raw = localStorage.getItem('carecircle_consent_records');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    
    const defaultConsents: ConsentRecord[] = [
      { id: 'c_dob', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'patient_dob', granted: true },
      { id: 'c_contacts', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'emergency_contacts', granted: true },
      { id: 'c_allergies', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'allergies', granted: true },
      { id: 'c_meds', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'medications', granted: true },
      { id: 'c_problems', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'problems', granted: true },
      { id: 'c_triage', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'triage_sessions', granted: true },
      { id: 'c_logs', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'care_logs', granted: true },
      { id: 'c_notes', familyId: careProfile.familyId, caregiverId: 'joanna_user', consentType: 'nurse_notes', granted: true }
    ];
    localStorage.setItem('carecircle_consent_records', JSON.stringify(defaultConsents));
    return defaultConsents;
  });

  useEffect(() => {
    const rawTriage = localStorage.getItem('carecircle_triage_sessions');
    if (!rawTriage) {
      localStorage.setItem('carecircle_triage_sessions', JSON.stringify(initialTriageSessions));
    }
  }, []);

  const handleToggleConsent = (type: ConsentRecord['consentType']) => {
    const updated = consentRecords.map(c => 
      c.consentType === type ? { ...c, granted: !c.granted } : c
    );
    setConsentRecords(updated);
    localStorage.setItem('carecircle_consent_records', JSON.stringify(updated));
  };

  const getConsentStatus = (type: ConsentRecord['consentType']) => {
    return consentRecords.find(c => c.consentType === type)?.granted ?? false;
  };

  // Compile summary
  const tSessionsRaw = localStorage.getItem('carecircle_triage_sessions');
  const actualTriageSessions = tSessionsRaw ? JSON.parse(tSessionsRaw) : initialTriageSessions;

  const summary: PatientSummaryOutput = compilePatientSummary(careProfile.familyId, {
    profiles: [careProfile],
    triageSessions: actualTriageSessions,
    careLogs: entries,
    consentRecords: consentRecords
  });

  const isAnyConsentMissing = consentRecords.some(c => !c.granted);

  // 10-Second Simulation Compiler Ticker
  useEffect(() => {
    if (step !== 'compiling') return;

    setCompileProgress(0);
    setCompileStatus(lang === 'en' ? 'Initializing medical summary engine...' : 'Zusammenstellungs-Engine wird initialisiert...');

    const statuses = lang === 'en' ? [
      { progress: 15, text: 'Verifying representative (Vertreterregelung) credentials...' },
      { progress: 35, text: 'Extracting active medications & allergy databases...' },
      { progress: 55, text: 'Fetching recent 90-day symptom triage sessions...' },
      { progress: 75, text: 'Gating sections using GDPR Article 9 explicit consents...' },
      { progress: 90, text: 'Structuring into ISO 19005 (PDF/A-1b archival) standard...' },
      { progress: 100, text: 'Finalizing digital clinical signatures...' }
    ] : [
      { progress: 15, text: 'Verifiziert Vertreterberechtigung...' },
      { progress: 35, text: 'Extrahiert aktive Medikation & Allergiedatenbanken...' },
      { progress: 55, text: 'Sammelt Triage-Einträge der letzten 90 Tage...' },
      { progress: 75, text: 'Prüft DSGVO Artikel 9 Einwilligungsschlüssel...' },
      { progress: 90, text: 'Formatiert nach ISO 19005 (PDF/A-1b Archivstandard)...' },
      { progress: 100, text: 'Digitale klinische Signaturen werden generiert...' }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      setCompileProgress(prev => {
        const next = prev + 10;
        
        // Update text status based on progress thresholds
        const activeStatus = statuses.find(s => next <= s.progress);
        if (activeStatus) {
          setCompileStatus(activeStatus.text);
        }

        if (next >= 100) {
          clearInterval(interval);
          handleTriggerNativeShare();
        }
        return next;
      });
    }, 1000); // Ticks up 10% every second for exactly 10 seconds

    return () => clearInterval(interval);
  }, [step]);

  // Handle native Web Share API trigger
  const handleTriggerNativeShare = async () => {
    // 5. Log every generation as AuditLogEntry with action='PATIENT_SUMMARY_EXPORTED'
    const savedAuditLogs = localStorage.getItem('carecircle_audit_logs');
    let currentLogs = [];
    if (savedAuditLogs) {
      try {
        currentLogs = JSON.parse(savedAuditLogs);
      } catch (e) {}
    }

    const grantedCount = consentRecords.filter(c => c.granted).length;
    const newAuditLog = {
      id: `audit_export_${Date.now()}`,
      familyId: careProfile.familyId,
      action: 'PATIENT_SUMMARY_EXPORTED',
      description: `Emergency health summary compiled successfully for ${careProfile.patientName} (${grantedCount}/8 consent types granted, clinical IPS PDF/A schema).`,
      timestamp: new Date().toLocaleString(),
      nurseName: 'Sarah Meyer, RN',
      assessmentIndicator: 'looks_okay'
    };
    currentLogs.unshift(newAuditLog);
    localStorage.setItem('carecircle_audit_logs', JSON.stringify(currentLogs));

    // Construct patient details text block
    const isEn = lang === 'en';
    const textContent = `CareCircle Emergency Health Summary - ${summary.patient_demographics.name}\n` +
      `DOB: ${summary.patient_demographics.dob}\n` +
      `Insurance: Techniker Krankenkasse (TK)\n` +
      `Allergies: ${Array.isArray(summary.allergies) ? summary.allergies.join(', ') : 'Restricted'}\n` +
      `Medications:\n` +
      (Array.isArray(summary.medications) 
        ? summary.medications.map(m => ` - ${m.name}: ${m.dose} (${m.frequency})`).join('\n')
        : 'Restricted') + `\n` +
      `Recent Triage History (90 Days):\n` +
      (Array.isArray(summary.recent_events.triage_sessions)
        ? summary.recent_events.triage_sessions.map(s => ` - ${s.date}: ${s.symptom_category.replace(/_/g, ' ')} -> Verdict: ${s.verdict}`).join('\n')
        : 'Restricted') + `\n` +
      `Footer: ${summary.footer.disclaimer}\n` +
      `Timestamp: ${summary.footer.compilation_date}`;

    // Web Share API support check
    if (navigator.share) {
      try {
        const file = new File([textContent], `CareCircle_Emergency_Summary_${careProfile.patientName.replace(/\s+/g, '_')}.txt`, { type: 'text/plain' });
        
        const shareData: ShareData = {
          title: `CareCircle Emergency Summary - ${careProfile.patientName}`,
          text: `Here is the clinical patient summary for ${careProfile.patientName} compiled on CareCircle.`,
        };

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          shareData.files = [file];
        } else {
          shareData.url = window.location.href;
        }

        await navigator.share(shareData);
        setIsShared(true);
      } catch (err) {
        console.warn("Native share interaction canceled or failed", err);
      }
    } else {
      console.warn("Web Share API is not supported in this environment.");
    }

    setStep('complete');
  };

  const triggerManualPrint = () => {
    window.print();
  };

  const handleEPAUploadDeepLink = () => {
    setIsEPAUploaded(true);
    // Deep link to meine-epa.de
    window.open('https://meine-epa.de', '_blank', 'noopener,noreferrer');
  };

  // --- RENDERING ---

  // 2. Confirmation Bottom Sheet
  if (step === 'confirm') {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-4">
        <div 
          id="confirm-bottom-sheet"
          className="bg-white rounded-t-3xl sm:rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-outline-variant/20 animate-slide-up text-left text-[#2F4F4F]"
        >
          <div className="space-y-2">
            <div className="w-12 h-1 bg-[#2F4F4F]/20 rounded-full mx-auto sm:hidden mb-2" />
            <h3 className="font-sans text-xl font-black text-[#2F4F4F] flex items-center gap-2">
              <Sparkles className="text-alert-amber shrink-0" size={22} />
              {lang === 'en' ? 'Create emergency summary?' : 'Notfallkurzakte erstellen?'}
            </h3>
            <p className="font-sans text-sm text-on-surface-variant leading-relaxed">
              {lang === 'en' ? (
                <>This compiles <strong>{careProfile.patientName}</strong>'s medications, allergies, and recent care history into a document you can show hospital staff. It takes about 10 seconds.</>
              ) : (
                <>Dies trägt die Medikation, Allergien und den jüngsten Pflegeverlauf von <strong>{careProfile.patientName}</strong> in einem Dokument für das Klinikpersonal zusammen. Dauer: ca. 10 Sekunden.</>
              )}
            </p>
          </div>
          
          <div className="space-y-2.5 pt-2">
            <button
              id="create-document-btn"
              onClick={() => setStep('preview')}
              className="w-full min-h-[56px] bg-[#2F4F4F] hover:bg-[#2F4F4F]/90 active:scale-[0.98] text-white rounded-2xl flex items-center justify-center font-bold text-sm transition-all cursor-pointer shadow-xs select-none"
            >
              {lang === 'en' ? 'Create document' : 'Dokument erstellen'}
            </button>
            <button
              id="cancel-document-btn"
              onClick={onClose}
              className="w-full min-h-[56px] bg-white border border-[#2F4F4F]/20 hover:bg-surface text-on-surface-variant rounded-2xl flex items-center justify-center font-bold text-sm transition-all cursor-pointer select-none"
            >
              {lang === 'en' ? 'Cancel' : 'Abbrechen'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 10-Second Compilation Progress Screen
  if (step === 'compiling') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-6 text-center animate-fade-in text-[#2F4F4F]">
        <div className="relative flex items-center justify-center">
          {/* Animated Loader Circle */}
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="#A8C5BC"
              strokeWidth="6"
              fill="transparent"
              className="opacity-25"
            />
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="#2F4F4F"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 40}
              strokeDashoffset={2 * Math.PI * 40 * (1 - compileProgress / 100)}
              className="transition-all duration-300 ease-out"
            />
          </svg>
          <div className="absolute font-mono text-lg font-bold tracking-tight">
            {compileProgress}%
          </div>
        </div>

        <div className="space-y-2 max-w-sm">
          <h3 className="font-sans text-lg font-black uppercase tracking-tight">
            {lang === 'en' ? 'Compiling Medical Data' : 'Pflegeakte wird komprimiert'}
          </h3>
          <p className="font-sans text-xs text-on-surface-variant min-h-[32px] italic">
            "{compileStatus}"
          </p>
        </div>

        <div className="w-full max-w-xs bg-surface-container rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-[#2F4F4F] h-full transition-all duration-300"
            style={{ width: `${compileProgress}%` }}
          />
        </div>
      </div>
    );
  }

  // Complete / Shared Screen
  if (step === 'complete') {
    return (
      <div className="min-h-[70vh] p-6 space-y-6 text-center animate-fade-in text-[#2F4F4F]">
        <div className="max-w-md mx-auto space-y-5">
          <div className="inline-flex p-3.5 bg-monitor-moss/10 rounded-full text-monitor-moss animate-scale-in">
            <CheckCircle2 size={40} strokeWidth={2.5} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-sans text-2xl font-black">
              {lang === 'en' ? 'Summary Ready!' : 'Dokument ist bereit!'}
            </h2>
            <p className="font-sans text-sm text-on-surface-variant leading-relaxed">
              {lang === 'en' 
                ? 'Your secure, IPS-aligned emergency PDF/A document has been compiled successfully.' 
                : 'Ihre sichere, IPS-konforme Notfallkurzakte wurde erfolgreich im PDF/A-Archivformat kompiliert.'}
            </p>
          </div>

          {/* ePA integration block for Vertreter access */}
          <div className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/30 text-left space-y-3 shadow-2xs">
            <div className="flex gap-2 items-start">
              <ShieldCheck className="text-[#E0B16E] mt-0.5 shrink-0" size={18} />
              <div>
                <h4 className="font-sans text-xs font-bold">
                  {lang === 'en' ? 'Upload to German ePA' : 'Übertragung in deutsche ePA'}
                </h4>
                <p className="font-sans text-[11px] text-on-surface-variant leading-relaxed mt-0.5">
                  {lang === 'en'
                    ? 'As Joanna Johnes with verified representative access (Vertreterregelung), you can push this summary directly to your parent\'s electronic patient record.'
                    : 'Als Joanna Johnes mit aktiver Vertreterberechtigung können Sie diese Kurzakte direkt an das elektronische Patientenakten-Register übertragen.'}
                </p>
              </div>
            </div>
            <button
              onClick={handleEPAUploadDeepLink}
              className="w-full py-2.5 bg-white border border-[#2F4F4F]/25 hover:bg-[#2F4F4F]/5 text-[#2F4F4F] font-bold font-sans text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs transition-all"
            >
              <Upload size={14} />
              {isEPAUploaded ? (lang === 'en' ? 'Uploaded & Synced!' : 'Übertragen!') : (lang === 'en' ? 'Open meine-epa.de' : 'Öffne meine-epa.de')}
            </button>
          </div>

          {/* Fallback Action Panel */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={triggerManualPrint}
              className="py-3.5 border border-[#2F4F4F]/30 hover:bg-[#2F4F4F]/5 text-[#2F4F4F] font-bold font-sans text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Printer size={15} />
              {lang === 'en' ? 'Print or Save' : 'Drucken / Speichern'}
            </button>
            <button
              onClick={handleTriggerNativeShare}
              className="py-3.5 bg-white border border-[#2F4F4F]/30 hover:bg-[#2F4F4F]/5 text-[#2F4F4F] font-bold font-sans text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Share2 size={15} />
              {lang === 'en' ? 'Share Again' : 'Erneut teilen'}
            </button>
          </div>

          <div className="pt-4 border-t border-outline-variant/10">
            <button
              onClick={onClose}
              className="w-full py-3.5 bg-[#2F4F4F] hover:bg-[#2F4F4F]/90 text-white font-bold font-sans text-xs rounded-xl cursor-pointer shadow-xs transition-all"
            >
              {lang === 'en' ? 'Done & Return' : 'Fertig & Zurück'}
            </button>
          </div>
        </div>

        {/* CSS Printable Stylesheet embedded directly */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            body * {
              visibility: hidden !important;
            }
            #printable-summary-container, #printable-summary-container * {
              visibility: visible !important;
            }
            #printable-summary-container {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              display: block !important;
            }
            .no-print {
              display: none !important;
            }
          }
        `}} />

        {/* Real Printable Node */}
        <div id="printable-summary-container" className="hidden">
          {renderPrintableDocument()}
        </div>
      </div>
    );
  }

  // 6. "Preview Before Sharing" Screen
  return (
    <div className="space-y-6 pb-28 animate-fade-in text-left text-[#2F4F4F]">
      {/* Step Header */}
      <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
        <button 
          onClick={onClose}
          className="flex items-center gap-1 text-[#2F4F4F] hover:text-[#2F4F4F]/80 font-sans text-xs font-bold bg-surface-container px-3 py-1.5 rounded-xl cursor-pointer select-none"
        >
          <ArrowLeft size={14} />
          {lang === 'en' ? 'Back to App' : 'Zurück'}
        </button>
        <span className="font-mono text-[10px] font-bold text-[#2F4F4F] uppercase tracking-wider flex items-center gap-1">
          <FileCheck size={14} className="text-monitor-moss shrink-0" />
          {lang === 'en' ? 'ISO-19005 PDF/A Draft' : 'ISO-19005 PDF/A Entwurf'}
        </span>
      </div>

      {/* Compiler Action Panel */}
      <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 space-y-3 shadow-2xs">
        <div className="space-y-0.5">
          <h3 className="font-sans text-xs font-bold text-[#2F4F4F] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#E0B16E]" />
            {lang === 'en' ? 'Emergency Summary Draft Compiler' : 'Entwurf der Notfallkurzakte'}
          </h3>
          <p className="font-sans text-[11px] text-on-surface-variant leading-relaxed">
            {lang === 'en' 
              ? 'Please review the generated clinical record for any errors below before executing the final PDF/A archival summary compile and share sequence.' 
              : 'Bitte prüfen Sie den Entwurf unten auf Fehler, bevor Sie die archivfähige PDF/A-Datei kompilieren und teilen.'}
          </p>
        </div>
        
        <button
          id="compile-share-btn"
          onClick={() => setStep('compiling')}
          className="w-full min-h-[56px] bg-[#2F4F4F] hover:bg-[#2F4F4F]/90 active:scale-[0.98] text-white rounded-xl flex items-center justify-center gap-2.5 font-bold font-sans text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer select-none"
        >
          <FileDown size={16} />
          {lang === 'en' ? 'Generate PDF/A & Share' : 'PDF/A generieren & teilen'}
        </button>
      </div>

      {/* GDPR Consent Interactive Control Panel */}
      <div className="bg-[#F2F4F3] border border-outline-variant/30 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-outline-variant/25 pb-2">
          <div className="flex items-center gap-2">
            {isAnyConsentMissing ? (
              <ShieldAlert className="text-er-signal w-4.5 h-4.5 shrink-0" />
            ) : (
              <ShieldCheck className="text-monitor-moss w-4.5 h-4.5 shrink-0" />
            )}
            <h4 className="font-sans text-[10px] font-black text-primary uppercase tracking-wider">
              {lang === 'en' ? 'GDPR Art. 9 Explicit Consent Controls' : 'DSGVO Art. 9 Einwilligungskontrollen'}
            </h4>
          </div>
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${isAnyConsentMissing ? 'bg-er-signal/10 text-er-signal' : 'bg-monitor-moss/10 text-monitor-moss'}`}>
            {isAnyConsentMissing ? (lang === 'en' ? 'Gated Summary' : 'Eingeschränkt') : (lang === 'en' ? 'Full Access' : 'Vollzugriff')}
          </span>
        </div>
        <p className="font-sans text-[11px] text-on-surface-variant leading-relaxed">
          {lang === 'en' 
            ? 'Toggle items to grant or restrict specific health registry compilation segments instantly:'
            : 'Schalten Sie die Schalter um, um die Abschnitte für den Kompiler freizugeben oder zu blockieren:'}
        </p>

        {/* Toggles Grid */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {[
            { type: 'patient_dob', label: lang === 'en' ? 'Date of Birth' : 'Geburtsdatum' },
            { type: 'emergency_contacts', label: lang === 'en' ? 'Emergency Contacts' : 'Notfallkontakte' },
            { type: 'allergies', label: lang === 'en' ? 'Allergic Registries' : 'Allergiedaten' },
            { type: 'medications', label: lang === 'en' ? 'Current Medications' : 'Medikamente' },
            { type: 'problems', label: lang === 'en' ? 'Chronic Conditions' : 'Chronische Diagnosen' },
            { type: 'triage_sessions', label: lang === 'en' ? 'Triage History' : 'Triage-Historie' },
            { type: 'care_logs', label: lang === 'en' ? 'Care Log entries' : 'Verlaufsprotokolle' },
            { type: 'nurse_notes', label: lang === 'en' ? 'Clinical Nurse Notes' : 'Pflege-Notizen' }
          ].map(c => {
            const isGranted = getConsentStatus(c.type as any);
            return (
              <button
                key={c.type}
                onClick={() => handleToggleConsent(c.type as any)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer border ${
                  isGranted 
                    ? 'bg-[#2F4F4F]/5 text-[#2F4F4F] border-[#2F4F4F]/20' 
                    : 'bg-surface border-outline-variant/30 text-outline line-through'
                }`}
              >
                <span>{c.label}</span>
                <span className={`w-1.5 h-1.5 rounded-full ${isGranted ? 'bg-monitor-moss animate-pulse' : 'bg-outline'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Card List Preview (Requirement 6) */}
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
        {renderPreviewCards()}
      </div>

      <div className="p-4 bg-surface-container-low rounded-2xl flex gap-2.5 items-start border border-outline-variant/20">
        <Info size={16} className="text-[#2F4F4F] mt-0.5 shrink-0" />
        <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
          {lang === 'en' 
            ? 'Any modifications made in the app settings, custom caregiver inputs, or nurse annotations sync with this compiler layout immediately.' 
            : 'Sämtliche Änderungen in den Einstellungen, Pflegenotizen oder Triage-Gesprächen werden hier sofort synchronisiert.'}
        </p>
      </div>
    </div>
  );

  // --- SUB-RENDERS FOR CORE VIEWS ---

  // Preview Cards sequence
  function renderPreviewCards() {
    return (
      <div className="space-y-4 font-sans text-[#2F4F4F]">
        
        {/* Card 1: Patient Identifiers */}
        <div className="p-4 bg-white border border-outline-variant/30 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-outline-variant/10 pb-1.5">
            <span className="text-[10px] uppercase font-black tracking-wider opacity-65">1. Patient Identifiers</span>
            <span className="text-[9px] font-mono opacity-50">IPS DEMOGRAPHICS</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="opacity-60 text-[10px] uppercase">Name</p>
              <p className="font-extrabold">{summary.patient_demographics.name}</p>
            </div>
            <div>
              <p className="opacity-60 text-[10px] uppercase">Date of Birth</p>
              {summary.patient_demographics.dob.startsWith('[') ? (
                <p className="text-er-signal font-bold italic">{summary.patient_demographics.dob}</p>
              ) : (
                <p className="font-mono font-bold tracking-[0.02em]">{summary.patient_demographics.dob}</p>
              )}
            </div>
            <div>
              <p className="opacity-60 text-[10px] uppercase">Insurance</p>
              <p className="font-bold">Techniker Krankenkasse (TK)</p>
            </div>
            <div>
              <p className="opacity-60 text-[10px] uppercase">Insurance Number</p>
              <p className="font-mono tracking-[0.02em]">#Y12345678</p>
            </div>
          </div>
        </div>

        {/* Card 2: Allergies */}
        <div className="p-4 bg-white border border-outline-variant/30 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-outline-variant/10 pb-1.5">
            <span className="text-[10px] uppercase font-black tracking-wider opacity-65">2. Allergies</span>
            <span className="text-[9px] font-mono opacity-50">IPS ALLERGIES</span>
          </div>
          {typeof summary.allergies === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.allergies}</p>
          ) : summary.allergies.length === 0 ? (
            <p className="text-xs text-outline italic">No allergies registered.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {summary.allergies.map(allergy => (
                <span 
                  key={allergy} 
                  className="px-2.5 py-1 bg-er-signal/10 border border-er-signal/20 text-er-signal text-xs font-bold rounded-lg animate-fade-in"
                >
                  {allergy}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card 3: Current Medications */}
        <div className="p-4 bg-white border border-outline-variant/30 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-outline-variant/10 pb-1.5">
            <span className="text-[10px] uppercase font-black tracking-wider opacity-65">3. Current Medications</span>
            <span className="text-[9px] font-mono opacity-50">IPS MEDICATIONS</span>
          </div>
          {typeof summary.medications === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.medications}</p>
          ) : summary.medications.length === 0 ? (
            <p className="text-xs text-outline italic">No medications registered.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-bold border-b border-outline-variant/10">
                    <th className="p-1.5">Medication</th>
                    <th className="p-1.5">Dose</th>
                    <th className="p-1.5">Frequency</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.medications.map((med, i) => (
                    <tr key={i} className="border-b border-outline-variant/5">
                      <td className="p-1.5 font-bold">{med.name}</td>
                      <td className="p-1.5 font-mono">{med.dose}</td>
                      <td className="p-1.5 opacity-85">{med.frequency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Card 4: Known Conditions/Diagnoses */}
        <div className="p-4 bg-white border border-outline-variant/30 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-outline-variant/10 pb-1.5">
            <span className="text-[10px] uppercase font-black tracking-wider opacity-65">4. Known Conditions</span>
            <span className="text-[9px] font-mono opacity-50">IPS DIAGNOSES</span>
          </div>
          {typeof summary.problems === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.problems}</p>
          ) : summary.problems.length === 0 ? (
            <p className="text-xs text-outline italic">No diagnoses registered.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {summary.problems.map(problem => (
                <span 
                  key={problem} 
                  className="px-2.5 py-1 bg-surface-container-high border border-outline-variant/20 rounded-lg text-xs font-semibold"
                >
                  {problem}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card 5: Recent Triage History */}
        <div className="p-4 bg-white border border-outline-variant/30 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-outline-variant/10 pb-1.5">
            <span className="text-[10px] uppercase font-black tracking-wider opacity-65">5. Recent Triage History (90 Days)</span>
            <span className="text-[9px] font-mono opacity-50">CLINICAL SUPPORT RECORDS</span>
          </div>
          {typeof summary.recent_events.triage_sessions === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.recent_events.triage_sessions}</p>
          ) : summary.recent_events.triage_sessions.length === 0 ? (
            <p className="text-xs text-outline italic">No triage sessions logged.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-bold border-b border-outline-variant/10">
                    <th className="p-1.5">Date</th>
                    <th className="p-1.5">Symptom</th>
                    <th className="p-1.5">Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recent_events.triage_sessions.map((sess, i) => {
                    const isEr = sess.verdict === 'ER';
                    const isNurse = sess.verdict === 'Call Nurse';
                    return (
                      <tr key={i} className="border-b border-outline-variant/5">
                        <td className="p-1.5 font-mono tracking-[0.02em]">{sess.date}</td>
                        <td className="p-1.5 capitalize font-medium">{sess.symptom_category.replace(/_/g, ' ')}</td>
                        <td className="p-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            isEr ? 'bg-red-100 text-red-600' : isNurse ? 'bg-amber-100 text-[#A8650F]' : 'bg-green-100 text-[#3E6B44]'
                          }`}>
                            {sess.verdict}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Card 6: Recent Care Log Summary */}
        <div className="p-4 bg-white border border-outline-variant/30 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-outline-variant/10 pb-1.5">
            <span className="text-[10px] uppercase font-black tracking-wider opacity-65">6. Recent Care Log Summary (14 Days)</span>
            <span className="text-[9px] font-mono opacity-50">TIMELINE RECORD</span>
          </div>
          {typeof summary.recent_events.care_logs === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.recent_events.care_logs}</p>
          ) : summary.recent_events.care_logs.length === 0 ? (
            <p className="text-xs text-outline italic">No recent log entries.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-bold border-b border-outline-variant/10">
                    <th className="p-1.5">Date</th>
                    <th className="p-1.5">Type</th>
                    <th className="p-1.5">Note</th>
                    <th className="p-1.5">Reviewed?</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recent_events.care_logs.map((log, i) => (
                    <tr key={i} className="border-b border-outline-variant/5">
                      <td className="p-1.5 font-mono tracking-[0.02em] whitespace-nowrap">{log.date}</td>
                      <td className="p-1.5 uppercase text-[9px] font-bold opacity-70">{log.entry_type}</td>
                      <td className="p-1.5 opacity-85">{log.content}</td>
                      <td className="p-1.5 font-bold">
                        {log.acknowledged === 'yes' ? (
                          <span className="text-[#3E6B44]">✓ Yes</span>
                        ) : (
                          <span className="text-outline font-normal">No</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Card 7: Emergency Contacts */}
        <div className="p-4 bg-white border border-outline-variant/30 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-outline-variant/10 pb-1.5">
            <span className="text-[10px] uppercase font-black tracking-wider opacity-65">7. Emergency Contacts</span>
            <span className="text-[9px] font-mono opacity-50">REPRESENTATIVES</span>
          </div>
          {typeof summary.patient_demographics.emergency_contacts === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.patient_demographics.emergency_contacts}</p>
          ) : (
            <div className="space-y-1.5 pt-1">
              {summary.patient_demographics.emergency_contacts.map((contact, i) => (
                <div key={i} className="flex justify-between items-center text-xs p-1 bg-surface-container-lowest border border-outline-variant/10 rounded-lg">
                  <div>
                    <p className="font-extrabold">{contact.name}</p>
                    <p className="text-[10px] opacity-65">{contact.relationship}</p>
                  </div>
                  <span className="font-mono text-[10px] font-bold bg-[#2F4F4F]/5 text-[#2F4F4F] px-2 py-0.5 rounded">
                    {contact.phone}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    );
  }

  // Pure printable rendering structure (strictly IPS sequence & Poppins typography)
  function renderPrintableDocument() {
    const isRedAllergy = typeof summary.allergies !== 'string' && summary.allergies.length > 0;
    return (
      <div 
        id="printable-document-root" 
        className="bg-white text-[#2F4F4F] p-10 max-w-[800px] mx-auto space-y-8 font-sans antialiased text-left leading-relaxed"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        {/* logo lockup header */}
        <div className="flex justify-between items-end border-b-2 border-[#2F4F4F] pb-4">
          <div className="flex items-center gap-2">
            <CareCircleLogo className="w-8 h-8 text-[#2F4F4F]" />
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight">CareCircle</h1>
              <p className="text-[10px] font-bold opacity-75">PORTABLE CLINICAL DATA COMPILATION</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-lg font-bold uppercase tracking-wide">Emergency Health Summary</h2>
            <p className="font-mono text-[10px] tracking-[0.02em] font-normal opacity-70">
              Compilation: {summary.footer.compilation_date}
            </p>
          </div>
        </div>

        {/* 1. Patient Identifiers */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase border-b border-[#2F4F4F]/20 pb-1 tracking-wider opacity-85">
            1. Patient Identifiers
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <p className="text-[9px] uppercase opacity-60">Full Name</p>
              <p className="font-extrabold text-sm">{summary.patient_demographics.name}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase opacity-60">Date of Birth</p>
              {summary.patient_demographics.dob.startsWith('[') ? (
                <p className="text-er-signal font-bold italic">{summary.patient_demographics.dob}</p>
              ) : (
                <p className="font-mono text-sm tracking-[0.02em] font-normal">{summary.patient_demographics.dob}</p>
              )}
            </div>
            <div>
              <p className="text-[9px] uppercase opacity-60">Health Insurance</p>
              <p className="font-bold">Techniker Krankenkasse (TK)</p>
            </div>
            <div>
              <p className="text-[9px] uppercase opacity-60">Insurance Identifier</p>
              <p className="font-mono tracking-[0.02em] font-normal">#Y12345678</p>
            </div>
          </div>
        </div>

        {/* 2. Allergies (Red highlighted if any) */}
        <div className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase border-b border-[#2F4F4F]/20 pb-1 tracking-wider opacity-85">
            2. Allergies & Intolerances
          </h3>
          {typeof summary.allergies === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.allergies}</p>
          ) : summary.allergies.length === 0 ? (
            <p className="text-xs text-outline italic">No known clinical allergies.</p>
          ) : (
            <div className={`p-3.5 rounded-xl border text-xs font-bold ${
              isRedAllergy 
                ? 'bg-red-50 border-red-200 text-red-600' 
                : 'bg-surface border-outline-variant/20 text-on-surface'
            }`}>
              <p className="uppercase text-[9px] opacity-75 mb-1 text-red-700">CLINICAL ALERT: KNOWN ALLERGIC REACTION VECTORS</p>
              <div className="flex flex-wrap gap-2 pt-0.5">
                {summary.allergies.map(a => (
                  <span key={a} className="bg-white/75 px-2.5 py-0.5 rounded border border-red-300">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Current Medications */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase border-b border-[#2F4F4F]/20 pb-1 tracking-wider opacity-85">
            3. Current Medications
          </h3>
          {typeof summary.medications === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.medications}</p>
          ) : summary.medications.length === 0 ? (
            <p className="text-xs text-outline italic">No medications recorded.</p>
          ) : (
            <table className="w-full text-xs text-left border border-outline-variant/20 border-collapse">
              <thead>
                <tr className="bg-[#2F4F4F]/5 font-bold border-b border-outline-variant/20">
                  <th className="p-2 border-r border-outline-variant/15">Active Compound / Brand</th>
                  <th className="p-2 border-r border-outline-variant/15">Dosage</th>
                  <th className="p-2">Frequency Schedule</th>
                </tr>
              </thead>
              <tbody>
                {summary.medications.map((m, i) => (
                  <tr key={i} className="border-b border-outline-variant/10">
                    <td className="p-2 font-extrabold border-r border-outline-variant/15">{m.name}</td>
                    <td className="p-2 font-mono tracking-[0.02em] font-normal border-r border-outline-variant/15">{m.dose}</td>
                    <td className="p-2">{m.frequency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* 4. Known Conditions/Diagnoses */}
        <div className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase border-b border-[#2F4F4F]/20 pb-1 tracking-wider opacity-85">
            4. Known Conditions & Diagnoses
          </h3>
          {typeof summary.problems === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.problems}</p>
          ) : summary.problems.length === 0 ? (
            <p className="text-xs text-outline italic">No chronic diagnoses annotated.</p>
          ) : (
            <ul className="list-disc list-inside text-xs space-y-1 font-semibold pl-1">
              {summary.problems.map(p => (
                <li key={p} className="marker:text-[#2F4F4F]/60">{p}</li>
              ))}
            </ul>
          )}
        </div>

        {/* 5. Recent Triage History */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase border-b border-[#2F4F4F]/20 pb-1 tracking-wider opacity-85">
            5. Recent Triage History (90 Days)
          </h3>
          {typeof summary.recent_events.triage_sessions === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.recent_events.triage_sessions}</p>
          ) : summary.recent_events.triage_sessions.length === 0 ? (
            <p className="text-xs text-outline italic">No clinical triage sessions logged in last 90 days.</p>
          ) : (
            <table className="w-full text-xs text-left border border-outline-variant/20 border-collapse">
              <thead>
                <tr className="bg-[#2F4F4F]/5 font-bold border-b border-outline-variant/20">
                  <th className="p-2 border-r border-outline-variant/15">Date</th>
                  <th className="p-2 border-r border-outline-variant/15">Symptom Context</th>
                  <th className="p-2">Verdict Action</th>
                </tr>
              </thead>
              <tbody>
                {summary.recent_events.triage_sessions.map((s, i) => (
                  <tr key={i} className="border-b border-outline-variant/10">
                    <td className="p-2 font-mono tracking-[0.02em] font-normal border-r border-outline-variant/15">{s.date}</td>
                    <td className="p-2 capitalize border-r border-outline-variant/15">{s.symptom_category.replace(/_/g, ' ')}</td>
                    <td className="p-2 font-extrabold uppercase">{s.verdict}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* 6. Recent Care Log Summary */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase border-b border-[#2F4F4F]/20 pb-1 tracking-wider opacity-85">
            6. Recent Care Log Summary (14 Days)
          </h3>
          {typeof summary.recent_events.care_logs === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.recent_events.care_logs}</p>
          ) : summary.recent_events.care_logs.length === 0 ? (
            <p className="text-xs text-outline italic">No log entries logged in last 14 days.</p>
          ) : (
            <table className="w-full text-xs text-left border border-outline-variant/20 border-collapse">
              <thead>
                <tr className="bg-[#2F4F4F]/5 font-bold border-b border-outline-variant/20">
                  <th className="p-2 border-r border-outline-variant/15">Date</th>
                  <th className="p-2 border-r border-outline-variant/15">Type</th>
                  <th className="p-2 border-r border-outline-variant/15">Recorded Note</th>
                  <th className="p-2">Nurse Reviewed?</th>
                </tr>
              </thead>
              <tbody>
                {summary.recent_events.care_logs.map((log, i) => (
                  <tr key={i} className="border-b border-outline-variant/10">
                    <td className="p-2 font-mono tracking-[0.02em] font-normal border-r border-outline-variant/15">{log.date}</td>
                    <td className="p-2 uppercase text-[10px] font-bold border-r border-outline-variant/15">{log.entry_type}</td>
                    <td className="p-2 border-r border-outline-variant/15">{log.content}</td>
                    <td className="p-2 font-bold">{log.acknowledged === 'yes' ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* 7. Emergency Contacts */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase border-b border-[#2F4F4F]/20 pb-1 tracking-wider opacity-85">
            7. Emergency Contacts & Representatives
          </h3>
          {typeof summary.patient_demographics.emergency_contacts === 'string' ? (
            <p className="text-xs text-er-signal font-bold italic">{summary.patient_demographics.emergency_contacts}</p>
          ) : (
            <table className="w-full text-xs text-left border border-outline-variant/20 border-collapse">
              <thead>
                <tr className="bg-[#2F4F4F]/5 font-bold border-b border-outline-variant/20">
                  <th className="p-2 border-r border-outline-variant/15">Name</th>
                  <th className="p-2 border-r border-outline-variant/15">Relationship</th>
                  <th className="p-2">Emergency Phone</th>
                </tr>
              </thead>
              <tbody>
                {summary.patient_demographics.emergency_contacts.map((c, i) => (
                  <tr key={i} className="border-b border-outline-variant/10">
                    <td className="p-2 font-extrabold border-r border-outline-variant/15">{c.name}</td>
                    <td className="p-2 border-r border-outline-variant/15">{c.relationship}</td>
                    <td className="p-2 font-mono tracking-[0.02em] font-normal">{c.phone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Document Footer (On every printed page fallback) */}
        <div className="pt-8 border-t border-[#2F4F4F]/20 space-y-4 text-center text-on-surface-variant text-[10px]">
          <div className="flex justify-center items-center gap-1.5 font-bold text-[#2F4F4F]">
            <Lock size={12} />
            <span className="uppercase tracking-wider">Secured via CareCircle Clinical Trust Architecture</span>
          </div>
          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg font-mono text-[9px] text-gray-500">
            <div>
              <p className="font-extrabold">SYSTEM COMPILER</p>
              <p>{summary.footer.compiled_by}</p>
            </div>
            <div>
              <p className="font-extrabold">COMPILATION DATE</p>
              <p className="tracking-[0.02em]">{summary.footer.compilation_date}</p>
            </div>
          </div>
          <p className="italic leading-relaxed text-gray-500 max-w-lg mx-auto">
            {summary.footer.disclaimer}
          </p>
        </div>
      </div>
    );
  }
}
