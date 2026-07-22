import React, { useState } from 'react';
import { 
  X, 
  User, 
  FileText, 
  Plus, 
  Trash2, 
  Pill, 
  Upload, 
  Calendar, 
  Check, 
  AlertCircle,
  FileSpreadsheet,
  FilePlus,
  Activity,
  HeartPulse
} from 'lucide-react';
import { CareProfile, MedicationReminder } from '../types';
import { CareCircleLogo, translations } from '../lib/constants';

interface PatientProfileProps {
  onClose: () => void;
  profiles: CareProfile[];
  activePatientId: string;
  onSetActivePatientId: (id: string) => void;
  onAddPatientProfile: (profile: CareProfile) => void;
  onUpdateProfile: (profile: CareProfile) => void;
  onAddReminder: (reminder: Omit<MedicationReminder, 'id' | 'familyId' | 'status'>) => void;
  lang: 'en' | 'de';
}

export default function PatientProfile({
  onClose,
  profiles,
  activePatientId,
  onSetActivePatientId,
  onAddPatientProfile,
  onUpdateProfile,
  onAddReminder,
  lang
}: PatientProfileProps) {
  const t = translations[lang];

  const careProfile = profiles.find(p => p.patientId === activePatientId) || profiles[0];

  // Creation State
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  
  // Profile Form States
  const [patientName, setPatientName] = useState(careProfile.patientName);
  const [patientAge, setPatientAge] = useState(careProfile.patientAge);
  const [careLevel, setCareLevel] = useState('Pflegegrad 3');
  const [chronicInput, setChronicInput] = useState('');
  const [conditions, setConditions] = useState<string[]>(careProfile.chronicConditions);
  const [allergyInput, setAllergyInput] = useState('');
  const [allergies, setAllergies] = useState<string[]>(careProfile.allergies);

  // New Profile Creation Fields
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientAge, setNewPatientAge] = useState('');
  const [newPatientAvatar, setNewPatientAvatar] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuBPN52kn35YyMyWcsoOHmZS6zXYRPmfxTo06ZDbcBitsODhQgdhxjV86sleckPw8zPb-P1nH58WTSjciz7qFkFM_O5caC46xEe4gDGAuCIrRl_BwfOhNYVAUN_wqZuAcR_avoFu72onv7txJFo_bGOwi5H-X63HgJp14RSvLEYg4FDw2nn_JBT_yYnOcoVQN76-anDcNvnIzc27FzYFevuDAQB_4IjZl1u4GtSFvIG-ny4ELyrTgSUOdzh3us3bsyJ2jlUgueLKqA');

  // New Medicine Reminder Form States
  const [medName, setMedName] = useState('');
  const [medDose, setMedDose] = useState('');
  const [medTime, setMedTime] = useState('Morning');

  // New File Form States
  const [newFileName, setNewFileName] = useState('');
  const [newFileDate, setNewFileDate] = useState('2026-07-20');
  const [newFileType, setNewFileType] = useState('Lab Report');
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  
  // Local list of files (persisted in profile or local state)
  const [medicalFiles, setMedicalFiles] = useState<any[]>(careProfile.medicalFiles || []);

  const [activeTab, setActiveTab] = useState<'details' | 'meds' | 'files'>('details');
  const [toastMsg, setToastMsg] = useState('');

  // Sync state when active careProfile changes
  React.useEffect(() => {
    setPatientName(careProfile.patientName);
    setPatientAge(careProfile.patientAge);
    setConditions(careProfile.chronicConditions);
    setAllergies(careProfile.allergies);
    setMedicalFiles(careProfile.medicalFiles || []);
  }, [activePatientId, careProfile]);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CareProfile = {
      ...careProfile,
      patientName,
      patientAge: Number(patientAge),
      chronicConditions: conditions,
      allergies,
      medicalFiles
    };
    onUpdateProfile(updated);
    triggerToast(t.profileSaved);
  };

  const handleCreatePatientProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName.trim() || !newPatientAge) return;

    const newProfile: CareProfile = {
      familyId: careProfile.familyId,
      patientId: `patient_${Date.now()}`,
      patientName: newPatientName.trim(),
      patientAge: Number(newPatientAge),
      patientAvatarUrl: newPatientAvatar,
      chronicConditions: [lang === 'en' ? 'New Patient Profile' : 'Neues Patientenprofil'],
      allergies: [],
      medications: [],
      medicalFiles: []
    };

    onAddPatientProfile(newProfile);
    setIsCreatingNew(false);
    setNewPatientName('');
    setNewPatientAge('');
    triggerToast(lang === 'en' ? 'Created and switched patient profile!' : 'Patientenprofil erstellt und gewechselt!');
  };

  const handleAddCondition = () => {
    if (!chronicInput.trim()) return;
    setConditions([...conditions, chronicInput.trim()]);
    setChronicInput('');
  };

  const handleRemoveCondition = (index: number) => {
    setConditions(conditions.filter((_, idx) => idx !== index));
  };

  const handleAddAllergy = () => {
    if (!allergyInput.trim()) return;
    setAllergies([...allergies, allergyInput.trim()]);
    setAllergyInput('');
  };

  const handleRemoveAllergy = (index: number) => {
    setAllergies(allergies.filter((_, idx) => idx !== index));
  };

  const handleAddMedicineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim() || !medDose.trim()) return;

    onAddReminder({
      medName: medName.trim(),
      dose: medDose.trim(),
      timeOfDay: medTime
    });

    // Also update current active profile medications list
    const updatedMeds = [...careProfile.medications, { name: medName, dose: medDose, frequency: medTime }];
    onUpdateProfile({
      ...careProfile,
      medications: updatedMeds
    });

    setMedName('');
    setMedDose('');
    triggerToast(t.addMedicineSuccess);
  };

  const handleAddFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    const newFile = {
      id: `file_${Date.now()}`,
      name: newFileName.trim() + (newFileName.toLowerCase().endsWith('.pdf') ? '' : '.pdf'),
      date: new Date(newFileDate).toLocaleDateString(lang === 'en' ? 'en-US' : 'de-DE'),
      type: newFileType,
      fileUrl: selectedFileUrl || undefined
    };

    const updatedFiles = [newFile, ...medicalFiles];
    setMedicalFiles(updatedFiles);

    // Save back to parent care profile
    onUpdateProfile({
      ...careProfile,
      medicalFiles: updatedFiles
    });

    setNewFileName('');
    triggerToast(t.fileUploaded);
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex justify-end animate-fade-in text-left">
      <div className="bg-surface w-full max-w-md h-full flex flex-col shadow-2xl relative overflow-hidden">
        
        {/* Header */}
        <header className="px-6 py-4 border-b border-outline-variant/15 flex justify-between items-center bg-surface-container-low">
          <div className="flex items-center gap-2">
            <CareCircleLogo className="w-8 h-8" />
            <div>
              <h3 className="font-sans text-base font-extrabold text-primary">{t.patientProfile}</h3>
              <p className="font-sans text-[11px] text-on-surface-variant">{careProfile.patientName}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container-high hover:bg-surface-container-lowest transition-colors flex items-center justify-center text-primary cursor-pointer active:scale-90"
          >
            <X size={16} />
          </button>
        </header>

        {/* Tab Selection */}
        <div className="grid grid-cols-3 border-b border-outline-variant/10 text-center font-sans text-xs font-bold bg-surface-container-lowest">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-3 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'details' ? 'border-primary text-primary' : 'border-transparent text-outline hover:text-primary'
            }`}
          >
            {lang === 'en' ? 'Medical File' : 'Krankenakte'}
          </button>
          <button
            onClick={() => setActiveTab('meds')}
            className={`py-3 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'meds' ? 'border-primary text-primary' : 'border-transparent text-outline hover:text-primary'
            }`}
          >
            {lang === 'en' ? 'Medication' : 'Medikation'}
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className={`py-3 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'files' ? 'border-primary text-primary' : 'border-transparent text-outline hover:text-primary'
            }`}
          >
            {lang === 'en' ? 'Lab Reports' : 'Laborberichte'}
          </button>
        </div>

        {/* Success Toast */}
        {toastMsg && (
          <div className="mx-6 mt-4 p-2.5 bg-monitor-moss/10 border border-monitor-moss/20 text-monitor-moss rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-2 animate-bounce">
            <Check size={14} />
            {toastMsg}
          </div>
        )}

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="space-y-4">
              
              <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 space-y-3 mb-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-sans text-xs font-bold text-primary uppercase tracking-wide">
                    {lang === 'en' ? 'Select Active Patient' : 'Aktiven Patienten wählen'}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsCreatingNew(!isCreatingNew)}
                    className="text-[11px] font-bold text-primary bg-primary/10 hover:bg-primary/20 px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus size={12} />
                    {isCreatingNew ? (lang === 'en' ? 'Back' : 'Zurück') : (lang === 'en' ? 'Add New' : 'Neu hinzufügen')}
                  </button>
                </div>

                {isCreatingNew ? (
                  <form onSubmit={handleCreatePatientProfile} className="space-y-3 pt-1">
                    <div className="space-y-1">
                      <input 
                        type="text"
                        required
                        placeholder={lang === 'en' ? "Patient Full Name" : "Vollständiger Name des Patienten"}
                        value={newPatientName}
                        onChange={(e) => setNewPatientName(e.target.value)}
                        className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3 py-1.5 font-sans text-xs text-on-surface focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input 
                        type="number"
                        required
                        placeholder={lang === 'en' ? "Age" : "Alter"}
                        value={newPatientAge}
                        onChange={(e) => setNewPatientAge(e.target.value)}
                        className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3 py-1.5 font-sans text-xs text-on-surface focus:outline-none"
                      />
                      <select
                        value={newPatientAvatar}
                        onChange={(e) => setNewPatientAvatar(e.target.value)}
                        className="w-full bg-surface border border-outline-variant/40 rounded-xl px-2 py-1.5 font-sans text-xs text-on-surface focus:outline-none"
                      >
                        <option value="https://lh3.googleusercontent.com/aida-public/AB6AXuBPN52kn35YyMyWcsoOHmZS6zXYRPmfxTo06ZDbcBitsODhQgdhxjV86sleckPw8zPb-P1nH58WTSjciz7qFkFM_O5caC46xEe4gDGAuCIrRl_BwfOhNYVAUN_wqZuAcR_avoFu72onv7txJFo_bGOwi5H-X63HgJp14RSvLEYg4FDw2nn_JBT_yYnOcoVQN76-anDcNvnIzc27FzYFevuDAQB_4IjZl1u4GtSFvIG-ny4ELyrTgSUOdzh3us3bsyJ2jlUgueLKqA">Avatar Clara (78)</option>
                        <option value="https://lh3.googleusercontent.com/aida-public/AB6AXuDQq0nK8pP74D4T4M9H9N9P9Q9R9S9T9U9V9W9X9Y9Z">Avatar Heinrich (82)</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-1.5 bg-primary text-white rounded-xl font-bold font-sans text-xs hover:bg-primary-container transition-all cursor-pointer active:scale-95"
                    >
                      {lang === 'en' ? 'Create Patient Profile' : 'Patientenprofil erstellen'}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-2">
                    <select
                      value={activePatientId}
                      onChange={(e) => onSetActivePatientId(e.target.value)}
                      className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                    >
                      {profiles.map(p => (
                        <option key={p.patientId} value={p.patientId}>
                          {p.patientName} ({p.patientAge})
                        </option>
                      ))}
                    </select>
                    
                    {/* Active Patient Details Preview card */}
                    <div className="flex items-center gap-3 bg-surface/60 p-2.5 rounded-xl border border-outline-variant/10">
                      <img 
                        src={careProfile.patientAvatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBPN52kn35YyMyWcsoOHmZS6zXYRPmfxTo06ZDbcBitsODhQgdhxjV86sleckPw8zPb-P1nH58WTSjciz7qFkFM_O5caC46xEe4gDGAuCIrRl_BwfOhNYVAUN_wqZuAcR_avoFu72onv7txJFo_bGOwi5H-X63HgJp14RSvLEYg4FDw2nn_JBT_yYnOcoVQN76-anDcNvnIzc27FzYFevuDAQB_4IjZl1u4GtSFvIG-ny4ELyrTgSUOdzh3us3bsyJ2jlUgueLKqA'}
                        alt={careProfile.patientName} 
                        className="w-10 h-10 rounded-full object-cover border border-primary/20"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="font-sans text-xs font-black text-primary">{careProfile.patientName}</p>
                        <p className="font-sans text-[10px] text-on-surface-variant font-medium">
                          ID: {careProfile.patientId} • {careProfile.chronicConditions?.length || 0} {lang === 'en' ? 'Conditions' : 'Diagnosen'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSaveDetails} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-sans text-xs font-bold text-on-surface-variant block">{t.patientName}</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-outline" size={16} />
                    <input 
                      type="text" 
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-xl pl-9 pr-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                      required
                    />
                  </div>
                </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-sans text-xs font-bold text-on-surface-variant block">{t.patientAge}</label>
                  <input 
                    type="number" 
                    value={patientAge}
                    onChange={(e) => setPatientAge(Number(e.target.value))}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-sans text-xs font-bold text-on-surface-variant block">{t.careLevel}</label>
                  <select 
                    value={careLevel}
                    onChange={(e) => setCareLevel(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-2.5 py-2 font-sans text-xs text-on-surface focus:outline-none"
                  >
                    <option value="Pflegegrad 1">Pflegegrad 1</option>
                    <option value="Pflegegrad 2">Pflegegrad 2</option>
                    <option value="Pflegegrad 3">Pflegegrad 3</option>
                    <option value="Pflegegrad 4">Pflegegrad 4</option>
                    <option value="Pflegegrad 5">Pflegegrad 5</option>
                  </select>
                </div>
              </div>

              {/* Chronic Conditions */}
              <div className="space-y-2">
                <label className="font-sans text-xs font-bold text-on-surface-variant block">{t.chronicConditions}</label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={chronicInput}
                    onChange={(e) => setChronicInput(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. Type 2 Diabetes' : 'z.B. Diabetes Typ 2'}
                    className="flex-grow bg-surface-container border border-outline-variant/30 rounded-xl px-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                  />
                  <button 
                    type="button" 
                    onClick={handleAddCondition}
                    className="bg-primary text-white p-2.5 rounded-xl hover:bg-primary-container active:scale-90 transition-all cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {conditions.map((c, idx) => (
                    <span key={idx} className="bg-primary/5 border border-primary/25 text-primary text-xs font-semibold pl-2.5 pr-1.5 py-0.5 rounded-full flex items-center gap-1">
                      {c}
                      <button type="button" onClick={() => handleRemoveCondition(idx)} className="hover:text-red-600 text-outline p-0.5">
                        <X size={10} strokeWidth={3} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Allergies */}
              <div className="space-y-2">
                <label className="font-sans text-xs font-bold text-on-surface-variant block">{t.allergies}</label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={allergyInput}
                    onChange={(e) => setAllergyInput(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. Shellfish' : 'z.B. Schalentiere'}
                    className="flex-grow bg-surface-container border border-outline-variant/30 rounded-xl px-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                  />
                  <button 
                    type="button" 
                    onClick={handleAddAllergy}
                    className="bg-primary text-white p-2.5 rounded-xl hover:bg-primary-container active:scale-90 transition-all cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {allergies.map((a, idx) => (
                    <span key={idx} className="bg-red-500/5 border border-red-500/20 text-red-700 text-xs font-semibold pl-2.5 pr-1.5 py-0.5 rounded-full flex items-center gap-1">
                      {a}
                      <button type="button" onClick={() => handleRemoveAllergy(idx)} className="hover:text-red-800 text-outline p-0.5">
                        <X size={10} strokeWidth={3} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <button
                type="submit"
                className="w-full mt-4 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-bold font-sans text-xs shadow-md active:scale-95 transition-all cursor-pointer text-center"
              >
                {t.saveProfile}
              </button>
            </form>
            </div>
          )}

          {/* Meds Tab */}
          {activeTab === 'meds' && (
            <div className="space-y-5">
              
              {/* Add Medication Reminder Form */}
              <form onSubmit={handleAddMedicineSubmit} className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 space-y-3">
                <h4 className="font-sans text-xs font-bold text-primary flex items-center gap-1.5 uppercase tracking-wide">
                  <Pill size={14} className="text-alert-amber" />
                  {lang === 'en' ? 'Add New Medication Reminder' : 'Neue Medikamenten-Erinnerung'}
                </h4>

                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      required
                      placeholder={t.medicineName}
                      value={medName}
                      onChange={(e) => setMedName(e.target.value)}
                      className="bg-surface border border-outline-variant/40 rounded-xl px-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                    />
                    <input 
                      type="text" 
                      required
                      placeholder={t.dosage}
                      value={medDose}
                      onChange={(e) => setMedDose(e.target.value)}
                      className="bg-surface border border-outline-variant/40 rounded-xl px-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={medTime}
                      onChange={(e) => setMedTime(e.target.value)}
                      className="bg-surface border border-outline-variant/40 rounded-xl px-2.5 py-2 font-sans text-xs text-on-surface focus:outline-none"
                    >
                      <option value="Morning">{lang === 'en' ? 'Morning' : 'Morgens'}</option>
                      <option value="Noon">{lang === 'en' ? 'Noon' : 'Mittags'}</option>
                      <option value="Afternoon">{lang === 'en' ? 'Afternoon' : 'Nachmittags'}</option>
                      <option value="Evening">{lang === 'en' ? 'Evening' : 'Abends'}</option>
                      <option value="Night">{lang === 'en' ? 'Night' : 'Nachts'}</option>
                    </select>

                    <button
                      type="submit"
                      className="bg-primary hover:bg-primary-container text-white rounded-xl font-bold font-sans text-xs shadow-sm active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Plus size={14} strokeWidth={2.5} />
                      {t.addReminder}
                    </button>
                  </div>
                </div>
              </form>

              {/* Medication Reminders List */}
              <div className="space-y-2.5">
                <h4 className="font-sans text-xs font-bold text-on-surface-variant uppercase tracking-wide">
                  {lang === 'en' ? 'Current Medications Schedule' : 'Aktueller Medikamentenplan'}
                </h4>
                
                <div className="space-y-2">
                  {careProfile.medications.map((m, idx) => (
                    <div key={idx} className="p-3 bg-surface-container-lowest border border-outline-variant/15 rounded-xl flex justify-between items-center shadow-2xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/5 border border-primary/10 flex items-center justify-center text-primary">
                          <Pill size={14} />
                        </div>
                        <div>
                          <p className="font-sans text-xs font-extrabold text-primary">{m.name}</p>
                          <p className="font-sans text-[10px] text-on-surface-variant font-medium">
                            {m.dose} • {m.frequency}
                          </p>
                        </div>
                      </div>
                      <span className="font-sans text-[9px] font-bold text-alert-amber bg-alert-amber/5 border border-alert-amber/15 px-2 py-0.5 rounded-full uppercase">
                        {m.frequency}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Files Tab */}
          {activeTab === 'files' && (
            <div className="space-y-5">
              
              {/* Simulated File Upload Form */}
              <form onSubmit={handleAddFileSubmit} className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 space-y-3">
                <h4 className="font-sans text-xs font-bold text-primary flex items-center gap-1.5 uppercase tracking-wide">
                  <FilePlus size={14} className="text-monitor-moss" />
                  {t.uploadFile}
                </h4>

                <div className="space-y-2">
                  <input 
                    type="text" 
                    required
                    placeholder={lang === 'en' ? 'File Title (e.g., Blood Panel July 2026)' : 'Dateiname (z.B. Blutbild Juli 2026)'}
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3 py-2 font-sans text-xs text-on-surface focus:outline-none"
                  />

                  <div className="grid grid-cols-1 gap-2">
                    <label className="font-sans text-[10px] font-bold text-on-surface-variant block mb-0.5">
                      {lang === 'en' ? 'Select Local File (PDF or Image)' : 'Lokale Datei auswählen (PDF oder Bild)'}
                    </label>
                    <input 
                      type="file"
                      required
                      accept=".pdf,.doc,.docx,.txt,image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (!newFileName) {
                            // Pre-fill filename without extension
                            setNewFileName(file.name.replace(/\.[^/.]+$/, ""));
                          }
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            setSelectedFileUrl(event.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full bg-surface border border-outline-variant/40 rounded-xl px-2.5 py-1.5 font-sans text-xs text-on-surface focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="date"
                      required
                      value={newFileDate}
                      onChange={(e) => setNewFileDate(e.target.value)}
                      className="bg-surface border border-outline-variant/40 rounded-xl px-2.5 py-2 font-sans text-xs text-on-surface focus:outline-none"
                    />

                    <select
                      value={newFileType}
                      onChange={(e) => setNewFileType(e.target.value)}
                      className="bg-surface border border-outline-variant/40 rounded-xl px-2 py-2 font-sans text-xs text-on-surface focus:outline-none"
                    >
                      <option value="Lab Report">{lang === 'en' ? 'Lab Report' : 'Laborbericht'}</option>
                      <option value="MRI/X-Ray Scan">{lang === 'en' ? 'MRI/X-Ray Scan' : 'MRT / Röntgen'}</option>
                      <option value="Doctor Letter">{lang === 'en' ? 'Doctor Letter' : 'Arztbrief'}</option>
                      <option value="Prescription">{lang === 'en' ? 'Prescription' : 'Rezept'}</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-primary hover:bg-primary-container text-white rounded-xl font-bold font-sans text-xs shadow-sm active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Upload size={12} />
                    {lang === 'en' ? 'Upload Health File' : 'Gesundheitsdatei hochladen'}
                  </button>
                </div>
              </form>

              {/* Uploaded Files Queue */}
              <div className="space-y-2.5">
                <h4 className="font-sans text-xs font-bold text-on-surface-variant uppercase tracking-wide">
                  {lang === 'en' ? 'Archived Health Documents' : 'Archivierte Gesundheitsdokumente'}
                </h4>

                <div className="space-y-2">
                  {medicalFiles.map((f) => (
                    <div key={f.id} className="p-3 bg-surface-container-lowest border border-outline-variant/15 rounded-xl flex items-center justify-between shadow-2xs hover:border-primary/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-monitor-moss/10 flex items-center justify-center text-monitor-moss">
                          <FileText size={16} />
                        </div>
                        <div>
                          <p className="font-sans text-xs font-extrabold text-primary max-w-[180px] truncate">{f.name}</p>
                          <p className="font-sans text-[10px] text-on-surface-variant font-medium">
                            {f.type} • {f.date}
                          </p>
                        </div>
                      </div>
                      
                      {f.fileUrl ? (
                        <a 
                          href={f.fileUrl} 
                          download={f.name}
                          className="font-sans text-[9px] font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md uppercase hover:bg-primary/20 transition-all cursor-pointer flex-shrink-0"
                        >
                          {lang === 'en' ? 'Download' : 'Herunterladen'}
                        </a>
                      ) : (
                        <span className="font-mono text-[9px] font-bold text-outline uppercase">
                          PRE-SEEDED
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Regulatory disclaimer */}
        <footer className="p-4 bg-surface-container-low border-t border-outline-variant/10 text-center">
          <p className="font-sans text-[9px] text-outline leading-normal italic">
            {lang === 'en' 
              ? "All documents are stored within a GDPR Art. 9 compliant German host region. Shared strictly inside CareCircle."
              : "Alle Dokumente werden in einer DSGVO-konformen deutschen Host-Region gespeichert. Freigabe nur im CareCircle."
            }
          </p>
        </footer>

      </div>
    </div>
  );
}
