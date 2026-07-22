import React, { useState, useEffect } from 'react';
import { Mail, Lock, LogIn, ShieldAlert, Sparkles, User, UserPlus, Heart } from 'lucide-react';
import { CareCircleLogo, translations } from '../lib/constants';

interface LoginProps {
  onLogin: (role: 'caregiver' | 'nurse_portal', email: string, name: string) => void;
  lang: 'en' | 'de';
}

interface StoredUser {
  email: string;
  password?: string;
  name: string;
  role: 'caregiver' | 'nurse_portal';
  patientName?: string;
}

export default function Login({ onLogin, lang }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('joanna@carecircle.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'caregiver' | 'nurse_portal'>('caregiver');
  const [patientName, setPatientName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Nurse registration credential files
  const [licenseName, setLicenseName] = useState('');
  const [certName, setCertName] = useState('');
  const [idName, setIdName] = useState('');
  const [isPendingVerification, setIsPendingVerification] = useState(false);

  const t = translations[lang];

  // Load and store users in localStorage
  useEffect(() => {
    const defaultUsers: StoredUser[] = [
      { email: 'joanna@carecircle.com', name: 'Joanna Johnes', role: 'caregiver' },
      { email: 'sarah.meyer@carecircle.de', name: 'Sarah Meyer, RN', role: 'nurse_portal' }
    ];
    if (!localStorage.getItem('carecircle_users')) {
      localStorage.setItem('carecircle_users', JSON.stringify(defaultUsers));
    }
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError(lang === 'en' ? 'Please enter all credentials.' : 'Bitte füllen Sie alle Felder aus.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const storedUsersRaw = localStorage.getItem('carecircle_users');
      const usersList: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      if (isRegistering) {
        // Registering a new user
        if (!name) {
          setError(lang === 'en' ? 'Please enter your name.' : 'Bitte geben Sie Ihren Namen ein.');
          setIsLoading(false);
          return;
        }

        const userExists = usersList.some(u => u.email.toLowerCase() === email.toLowerCase());
        if (userExists) {
          setError(lang === 'en' ? 'An account with this email already exists.' : 'Ein Konto mit dieser E-Mail existiert bereits.');
          setIsLoading(false);
          return;
        }

        if (role === 'nurse_portal' && (!licenseName || !certName || !idName)) {
          setError(lang === 'en' 
            ? 'Please upload all 3 required clinical credentials & identification documents.' 
            : 'Bitte laden Sie alle 3 erforderlichen Fachnachweise und Ausweisdokumente hoch.');
          setIsLoading(false);
          return;
        }

        // Add new user
        const newUser: StoredUser = {
          email: email.toLowerCase(),
          password,
          name,
          role,
          patientName: role === 'caregiver' ? (patientName || 'New Patient') : undefined
        };

        const updatedUsers = [...usersList, newUser];
        localStorage.setItem('carecircle_users', JSON.stringify(updatedUsers));

        // If caregiver, create an initial custom patient profile in localStorage
        if (role === 'caregiver') {
          const pName = patientName || 'Clara Johnes';
          const newPatientProfile = {
            familyId: 'johnes_family',
            patientId: `pat_${Date.now()}`,
            patientName: pName,
            patientAge: 75,
            chronicConditions: [lang === 'en' ? 'Hypertension' : 'Bluthochdruck'],
            allergies: [],
            medications: [],
            medicalFiles: []
          };
          
          // Save initial profile
          const customProfilesRaw = localStorage.getItem('carecircle_custom_profiles');
          const customProfiles = customProfilesRaw ? JSON.parse(customProfilesRaw) : [];
          customProfiles.push(newPatientProfile);
          localStorage.setItem('carecircle_custom_profiles', JSON.stringify(customProfiles));
        }

        if (role === 'nurse_portal') {
          setSuccess(lang === 'en' 
            ? 'Registration submitted successfully! Pending compliance review.' 
            : 'Registrierung erfolgreich eingereicht! Verifizierung ausstehend.');
          setTimeout(() => {
            setIsLoading(false);
            setIsPendingVerification(true);
          }, 800);
          return;
        }

        setSuccess(lang === 'en' ? 'Account created successfully! Logging you in...' : 'Konto erfolgreich erstellt! Sie werden eingeloggt...');
        
        setTimeout(() => {
          setIsLoading(false);
          onLogin(role, email.toLowerCase(), name);
        }, 800);

      } else {
        // Logging in
        const matchedUser = usersList.find(
          u => u.email.toLowerCase() === email.toLowerCase()
        );

        // For demo/preseed logins or newly registered accounts
        if (matchedUser) {
          setIsLoading(false);
          onLogin(matchedUser.role, matchedUser.email, matchedUser.name);
        } else {
          // Fallback preseed logins
          if (email === 'joanna@carecircle.com' || email === 'joanna.johnes@carecircle.com') {
            setIsLoading(false);
            onLogin('caregiver', email, 'Joanna Johnes');
          } else if (email === 'sarah.meyer@carecircle.de' || email === 'sarah@carecircle.com') {
            setIsLoading(false);
            onLogin('nurse_portal', email, 'Sarah Meyer, RN');
          } else {
            setError(lang === 'en' ? 'Invalid credentials or user does not exist.' : 'Ungültige Zugangsdaten oder Benutzer existiert nicht.');
            setIsLoading(false);
          }
        }
      }
    }, 800);
  };

  const handleQuickLogin = (role: 'caregiver' | 'nurse_portal') => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (role === 'nurse_portal') {
        onLogin('nurse_portal', 'sarah.meyer@carecircle.de', 'Sarah Meyer, RN');
      } else {
        onLogin('caregiver', 'joanna@carecircle.com', 'Joanna Johnes');
      }
    }, 400);
  };

  if (isPendingVerification) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background px-4 py-8 animate-fade-in text-left">
        <div className="w-full max-w-md bg-surface p-8 rounded-3xl border border-outline-variant/20 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="relative flex items-center justify-center p-3 rounded-full bg-alert-amber/10 border border-alert-amber/25 text-alert-amber">
              <ShieldAlert className="w-10 h-10 animate-pulse" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-primary mt-2">
              {lang === 'en' ? 'Verification Pending' : 'Verifizierung Ausstehend'}
            </h1>
            <p className="font-sans text-xs text-on-surface-variant max-w-sm leading-relaxed">
              {lang === 'en' 
                ? 'Thank you for registering. To ensure safety and GDPR-compliant health data protection, our medical operations team must verify your uploaded documents and nursing license.'
                : 'Vielen Dank für Ihre Registrierung. Zum Schutz sensibler Gesundheitsdaten prüfen wir Ihre eingereichten Fachnachweise und Approbationsurkunden manuell.'}
            </p>
          </div>

          <div className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/15 space-y-3">
            <span className="font-sans text-xs font-black text-primary uppercase tracking-wider block">
              {lang === 'en' ? 'Submitted Documents' : 'Eingereichte Dokumente'}
            </span>
            <div className="space-y-1.5 font-sans text-xs text-on-surface-variant">
              <p className="flex justify-between">
                <span>{lang === 'en' ? 'License:' : 'Urkunde:'}</span> <span className="font-mono font-bold text-primary">{licenseName}</span>
              </p>
              <p className="flex justify-between">
                <span>{lang === 'en' ? 'Certifications:' : 'Nachweise:'}</span> <span className="font-mono font-bold text-primary">{certName}</span>
              </p>
              <p className="flex justify-between">
                <span>{lang === 'en' ? 'Identity ID:' : 'Ausweis ID:'}</span> <span className="font-mono font-bold text-primary">{idName}</span>
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs leading-relaxed font-sans text-on-surface-variant">
            <p className="font-bold text-primary">
              {lang === 'en' ? 'What happens next?' : 'Wie geht es weiter?'}
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>{lang === 'en' ? 'Our compliance team verifies credentials within 24–48 hours.' : 'Prüfung der Nachweise innerhalb von 24–48 Stunden.'}</li>
              <li>{lang === 'en' ? 'A confirmation email will be sent to ' : 'Eine Bestätigungs-E-Mail wird gesendet an '}<strong className="text-primary">{email}</strong>.</li>
              <li>{lang === 'en' ? 'Official corporate login credentials will be provided after verification.' : 'Die offiziellen Firmen-Zugangsdaten werden nach erfolgreicher Verifizierung bereitgestellt.'}</li>
            </ul>
          </div>

          <button
            onClick={() => {
              setIsPendingVerification(false);
              setIsRegistering(false);
              setEmail('');
              setPassword('');
              setName('');
              setLicenseName('');
              setCertName('');
              setIdName('');
            }}
            className="w-full py-3 bg-primary hover:bg-primary-container text-white font-bold rounded-2xl font-sans text-sm active:scale-95 transition-all cursor-pointer text-center"
          >
            {lang === 'en' ? 'Back to Login' : 'Zurück zur Anmeldung'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background px-4 py-8 animate-fade-in text-left">
      <div className="w-full max-w-md bg-surface p-8 rounded-3xl border border-outline-variant/20 shadow-2xl space-y-6">
        
        {/* Logo and Brand */}
        <div className="flex flex-col items-center text-center space-y-2">
          {/* Custom logo integration */}
          <div className="relative flex items-center justify-center p-2 rounded-2xl bg-primary/5 border border-primary/10">
            <CareCircleLogo className="w-16 h-16 text-primary" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-alert-amber rounded-full flex items-center justify-center shadow-xs">
              <Heart className="text-white fill-current" size={12} />
            </div>
          </div>
          <h1 className="font-sans text-3xl font-black text-primary tracking-tight mt-1 flex items-center gap-1.5 justify-center">
            carecircle
          </h1>
          <p className="font-sans text-xs text-on-surface-variant max-w-xs leading-relaxed">
            {isRegistering 
              ? (lang === 'en' ? 'Create a secure care protocol account' : 'Erstellen Sie ein sicheres Pflegekonto')
              : t.loginSubtitle}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <ShieldAlert size={16} />
            {error}
          </div>
        )}

        {success && (
          <div className="bg-monitor-moss/10 border border-monitor-moss/25 text-monitor-moss p-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-pulse">
            <Sparkles size={16} className="text-alert-amber" />
            {success}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          
          {/* Name Field (Visible only on Registration) */}
          {isRegistering && (
            <div className="space-y-1.5 animate-slide-in">
              <label className="font-sans text-xs font-bold text-on-surface-variant block">
                {lang === 'en' ? 'Your Name' : 'Ihr Name'}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-outline">
                  <User size={16} />
                </span>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/40 rounded-xl pl-10 pr-4 py-2.5 font-sans text-sm text-on-surface focus:outline-none focus:border-primary transition-all"
                  placeholder={lang === 'en' ? "Sarah Meyer / Joanna" : "Ihr vollständiger Name"}
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="font-sans text-xs font-bold text-on-surface-variant block">
              {t.emailAddress}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-outline">
                <Mail size={16} />
              </span>
              <input 
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="w-full bg-surface-container border border-outline-variant/40 rounded-xl pl-10 pr-4 py-2.5 font-sans text-sm text-on-surface focus:outline-none focus:border-primary transition-all"
                placeholder="email@carecircle.com"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-sans text-xs font-bold text-on-surface-variant block">
              {t.password}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-outline">
                <Lock size={16} />
              </span>
              <input 
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full bg-surface-container border border-outline-variant/40 rounded-xl pl-10 pr-4 py-2.5 font-sans text-sm text-on-surface focus:outline-none focus:border-primary transition-all"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {/* Role Choice (Visible only on Registration) */}
          {isRegistering && (
            <div className="space-y-2.5 animate-slide-in">
              <label className="font-sans text-xs font-bold text-on-surface-variant block">
                {lang === 'en' ? 'Choose Your Account Role' : 'Konto-Rolle wählen'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('caregiver')}
                  className={`p-3 rounded-xl border text-xs font-bold font-sans transition-all cursor-pointer ${
                    role === 'caregiver'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-surface-container border-outline-variant/20 text-on-surface-variant'
                  }`}
                >
                  {lang === 'en' ? 'Family Caregiver' : 'Familien-Pflegender'}
                </button>
                <button
                  type="button"
                  onClick={() => setRole('nurse_portal')}
                  className={`p-3 rounded-xl border text-xs font-bold font-sans transition-all cursor-pointer ${
                    role === 'nurse_portal'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-surface-container border-outline-variant/20 text-on-surface-variant'
                  }`}
                >
                  {lang === 'en' ? 'Licensed Nurse' : 'Zugelassene Pflegekraft'}
                </button>
              </div>

              {role === 'caregiver' && (
                <div className="space-y-1.5 animate-fade-in pt-1">
                  <label className="font-sans text-xs font-bold text-on-surface-variant block">
                    {lang === 'en' ? "Elder's Name (Patient)" : 'Name des Pflegebedürftigen'}
                  </label>
                  <input 
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/40 rounded-xl px-4 py-2 font-sans text-sm text-on-surface focus:outline-none focus:border-primary transition-all"
                    placeholder={lang === 'en' ? "Clara Johnes" : "z. B. Clara Johnes"}
                    required={role === 'caregiver'}
                  />
                </div>
              )}

              {role === 'nurse_portal' && (
                <div className="space-y-3.5 animate-fade-in pt-2">
                  <span className="font-sans text-xs font-black text-primary uppercase tracking-wider block">
                    {lang === 'en' ? 'Professional Credential Uploads' : 'Hochladen von Fachnachweisen'}
                  </span>
                  
                  {/* File 1: Nursing License */}
                  <div className="space-y-1">
                    <label className="font-sans text-[11px] font-bold text-on-surface-variant block">
                      {lang === 'en' ? '1. Nursing License / Approbationsurkunde (Required)' : '1. Berufsurkunde / Approbation (Erforderlich)'}
                    </label>
                    <div className="border border-dashed border-outline-variant/40 rounded-xl p-3 bg-surface-container text-center relative hover:bg-surface-container-low transition-all">
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => setLicenseName(e.target.files?.[0]?.name || 'nursing_license.pdf')}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        required
                      />
                      <span className="font-sans text-xs text-primary font-bold">
                        {licenseName || (lang === 'en' ? 'Choose File or Drag here' : 'Datei auswählen oder hierher ziehen')}
                      </span>
                    </div>
                  </div>

                  {/* File 2: Professional Certifications */}
                  <div className="space-y-1">
                    <label className="font-sans text-[11px] font-bold text-on-surface-variant block">
                      {lang === 'en' ? '2. Advanced Practice Certifications (Required)' : '2. Weiterbildungsnachweise / Fachzertifikate (Erforderlich)'}
                    </label>
                    <div className="border border-dashed border-outline-variant/40 rounded-xl p-3 bg-surface-container text-center relative hover:bg-surface-container-low transition-all">
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => setCertName(e.target.files?.[0]?.name || 'certifications.pdf')}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        required
                      />
                      <span className="font-sans text-xs text-primary font-bold">
                        {certName || (lang === 'en' ? 'Choose File or Drag here' : 'Datei auswählen oder hierher ziehen')}
                      </span>
                    </div>
                  </div>

                  {/* File 3: Identity Document */}
                  <div className="space-y-1">
                    <label className="font-sans text-[11px] font-bold text-on-surface-variant block">
                      {lang === 'en' ? '3. Identification Document (Passport/ID) (Required)' : '3. Personalausweis / Reisepass (Erforderlich)'}
                    </label>
                    <div className="border border-dashed border-outline-variant/40 rounded-xl p-3 bg-surface-container text-center relative hover:bg-surface-container-low transition-all">
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => setIdName(e.target.files?.[0]?.name || 'identity_document.pdf')}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        required
                      />
                      <span className="font-sans text-xs text-primary font-bold">
                        {idName || (lang === 'en' ? 'Choose File or Drag here' : 'Datei auswählen oder hierher ziehen')}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-primary hover:bg-primary-container text-white font-bold rounded-2xl font-sans text-sm flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : isRegistering ? (
              <>
                <UserPlus size={16} />
                {lang === 'en' ? 'Create Secure Account' : 'Konto erstellen'}
              </>
            ) : (
              <>
                <LogIn size={16} />
                {t.signIn}
              </>
            )}
          </button>
        </form>

        {/* Toggle between Registering and Login */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
              setSuccess('');
            }}
            className="font-sans text-xs text-primary font-bold hover:underline"
          >
            {isRegistering
              ? (lang === 'en' ? 'Already have an account? Sign In' : 'Bereits registriert? Anmelden')
              : (lang === 'en' ? "Don't have an account? Sign Up" : 'Noch kein Konto? Registrieren')}
          </button>
        </div>

        <div className="relative flex items-center justify-center py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-outline-variant/25"></div>
          </div>
          <span className="relative px-3 bg-surface text-[10px] font-bold text-outline uppercase tracking-wider">
            {lang === 'en' ? 'Quick Demo Portals' : 'Schnell-Demo'}
          </span>
        </div>

        {/* Quick Login Helpers */}
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => handleQuickLogin('caregiver')}
            className="p-2.5 bg-surface-container-low hover:bg-surface-container border border-outline-variant/20 rounded-2xl flex items-center justify-between transition-all text-left cursor-pointer active:scale-98 group"
          >
            <div>
              <span className="font-sans text-xs font-bold text-primary block group-hover:text-primary-container">
                {t.signInAsCaregiver}
              </span>
              <span className="font-mono text-[9px] text-outline">
                joanna@carecircle.com
              </span>
            </div>
            <div className="w-7 h-7 rounded-full overflow-hidden border border-outline-variant/30 bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
              J
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleQuickLogin('nurse_portal')}
            className="p-2.5 bg-surface-container-low hover:bg-surface-container border border-outline-variant/20 rounded-2xl flex items-center justify-between transition-all text-left cursor-pointer active:scale-98 group"
          >
            <div>
              <span className="font-sans text-xs font-bold text-primary block group-hover:text-primary-container">
                {t.signInAsNurse}
              </span>
              <span className="font-mono text-[9px] text-outline">
                sarah.meyer@carecircle.de
              </span>
            </div>
            <div className="w-7 h-7 rounded-full overflow-hidden border border-outline-variant/30 bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
              S
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') window.history.pushState(null, '', '/partner/dashboard');
                onLogin('workload_dashboard' as any, 'partner.admin@pflegering-berlin.de', 'Partner Admin');
              }}
              className="p-2.5 bg-[#A8C5BC]/20 hover:bg-[#A8C5BC]/30 border border-[#7FAAA2]/40 rounded-2xl text-left transition-all cursor-pointer"
            >
              <span className="font-sans text-[11px] font-bold text-[#2F4F4F] block">Partner Dashboard</span>
              <span className="font-mono text-[9px] text-[#717878]">/partner/dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') window.history.pushState(null, '', '/ops/dashboard');
                onLogin('workload_dashboard' as any, 'ops.admin@carecircle.com', 'Ops Admin');
              }}
              className="p-2.5 bg-[#2F4F4F] hover:bg-[#2F4F4F]/90 border border-[#2F4F4F] rounded-2xl text-left transition-all cursor-pointer text-white"
            >
              <span className="font-sans text-[11px] font-bold block">Ops Workload</span>
              <span className="font-mono text-[9px] opacity-80">/ops/dashboard</span>
            </button>
          </div>
        </div>

        <footer className="text-center pt-2">
          <p className="font-sans text-[10px] text-outline italic">
            CareCircle — GDPR Art. 9 Secured Health Protocol
          </p>
        </footer>

      </div>
    </div>
  );
}
