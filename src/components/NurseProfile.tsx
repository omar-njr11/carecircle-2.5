import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Send, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  FileSpreadsheet
} from 'lucide-react';
import { Message } from '../types';
import ContinuityTracker from './ContinuityTracker';

interface NurseProfileProps {
  onBackToHome: () => void;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onBookConsult: (dateTime: string) => void;
  bookingStatus: string | null;
  initialMessageText?: string;
  onClearInitialMessage?: () => void;
}

export default function NurseProfile({
  onBackToHome,
  messages,
  onSendMessage,
  onBookConsult,
  bookingStatus,
  initialMessageText,
  onClearInitialMessage
}: NurseProfileProps) {
  const [showChatModal, setShowChatModal] = useState(initialMessageText ? true : false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [msgInput, setMsgInput] = useState(initialMessageText || '');
  const [selectedDate, setSelectedDate] = useState('2026-07-22');
  const [selectedTime, setSelectedTime] = useState('10:00 AM');

  const handleOpenChat = () => {
    setShowChatModal(true);
    if (initialMessageText) {
      setMsgInput(initialMessageText);
    }
  };

  const handleSendMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;

    onSendMessage(msgInput);
    setMsgInput('');
    if (onClearInitialMessage) onClearInitialMessage();
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBookConsult(`${selectedDate} at ${selectedTime}`);
    setShowBookModal(false);
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onBackToHome}
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-high transition-colors active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="text-primary" size={20} />
        </button>
        <h1 className="font-sans text-lg font-extrabold text-primary tracking-tight">CareCircle</h1>
        <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container">
          <img 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJNjRpfhxMuP0qnfT3byPe9EWqbuT5e1q0GWbxx2S2JyGjc0tXG8OdDCOIsjspd_Ez7r4ifPtQvxCmK4s7dYLM6R2SbLMDVPKDjR0L2rmCBk8munNOr2OrbLGYeT6-OnYkTjL6BEuA1TqQU5n35ghUVmproOAJr-vwrrOTqui9qTVROowmU17QtUewo32lvhf2r0veo5mJellVQClzSx8AZM4wL1BWX4P-u6SHfXDjKHIMsQscJHely23hFm7fLmajcGncfelzjA"
            alt="Joanna's Relative" 
          />
        </div>
      </div>

      {/* Professional Profile Card with Continuity Tracker */}
      <ContinuityTracker
        assignedAt="2026-01-22T08:00:00Z"
        nurseName="Nurse Sarah Meyer"
        agencyName="Berlin Care Partners"
        averageResponseTime="1h 23m"
        variant="caregiver_profile"
        onMessageNurse={handleOpenChat}
      />

      {/* Stats Bento Grid */}
      <section className="grid grid-cols-2 gap-3">
        <div className="bg-surface-container-lowest/80 p-4 rounded-2xl border border-light-sage/20 flex flex-col items-center justify-center text-center shadow-2xs">
          <span className="font-sans text-2xl font-black text-primary">8+</span>
          <span className="font-sans text-xs text-on-surface-variant font-medium">Years Exp.</span>
        </div>
        <div className="bg-surface-container-lowest/80 p-4 rounded-2xl border border-light-sage/20 flex flex-col items-center justify-center text-center shadow-2xs">
          <span className="font-sans text-2xl font-black text-primary">4.9</span>
          <span className="font-sans text-xs text-on-surface-variant font-medium">Rating</span>
        </div>
      </section>

      {/* Bio & Expertise */}
      <section className="space-y-4 text-left">
        <div className="space-y-1.5">
          <h3 className="font-sans text-sm font-extrabold text-primary uppercase tracking-wider">About</h3>
          <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
            Specializing in geriatric care and family support for 8 years. Sarah provides a steadfast anchor for families navigating complex medical transitions, combining clinical excellence with a compassionate, human-backed approach.
          </p>
        </div>

        {/* Specialties */}
        <div className="space-y-2">
          <h3 className="font-sans text-sm font-extrabold text-primary uppercase tracking-wider">Specialties</h3>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-3 py-1 bg-primary/5 text-primary border border-primary/10 rounded-xl text-xs font-semibold">Geriatric Health</span>
            <span className="px-3 py-1 bg-primary/5 text-primary border border-primary/10 rounded-xl text-xs font-semibold">Post-Op Recovery</span>
            <span className="px-3 py-1 bg-primary/5 text-primary border border-primary/10 rounded-xl text-xs font-semibold">Family Mediation</span>
            <span className="px-3 py-1 bg-primary/5 text-primary border border-primary/10 rounded-xl text-xs font-semibold">Medication Management</span>
          </div>
        </div>
      </section>

      {/* Action Section */}
      <section className="flex flex-col gap-2.5">
        <button 
          onClick={handleOpenChat}
          className="w-full h-12 bg-primary hover:bg-primary-container text-white rounded-2xl font-bold font-sans text-sm flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer"
        >
          <Send size={14} className="rotate-45" />
          Send a Message
        </button>

        <button 
          onClick={() => setShowBookModal(true)}
          className="w-full h-12 border-2 border-primary text-primary rounded-2xl font-bold font-sans text-sm flex items-center justify-center gap-2 hover:bg-surface-container transition-all active:scale-95 cursor-pointer"
        >
          <Calendar size={14} />
          Book Consultation
        </button>

        {bookingStatus && (
          <div className="p-3 bg-monitor-moss/10 text-monitor-moss border border-monitor-moss/20 rounded-xl text-xs text-center font-semibold">
            {bookingStatus}
          </div>
        )}
      </section>

      {/* Triage Verdict Hint Card */}
      <section className="bg-monitor-moss text-white p-4 rounded-2xl flex items-center gap-3.5 shadow-sm text-left">
        <div className="bg-white/20 p-2 rounded-full flex-shrink-0">
          <FileSpreadsheet size={20} />
        </div>
        <div>
          <h4 className="font-sans text-sm font-extrabold leading-tight">Review Patient Care Log</h4>
          <p className="font-sans text-xs opacity-90 mt-0.5">
            Sarah recently updated the medication record. Tap 'Care Log' to review.
          </p>
        </div>
      </section>

      {/* Chat Thread Modal */}
      {showChatModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs z-50 flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-t-3xl sm:rounded-3xl max-w-lg w-full h-[85vh] sm:h-[650px] flex flex-col border border-outline-variant/30 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-primary text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="presence-ring w-9 h-9 rounded-full flex-shrink-0">
                  <img 
                    className="w-full h-full object-cover rounded-full" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJNjRpfhxMuP0qnfT3byPe9EWqbuT5e1q0GWbxx2S2JyGjc0tXG8OdDCOIsjspd_Ez7r4ifPtQvxCmK4s7dYLM6R2SbLMDVPKDjR0L2rmCBk8munNOr2OrbLGYeT6-OnYkTjL6BEuA1TqQU5n35ghUVmproOAJr-vwrrOTqui9qTVROowmU17QtUewo32lvhf2r0veo5mJellVQClzSx8AZM4wL1BWX4P-u6SHfXDjKHIMsQscJHely23hFm7fLmajcGncfelzjA"
                    alt="Nurse Sarah" 
                  />
                </div>
                <div className="text-left">
                  <h3 className="font-sans text-sm font-extrabold leading-tight">Nurse Sarah Meyer</h3>
                  <p className="font-sans text-[10px] opacity-80 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-alert-amber animate-pulse"></span>
                    2h SLA Active (Usually replies in 15m)
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowChatModal(false);
                  if (onClearInitialMessage) onClearInitialMessage();
                }}
                className="text-white hover:text-white/80 font-sans text-xs font-bold bg-white/10 px-3 py-1 rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-grow overflow-y-auto p-4 space-y-3.5 bg-background">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-on-surface-variant font-sans text-xs">
                  No past messages. Start typing below to speak with Sarah.
                </div>
              ) : (
                messages.map((m) => (
                  <div 
                    key={m.id} 
                    className={`flex ${m.senderRole === 'caregiver' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs shadow-2xs text-left ${
                        m.senderRole === 'caregiver' 
                          ? 'bg-primary text-white rounded-tr-none' 
                          : 'bg-surface-container-high text-on-surface rounded-tl-none'
                      }`}
                    >
                      <p className="font-sans leading-relaxed">{m.content}</p>
                      <div className="flex justify-between items-center mt-1.5 opacity-70">
                        <span className="font-mono text-[9px]">{m.createdAt}</span>
                        {m.senderRole === 'caregiver' && <span className="font-sans text-[9px]">✓ Delivered</span>}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Chat Input Footer */}
            <form onSubmit={handleSendMessageSubmit} className="p-3 bg-surface border-t border-outline-variant/20 flex gap-2">
              <input 
                type="text"
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                placeholder="Ask Sarah a health or medication question..."
                className="flex-grow bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-4 py-2.5 font-sans text-xs text-on-surface focus:outline-none focus:border-primary"
              />
              <button 
                type="submit"
                className="bg-primary hover:bg-primary-container text-white w-10 h-10 rounded-xl flex items-center justify-center active:scale-90 transition-all cursor-pointer shadow-sm flex-shrink-0"
              >
                <Send size={14} className="rotate-45" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Book Consult Modal */}
      {showBookModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
          <form onSubmit={handleBookSubmit} className="bg-surface-container-lowest rounded-3xl p-6 max-w-sm w-full border border-outline-variant/30 shadow-lg space-y-4">
            <h3 className="font-sans text-lg font-bold text-primary flex items-center gap-2">
              <Calendar className="text-primary" size={20} />
              Book Consult with Sarah
            </h3>

            <div className="space-y-3 text-left">
              <div className="space-y-1">
                <label className="font-sans text-xs font-semibold text-on-surface-variant block">Select Date</label>
                <input 
                  type="date"
                  required
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-xl px-3 py-2 font-sans text-sm text-on-surface"
                />
              </div>

              <div className="space-y-1">
                <label className="font-sans text-xs font-semibold text-on-surface-variant block">Select Available Slot</label>
                <select 
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-xl px-3 py-2 font-sans text-sm text-on-surface focus:outline-none"
                >
                  <option value="09:00 AM">09:00 AM (Early check-in)</option>
                  <option value="10:00 AM">10:00 AM (Available)</option>
                  <option value="11:30 AM">11:30 AM (Available)</option>
                  <option value="02:00 PM">02:00 PM (Afternoon check-in)</option>
                  <option value="04:30 PM">04:30 PM (Last slot)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button 
                type="button" 
                onClick={() => setShowBookModal(false)}
                className="flex-1 border-2 border-outline-variant/40 text-on-surface-variant font-semibold rounded-xl py-2 font-sans text-sm hover:bg-surface active:scale-95 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-grow bg-primary hover:bg-primary-container text-white font-bold rounded-xl py-2 font-sans text-sm shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                Request Slot
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
