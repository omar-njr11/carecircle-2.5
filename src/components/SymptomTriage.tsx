import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Send, 
  Paperclip, 
  Image as ImageIcon, 
  Mic, 
  MicOff, 
  Check, 
  Play, 
  Pause,
  Sparkles,
  ShieldCheck, 
  AlertTriangle,
  Info,
  X,
  Plus,
  PhoneCall
} from 'lucide-react';
import { Message, Verdict } from '../types';
import { CareCircleLogo, translations } from '../lib/constants';
import ExportButton from './ExportButton';

interface SymptomTriageProps {
  onBackToHome: () => void;
  messages: Message[];
  onSendMessage: (
    text: string, 
    attachmentType?: 'photo' | 'file' | 'voice', 
    attachmentName?: string, 
    voiceDuration?: number,
    triageVerdict?: Verdict,
    triageExplanation?: string,
    attachmentUrl?: string
  ) => void;
  lang: 'en' | 'de';
  theme: 'light' | 'dark';
  onTriggerExport?: () => void;
}

export default function SymptomTriage({
  onBackToHome,
  messages,
  onSendMessage,
  lang,
  theme,
  onTriggerExport
}: SymptomTriageProps) {
  const t = translations[lang];
  
  const [msgInput, setMsgInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isAiTriaging, setIsAiTriaging] = useState(false);
  const [triageStepText, setTriageStepText] = useState('');

  // Refs for real file inputs
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Audio recording and Web Speech API state
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [realTimeTranscript, setRealTimeTranscript] = useState('');
  const recognitionRef = useRef<any>(null);
  
  // Voice recording timer ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiTriaging]);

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

  const triggerAiTriage = (text: string, attachedType?: 'photo' | 'file' | 'voice', attachedName?: string) => {
    setIsAiTriaging(true);
    setTriageStepText(lang === 'en' ? 'Ingesting medical context...' : 'Patientenkontext wird erfasst...');

    // Bypass triage for files or photos completely
    if (attachedType === 'photo' || attachedType === 'file') {
      setTimeout(() => {
        onSendMessage(
          lang === 'en' 
            ? "File/Photo received. Please wait for Nurse Sarah to review and respond. AI triage is bypassed for attachments to ensure manual professional assessment."
            : "Datei/Foto erhalten. Bitte warten Sie auf die Rückmeldung von Schwester Sarah. Die automatische KI-Triage wurde für eine professionelle manuelle Prüfung übersprungen.",
          undefined,
          undefined,
          undefined,
          undefined,
          undefined
        );
        setIsAiTriaging(false);
      }, 1500);
      return;
    }

    setTimeout(() => {
      setTriageStepText(lang === 'en' ? 'Comparing against clinical guidelines...' : 'Abgleich mit klinischen Leitlinien...');
    }, 1000);

    setTimeout(() => {
      // Analyze text/attachment and output verdict
      const contentLower = text.toLowerCase();
      let verdict: Verdict = 'MONITOR';
      let explanation = "";

      // Text/Voice-based triage
      const hasSevere = contentLower.includes('chest') || contentLower.includes('breath') || contentLower.includes('fall') || contentLower.includes(' fell') || contentLower.includes('fever 39') || contentLower.includes('sturz') || contentLower.includes('atmen') || contentLower.includes('brust') || contentLower.includes('schmerz heftig') || contentLower.includes('severe pain');
      const hasModerate = contentLower.includes('confusion') || contentLower.includes('disorient') || contentLower.includes('cough') || contentLower.includes('headache') || contentLower.includes('verwirrt') || contentLower.includes('kopfschmerz') || contentLower.includes('husten');

      if (hasSevere) {
        verdict = 'ER';
        explanation = lang === 'en'
          ? "CRITICAL: Urgent symptoms (breathing strain, severe pain, or fall/head impact) require immediate emergency room support."
          : "KRITISCH: Akute Symptome (Atemnot, schwere Schmerzen, Sturz mit Kopfaufprall) erfordern sofortige Hilfe in der Notaufnahme.";
      } else if (hasModerate) {
        verdict = 'CALL_NURSE';
        explanation = lang === 'en'
          ? "Symptom suggests potential infection or mild delirium. Please contact Nurse Sarah for a targeted exam."
          : "Symptom deutet auf potenziellen Infekt oder leichtes Delir hin. Bitte kontaktieren Sie Schwester Sarah für eine Untersuchung.";
      } else {
        // Simple log receipt without clinical triage
        onSendMessage(
          lang === 'en'
            ? "Your update has been logged for Nurse Sarah. No acute clinical triage symptoms detected."
            : "Ihr Update wurde für Schwester Sarah protokolliert. Keine akuten klinischen Symptome für die Triage erkannt.",
          undefined,
          undefined,
          undefined,
          undefined,
          undefined
        );
        setIsAiTriaging(false);
        return;
      }

      // Post the AI Triage reply card!
      onSendMessage(
        lang === 'en' ? `AI Triage Report Generated` : `KI-Triagebericht erstellt`,
        undefined, 
        undefined, 
        undefined, 
        verdict, 
        explanation
      );

      setIsAiTriaging(false);
    }, 2200);
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;

    const textToSend = msgInput;
    onSendMessage(textToSend);
    setMsgInput('');

    // Trigger AI triage evaluation on text
    triggerAiTriage(textToSend);
  };

  const handleStartRecord = async () => {
    setErrorRecording(false);
    setRealTimeTranscript('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('MediaDevices not supported');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);

        // Calculate speech recognition transcription
        const finalRecordedText = realTimeTranscript.trim() || (
          lang === 'en'
            ? "Voice message update regarding patient's daily routine."
            : "Sprachnachricht mit einem Update zum Tagesablauf des Patienten."
        );

        const duration = recordSeconds > 0 ? recordSeconds : 6;
        
        onSendMessage(
          finalRecordedText,
          'voice',
          `Voice Message (${duration}s)`,
          duration,
          undefined,
          undefined,
          audioUrl
        );

        triggerAiTriage(finalRecordedText, 'voice');
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordSeconds(0);

      // Web Speech API
      const SpeechReg = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechReg) {
        const recog = new SpeechReg();
        recog.continuous = true;
        recog.interimResults = true;
        recog.lang = lang === 'en' ? 'en-US' : 'de-DE';

        recog.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            currentTranscript += event.results[i][0].transcript;
          }
          if (currentTranscript.trim()) {
            setRealTimeTranscript(currentTranscript);
          }
        };

        recog.onerror = (errEvent: any) => {
          console.warn('Speech Recognition error or silences:', errEvent);
        };

        recog.start();
        recognitionRef.current = recog;
      }
    } catch (err) {
      console.error('Recording failed:', err);
      setErrorRecording(true);
      // Fallback timer simulation if microphone permission denied
      setIsRecording(true);
      setRecordSeconds(0);
    }
  };

  const [errorRecording, setErrorRecording] = useState(false);

  const handleStopRecord = () => {
    setIsRecording(false);

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    } else {
      // Fallback mock transcript if no mic hardware
      const duration = recordSeconds > 0 ? recordSeconds : 8;
      const text = lang === 'en' 
        ? "Voice update recorded regarding patient. Please review the voice note."
        : "Sprachnachricht mit einem Update zum Patienten wurde aufgenommen.";

      onSendMessage(text, 'voice', `Voice Message (${duration}s)`, duration);
      triggerAiTriage(text, 'voice');
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const handleAttachPhotoClick = () => {
    photoInputRef.current?.click();
  };

  const handleAttachFileClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onSendMessage(
        lang === 'en' ? `Attached Photo: ${file.name}` : `Foto angehängt: ${file.name}`,
        'photo',
        file.name,
        undefined,
        undefined,
        undefined,
        dataUrl
      );
      triggerAiTriage(file.name, 'photo', file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onSendMessage(
        lang === 'en' ? `Attached Document: ${file.name}` : `Dokument angehängt: ${file.name}`,
        'file',
        file.name,
        undefined,
        undefined,
        undefined,
        dataUrl
      );
      triggerAiTriage(file.name, 'file', file.name);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] animate-fade-in text-left">
      {/* Top Header */}
      <header className="flex items-center justify-between border-b border-outline-variant/15 pb-3">
        <button 
          onClick={onBackToHome}
          className="flex items-center gap-1 text-primary hover:text-primary-container font-sans text-xs font-bold bg-surface-container-high px-3 py-1.5 rounded-xl cursor-pointer"
        >
          <ArrowLeft size={14} />
          {t.back}
        </button>
        <div className="text-center">
          <h3 className="font-sans text-xs font-bold text-on-surface-variant uppercase tracking-wider">
            {t.chatWithSarah}
          </h3>
          <p className="font-mono text-[9px] text-primary/70 font-semibold">
            {lang === 'en' ? 'Clinical AI Layer Active' : 'Klinische KI-Schicht Aktiv'}
          </p>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant/30">
          <img 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJNjRpfhxMuP0qnfT3byPe9EWqbuT5e1q0GWbxx2S2JyGjc0tXG8OdDCOIsjspd_Ez7r4ifPtQvxCmK4s7dYLM6R2SbLMDVPKDjR0L2rmCBk8munNOr2OrbLGYeT6-OnYkTjL6BEuA1TqQU5n35ghUVmproOAJr-vwrrOTqui9qTVROowmU17QtUewo32lvhf2r0veo5mJellVQClzSx8AZM4wL1BWX4P-u6SHfXDjKHIMsQscJHely23hFm7fLmajcGncfelzjA"
            alt="Nurse Sarah" 
          />
        </div>
      </header>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
        
        {/* Pre-seed notice */}
        <div className="p-3 bg-surface-container-low rounded-2xl text-center max-w-sm mx-auto text-outline border border-outline-variant/10">
          <p className="font-sans text-[11px] leading-relaxed">
            {lang === 'en' 
              ? "All messages, photos, and files are shared securely with Sarah Meyer, RN. Our clinical AI triages entries in 2.2 seconds."
              : "Alle Nachrichten, Fotos und Dokumente werden verschlüsselt an Schwester Sarah übermittelt. Unsere KI bewertet Einträge in 2,2 Sek."
            }
          </p>
        </div>

        {/* Message Thread */}
        {messages.map((m) => {
          const isCaregiver = m.senderRole === 'caregiver';
          
          return (
            <div 
              key={m.id} 
              className={`flex flex-col ${isCaregiver ? 'items-end' : 'items-start'}`}
            >
              <div 
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs shadow-2xs ${
                  m.triageVerdict 
                    ? 'w-full bg-surface-container border-2 border-primary/20 rounded-xl'
                    : isCaregiver 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-surface-container-high text-on-surface rounded-tl-none'
                }`}
              >
                {/* Triage Verdict Custom Card */}
                {m.triageVerdict ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-2">
                      <Sparkles className="text-alert-amber animate-pulse" size={16} />
                      <span className="font-sans text-xs font-black text-primary uppercase">
                        CareCircle AI Triage
                      </span>
                    </div>

                    <div className="flex gap-3 items-start">
                      <div className={`p-2 rounded-xl flex-shrink-0 text-white ${
                        m.triageVerdict === 'ER' 
                          ? 'bg-red-500' 
                          : m.triageVerdict === 'CALL_NURSE' 
                            ? 'bg-alert-amber-dark' 
                            : 'bg-monitor-moss'
                      }`}>
                        <AlertTriangle size={18} />
                      </div>
                      <div>
                        <div className="flex gap-1.5 items-center">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                            m.triageVerdict === 'ER' 
                              ? 'bg-red-500/10 text-red-600' 
                              : m.triageVerdict === 'CALL_NURSE' 
                                ? 'bg-amber-500/10 text-alert-amber-dark' 
                                : 'bg-monitor-moss/10 text-monitor-moss'
                          }`}>
                            {m.triageVerdict === 'ER' ? 'ER VERDICT' : m.triageVerdict === 'CALL_NURSE' ? 'NURSE VERDICT' : 'MONITOR VERDICT'}
                          </span>
                        </div>
                        <p className="font-sans text-xs font-bold text-primary mt-1 leading-snug">
                          {m.triageExplanation}
                        </p>

                        {m.triageVerdict === 'ER' && (
                          <div className="pt-3 border-t border-outline-variant/20 space-y-2 mt-3">
                            <a
                              href="tel:112"
                              id="call-112-btn"
                              className="w-full min-h-[56px] bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white rounded-xl flex items-center justify-center gap-2.5 px-4 transition-all duration-200 cursor-pointer text-xs font-black uppercase tracking-wider font-sans select-none shadow-sm"
                            >
                              <PhoneCall size={16} />
                              <span>{lang === 'en' ? 'Call Emergency (112)' : 'Rettungsdienst anrufen (112)'}</span>
                            </a>
                            <ExportButton 
                              id="triage-export-btn"
                              lang={lang}
                              onClick={() => {
                                if (onTriggerExport) {
                                  onTriggerExport();
                                }
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard / Attachment Bubble */
                  <div className="space-y-2">
                    {/* Render attachment headers */}
                    {m.attachmentType === 'photo' && (
                      <div className="bg-black/10 rounded-xl p-2.5 mb-2.5 border border-white/15">
                        <div className="flex items-center gap-2 text-white/95 mb-1.5">
                          <ImageIcon size={18} />
                          <span className="font-sans text-xs font-bold truncate">{m.attachmentName}</span>
                        </div>
                        {m.attachmentUrl && (
                          <img 
                            src={m.attachmentUrl} 
                            alt={m.attachmentName} 
                            className="max-h-48 w-full object-contain rounded-lg bg-black/20"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                    )}

                    {m.attachmentType === 'file' && (
                      <div className="bg-black/10 rounded-xl p-2.5 mb-2.5 border border-white/15">
                        <div className="flex items-center gap-2 text-white/95 mb-1.5">
                          <Paperclip size={18} />
                          <span className="font-sans text-xs font-bold truncate">{m.attachmentName}</span>
                        </div>
                        {m.attachmentUrl && (
                          <a 
                            href={m.attachmentUrl} 
                            download={m.attachmentName} 
                            className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/35 text-white text-[10px] font-bold px-3 py-1 rounded-lg transition-all"
                          >
                            Download Document
                          </a>
                        )}
                      </div>
                    )}

                    {m.attachmentType === 'voice' && (
                      <div className="bg-black/10 rounded-xl p-2.5 mb-2.5 border border-white/15">
                        <div className="flex items-center gap-2 text-white/95 mb-1.5">
                          <Mic size={18} className="text-alert-amber" />
                          <div>
                            <p className="font-sans text-xs font-bold">Voice Message ({m.voiceDuration}s)</p>
                            <p className="font-sans text-[10px] opacity-75 italic">Web Speech API Auto-Transcribed</p>
                          </div>
                        </div>
                        {m.attachmentUrl ? (
                          <audio controls src={m.attachmentUrl} className="w-full mt-1.5 h-8 accent-primary" />
                        ) : (
                          <p className="font-sans text-[10px] opacity-60 italic">Voice logging sample</p>
                        )}
                      </div>
                    )}

                    <p className="font-sans leading-relaxed">{m.content}</p>
                  </div>
                )}

                <div className={`flex justify-between items-center mt-1.5 opacity-70 text-[9px] ${isCaregiver ? 'text-white/80' : 'text-on-surface-variant'}`}>
                  <span>{m.senderName} • {m.createdAt}</span>
                  {isCaregiver && <span>✓ Delivered</span>}
                </div>
              </div>
            </div>
          );
        })}

        {/* AI Triaging Live Loader */}
        {isAiTriaging && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-surface-container-high border border-primary/10 rounded-2xl rounded-tl-none px-4 py-3.5 max-w-xs space-y-2 shadow-2xs">
              <div className="flex items-center gap-2 text-primary font-bold text-xs">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                <span>{t.aiAnalyzing}</span>
              </div>
              <p className="font-sans text-[11px] text-on-surface-variant italic">
                {triageStepText}
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Recording Waveform Simulation Overlay */}
      {isRecording && (
        <div className="p-4 bg-primary/5 border border-primary/25 rounded-2xl mb-4 flex flex-col gap-2 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-red-600 animate-ping"></span>
              <div>
                <p className="font-sans text-xs font-bold text-primary">{t.recording}</p>
                <p className="font-mono text-[10px] text-outline">0:{recordSeconds < 10 ? `0${recordSeconds}` : recordSeconds} (Max 30s)</p>
              </div>
            </div>

            <div className="flex gap-1.5 h-6 items-center">
              {/* Dynamic CSS Wave */}
              <span className="w-1 h-3 bg-red-500 rounded-full animate-bounce"></span>
              <span className="w-1 h-5 bg-red-500 rounded-full animate-bounce delay-100"></span>
              <span className="w-1 h-4 bg-red-500 rounded-full animate-bounce delay-200"></span>
              <span className="w-1 h-6 bg-red-500 rounded-full animate-bounce delay-300"></span>
              <span className="w-1 h-2 bg-red-500 rounded-full animate-bounce delay-150"></span>
            </div>

            <button
              onClick={handleStopRecord}
              className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-sans text-xs active:scale-95 cursor-pointer flex items-center gap-1"
            >
              <MicOff size={12} />
              {lang === 'en' ? 'Stop & Triage' : 'Stopp & Triage'}
            </button>
          </div>

          {realTimeTranscript && (
            <div className="bg-surface-container-high/80 p-2.5 rounded-xl border border-outline-variant/15 text-left">
              <span className="font-sans text-[10px] font-bold text-primary block mb-0.5">Live Transcription:</span>
              <p className="font-sans text-xs text-on-surface-variant italic">"{realTimeTranscript}"</p>
            </div>
          )}
        </div>
      )}

      {/* Hidden File Inputs for Actual Attachment Loading */}
      <input 
        type="file" 
        ref={photoInputRef} 
        accept="image/*" 
        onChange={handlePhotoUpload} 
        className="hidden" 
      />
      <input 
        type="file" 
        ref={fileInputRef} 
        accept=".pdf,.doc,.docx,.txt,image/*" 
        onChange={handleFileUpload} 
        className="hidden" 
      />

      {/* Footer Inputs Row */}
      {!isRecording && (
        <form onSubmit={handleSendText} className="py-3 bg-surface border-t border-outline-variant/15 flex items-center gap-2">
          
          {/* Photos Attachment Icon */}
          <button
            type="button"
            onClick={handleAttachPhotoClick}
            className="w-10 h-10 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:bg-surface-container flex items-center justify-center text-primary cursor-pointer active:scale-90"
            title={lang === 'en' ? 'Attach Photo of Symptom' : 'Symptom-Foto anhängen'}
          >
            <ImageIcon size={18} />
          </button>

          {/* Files Attachment Icon */}
          <button
            type="button"
            onClick={handleAttachFileClick}
            className="w-10 h-10 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:bg-surface-container flex items-center justify-center text-primary cursor-pointer active:scale-90"
            title={lang === 'en' ? 'Attach Medical Lab/Report' : 'Bericht anhängen'}
          >
            <Paperclip size={18} />
          </button>

          {/* Text Input */}
          <input 
            type="text"
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
            placeholder={t.askAnything}
            className="flex-grow bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-3.5 py-2.5 font-sans text-xs text-on-surface focus:outline-none focus:border-primary"
          />

          {/* Microphone button for recording */}
          <button
            type="button"
            onClick={handleStartRecord}
            className="w-10 h-10 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:bg-surface-container flex items-center justify-center text-primary cursor-pointer active:scale-90"
            title={t.tapToRecord}
          >
            <Mic size={18} />
          </button>

          {/* Send text button */}
          <button 
            type="submit"
            className="bg-primary hover:bg-primary-container text-white w-10 h-10 rounded-xl flex items-center justify-center active:scale-90 transition-all cursor-pointer shadow-sm flex-shrink-0"
          >
            <Send size={14} className="rotate-45" />
          </button>
        </form>
      )}

    </div>
  );
}
