"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Clock,
  Heart,
  Brain,
  Sparkles,
  Shield,
  Compass,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Phone,
  Mail,
  ShieldCheck,
  MapPin,
  Globe,
  MessageCircle,
  Check,
} from "lucide-react";
import { submitConsultationBooking } from "@/lib/bookings/actions";
import { TimeSlot } from "@/lib/supabase/types";
import { getWhatsAppUrl, CONTACT_INFO } from "@/components/SocialIcons";

interface ProfessionalOption {
  id: string;
  name: string;
  designation: string;
}

interface ConsultationBookingEngineProps {
  professionals: ProfessionalOption[];
  preselectedService?: string;
  preselectedProfessional?: string;
}

// --------------------------------------------------------------------------
// HELPERS
// --------------------------------------------------------------------------
function getInitialDates() {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const max = new Date();
  max.setDate(max.getDate() + 60);
  const maxDateStr = max.toISOString().split("T")[0];

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (tomorrow.getDay() === 0) {
    tomorrow.setDate(tomorrow.getDate() + 1);
  }
  const selectedDate = tomorrow.toISOString().split("T")[0];

  return { todayStr, maxDateStr, selectedDate };
}

const SERVICE_LIST = [
  {
    id: "General Consultation",
    title: "General Consultation / Exploratory",
    desc: "An initial 50-minute clinical intake session to determine your best care pathway.",
    icon: ShieldCheck,
    recommended: true,
  },
  {
    id: "Counselling",
    title: "Counselling",
    desc: "Confidential dialogue for emotional clarity, coping and self-understanding.",
    icon: Heart,
    recommended: false,
  },
  {
    id: "Psychotherapy",
    title: "Cognitive Psychotherapy (CBT/REBT)",
    desc: "Evidence-informed cognitive restructuring for anxiety and mood patterns.",
    icon: Brain,
    recommended: false,
  },
  {
    id: "Hypnotherapy",
    title: "Hypnotherapy",
    desc: "Subconscious alignment, somatic ease & nervous system reset.",
    icon: Sparkles,
    recommended: false,
  },
  {
    id: "Online Rehabilitation",
    title: "Online Rehabilitation",
    desc: "Neurodevelopmental guidance, psychosocial & rehabilitation counselling.",
    icon: Shield,
    recommended: false,
  },
  {
    id: "Renewal",
    title: "Renewal Programme",
    desc: "Holistic recovery pathway for deep burnout, grief & life transitions.",
    icon: Compass,
    recommended: false,
  },
];

const MODE_OPTIONS = [
  { id: "Online Video Consultation" as const, label: "Online Video", icon: Globe },
  { id: "In-Person (Indore Clinic)" as const, label: "In-Person (Indore)", icon: MapPin },
  { id: "Phone Call" as const, label: "Phone Call", icon: Phone },
];

// --------------------------------------------------------------------------
// COMPONENT
// --------------------------------------------------------------------------
export default function ConsultationBookingEngine({
  professionals,
  preselectedService,
  preselectedProfessional,
}: ConsultationBookingEngineProps) {
  // Flow: Step 1 = Your Info + Service, Step 2 = Date & Time, Step 3 = Confirmation
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // --- Step 1: Service + Professional + Contact + Mode ---
  const [service, setService] = useState<string>(preselectedService || "General Consultation");
  const [professionalId, setProfessionalId] = useState<string>(
    preselectedProfessional || (professionals[0]?.id ?? "")
  );
  const [mode, setMode] = useState<
    "Online Video Consultation" | "In-Person (Indore Clinic)" | "Phone Call"
  >("Online Video Consultation");
  const [clientName, setClientName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [privacyConsent, setPrivacyConsent] = useState<boolean>(false);

  // --- Step 2: Date & Time ---
  const initialDates = useMemo(() => getInitialDates(), []);
  const [selectedDate, setSelectedDate] = useState<string>(initialDates.selectedDate);
  const [todayStr] = useState<string>(initialDates.todayStr);
  const [maxDateStr] = useState<string>(initialDates.maxDateStr);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState<boolean>(false);

  // --- Submission ---
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmationData, setConfirmationData] = useState<{
    booking_reference: string;
    client_name: string;
    service: string;
    mode: string;
    start_at: string;
    end_at: string;
    status: string;
  } | null>(null);

  // Step 1 inline validation
  const [step1Touched, setStep1Touched] = useState(false);

  // Scroll to top on step change
  const goToStep = useCallback((s: 1 | 2 | 3) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch slots whenever selectedDate or professionalId changes (only relevant on Step 2)
  useEffect(() => {
    if (step !== 2) return;
    let isMounted = true;
    async function fetchSlots() {
      if (!selectedDate) return;
      setIsLoadingSlots(true);
      setSelectedSlot(null);
      try {
        const query = new URLSearchParams({
          date: selectedDate,
          ...(professionalId ? { professional_id: professionalId } : {}),
        });
        const res = await fetch(`/api/bookings/slots?${query.toString()}`);
        const data = await res.json();
        if (isMounted) {
          if (data.slots) {
            setAvailableSlots(data.slots);
            const firstAvail = data.slots.find((s: TimeSlot) => s.is_available);
            if (firstAvail) setSelectedSlot(firstAvail);
          } else {
            setAvailableSlots([]);
          }
        }
      } catch (err) {
        console.error("Error fetching available slots:", err);
        if (isMounted) setAvailableSlots([]);
      } finally {
        if (isMounted) setIsLoadingSlots(false);
      }
    }
    fetchSlots();
    return () => {
      isMounted = false;
    };
  }, [selectedDate, professionalId, step]);

  // Step 1 validation
  const step1Valid = useMemo(() => {
    const nameOk = clientName.trim().length >= 2;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneOk = phone.trim().length >= 8;
    const consentOk = privacyConsent;
    return { nameOk, emailOk, phoneOk, consentOk, allValid: nameOk && emailOk && phoneOk && consentOk };
  }, [clientName, email, phone, privacyConsent]);

  const handleStep1Continue = () => {
    setStep1Touched(true);
    if (!step1Valid.allValid) return;
    goToStep(2);
  };

  // Final submission
  const handleSubmitBooking = async () => {
    if (!selectedSlot) {
      setSubmissionError("Please select a valid consultation time slot.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);
    setFieldErrors({});

    const result = await submitConsultationBooking({
      client_name: clientName,
      email,
      phone,
      service,
      professional_id: professionalId || null,
      mode,
      start_at: selectedSlot.start_at,
      end_at: selectedSlot.end_at,
      message,
      privacy_consent: true,
    });

    setIsSubmitting(false);

    if (result.success && result.data) {
      setConfirmationData(result.data);
      goToStep(3);
    } else {
      setSubmissionError(result.error || "An error occurred during booking.");
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
    }
  };

  const selectedProfObj = professionals.find((p) => p.id === professionalId);
  const selectedServiceObj = SERVICE_LIST.find((s) => s.id === service);

  // ========================================================================
  // STEP 3: CONFIRMATION SCREEN
  // ========================================================================
  if (step === 3 && confirmationData) {
    const startObj = new Date(confirmationData.start_at);
    const endObj = new Date(confirmationData.end_at);
    const formattedDate = startObj.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const formattedStartTime = startObj.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const formattedEndTime = endObj.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const whatsappMsg = `Hi, I just booked a consultation (Ref: ${confirmationData.booking_reference}) for ${confirmationData.service}. Looking forward to it!`;

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-[#B58B50]/30 shadow-2xl text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
        <div className="w-20 h-20 rounded-full bg-[#173D34] text-[#DFBD83] flex items-center justify-center mx-auto border-2 border-[#B58B50]/40 shadow-md">
          <CheckCircle2 className="w-10 h-10 text-[#DFBD83]" />
        </div>

        <div>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#B58B50] block">
            Booking Request Received
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#173D34] mt-1">
            Your consultation request has been received.
          </h2>
          <p className="text-sm text-[#59675F] font-light mt-2 max-w-lg mx-auto">
            Thank you, <strong className="text-[#173D34] font-medium">{confirmationData.client_name}</strong>. Our admissions coordinator will review and confirm your scheduled time slot within 24 hours.
          </p>
        </div>

        {/* Reference & Details Card */}
        <div className="p-6 rounded-2xl bg-[#F7F5EF] border border-[#B58B50]/20 text-left space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8EDE4]">
            <span className="text-xs text-[#59675F] uppercase tracking-wider font-semibold">
              Booking Reference
            </span>
            <span className="font-mono text-sm font-bold text-[#173D34] bg-[#E8EDE4] px-3 py-1 rounded-md">
              {confirmationData.booking_reference}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#59675F]">Consultation Service</span>
            <span className="font-medium text-[#173D34]">{confirmationData.service}</span>
          </div>

          {selectedProfObj && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#59675F]">Practitioner</span>
              <span className="font-medium text-[#173D34]">{selectedProfObj.name}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#59675F]">Date</span>
            <span className="font-medium text-[#173D34]">{formattedDate}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#59675F]">Time Window</span>
            <span className="font-medium text-[#173D34]">
              {formattedStartTime} – {formattedEndTime} (IST)
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#59675F]">Format / Mode</span>
            <span className="font-medium text-[#173D34]">{confirmationData.mode}</span>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E8EDE4]">
            <span className="text-[#59675F]">Initial Status</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold text-[11px]">
              {confirmationData.status}
            </span>
          </div>
        </div>

        {/* Confidentiality Reminder */}
        <div className="flex items-center justify-center gap-2 text-xs text-[#59675F]">
          <ShieldCheck className="w-4 h-4 text-[#B58B50]" />
          <span>Strictly Confidential · Professional Clinical Standards</span>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={getWhatsAppUrl(whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1EBE5A] text-white text-xs font-semibold tracking-wide transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Message Us on WhatsApp</span>
          </a>
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#173D34] text-[#F7F5EF] hover:bg-[#102E27] text-xs font-semibold tracking-wide transition-all text-center"
          >
            Return to Homepage
          </Link>
          <button
            onClick={() => {
              setConfirmationData(null);
              setClientName("");
              setEmail("");
              setPhone("");
              setMessage("");
              setPrivacyConsent(false);
              setStep1Touched(false);
              setSelectedSlot(null);
              goToStep(1);
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#B58B50]/30 hover:border-[#B58B50] text-[#173D34] text-xs font-medium tracking-wide transition-all"
          >
            Book Another Session
          </button>
        </div>
      </div>
    );
  }

  // ========================================================================
  // MAIN FLOW (Steps 1 & 2)
  // ========================================================================
  const stepLabels = [
    { num: 1, label: "Your Details & Service" },
    { num: 2, label: "Date & Time" },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8EDE4] text-[#173D34] text-xs font-semibold uppercase tracking-widest mb-3">
          <CalendarIcon className="w-3.5 h-3.5 text-[#B58B50]" />
          <span>Clinical &amp; Therapeutic Intake</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#173D34] tracking-tight">
          Let&apos;s Begin With a Conversation.
        </h1>
        <p className="font-sans text-xs sm:text-sm text-[#59675F] font-light mt-2 max-w-lg mx-auto leading-relaxed">
          Book your confidential consultation in two simple steps.
        </p>

        {/* 2-Step Progress Indicator */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 mt-6 text-xs">
          {stepLabels.map((s, i) => {
            const isDone = step > s.num;
            const isCurrent = step === s.num;
            return (
              <React.Fragment key={s.num}>
                {i > 0 && (
                  <div className={`hidden sm:block w-12 h-px ${isDone ? "bg-[#B58B50]" : "bg-[#E8EDE4]"}`} />
                )}
                <button
                  onClick={() => {
                    if (isDone) goToStep(s.num as 1 | 2);
                  }}
                  disabled={!isDone && !isCurrent}
                  className={`flex items-center gap-1.5 font-medium transition-colors ${
                    isDone ? "text-[#B58B50] cursor-pointer" : isCurrent ? "text-[#173D34] font-bold" : "text-[#59675F]/50 cursor-default"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] transition-all ${
                      isDone
                        ? "bg-[#B58B50] text-white"
                        : isCurrent
                        ? "bg-[#173D34] text-[#DFBD83]"
                        : "bg-[#E8EDE4] text-[#59675F]"
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5" /> : s.num}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Flow Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#B58B50]/20 shadow-xl">

        {/* ================================================================ */}
        {/* STEP 1: SERVICE + MODE + CONTACT DETAILS                        */}
        {/* ================================================================ */}
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in duration-200">

            {/* --- Section A: Consultation Service --- */}
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#173D34] mb-1">
                Choose Your Consultation Service
              </h2>
              <p className="text-xs sm:text-sm text-[#59675F] font-light">
                Not sure where to start? We recommend the exploratory consultation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICE_LIST.map((s) => {
                const Icon = s.icon;
                const isSelected = service === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => setService(s.id)}
                    className={`relative p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? "bg-[#173D34] text-white border-[#B58B50] shadow-md"
                        : "bg-[#F7F5EF]/60 hover:bg-[#F7F5EF] border-[#E8EDE4] text-[#24352D]"
                    }`}
                  >
                    {s.recommended && !isSelected && (
                      <span className="absolute -top-2.5 right-3 px-2 py-0.5 bg-[#B58B50] text-white text-[10px] font-semibold rounded-full tracking-wide uppercase">
                        Recommended
                      </span>
                    )}
                    <div
                      className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-[#102E27] text-[#DFBD83]"
                          : "bg-white text-[#173D34] border border-[#B58B50]/20"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className={`text-sm font-medium ${isSelected ? "text-white" : "text-[#173D34]"}`}>
                        {s.title}
                      </h3>
                      <p className={`text-xs mt-0.5 leading-relaxed ${isSelected ? "text-[#E8EDE4]/80 font-light" : "text-[#59675F]"}`}>
                        {s.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* --- Section B: Mode of Consultation --- */}
            <div className="pt-5 border-t border-[#E8EDE4]">
              <label className="block text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-2">
                How Would You Like to Connect? *
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {MODE_OPTIONS.map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`p-3 rounded-xl border text-xs font-medium flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all ${
                        mode === m.id
                          ? "bg-[#173D34] text-[#DFBD83] border-[#B58B50]"
                          : "bg-[#F7F5EF] text-[#24352D] border-[#E8EDE4] hover:bg-[#E8EDE4]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="text-center leading-tight">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* --- Section C: Preferred Professional (Optional) --- */}
            <div className="pt-5 border-t border-[#E8EDE4]">
              <h3 className="text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-1">
                Preferred Professional (Optional)
              </h3>
              <p className="text-[11px] text-[#59675F] font-light mb-3">
                Leave as &ldquo;First Available&rdquo; for the earliest appointment.
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setProfessionalId("")}
                  className={`px-3.5 py-2 rounded-full border text-xs font-medium transition-all ${
                    professionalId === ""
                      ? "bg-[#173D34] text-[#DFBD83] border-[#B58B50]"
                      : "bg-[#F7F5EF]/60 text-[#24352D] border-[#E8EDE4] hover:bg-[#F7F5EF]"
                  }`}
                >
                  First Available
                </button>
                {professionals.map((prof) => (
                  <button
                    key={prof.id}
                    type="button"
                    onClick={() => setProfessionalId(prof.id)}
                    className={`px-3.5 py-2 rounded-full border text-xs font-medium transition-all ${
                      professionalId === prof.id
                        ? "bg-[#173D34] text-[#DFBD83] border-[#B58B50]"
                        : "bg-[#F7F5EF]/60 text-[#24352D] border-[#E8EDE4] hover:bg-[#F7F5EF]"
                    }`}
                  >
                    {prof.name}
                  </button>
                ))}
              </div>
            </div>

            {/* --- Section D: Contact Details --- */}
            <div className="pt-5 border-t border-[#E8EDE4] space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-0.5">
                  Your Contact Information
                </h3>
                <p className="text-[11px] text-[#59675F] font-light">
                  All details are kept strictly confidential under clinical privacy regulations.
                </p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Priyadarshini Sharma"
                  className={`w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] border text-xs text-[#24352D] focus:border-[#B58B50] focus:bg-white focus:outline-none ${
                    step1Touched && !step1Valid.nameOk ? "border-red-400" : "border-[#B58B50]/30"
                  }`}
                />
                {step1Touched && !step1Valid.nameOk && (
                  <p className="text-[11px] text-red-600 mt-1">Please enter your full name (minimum 2 characters)</p>
                )}
                {fieldErrors.client_name && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.client_name}</p>
                )}
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#B58B50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@email.com"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5EF] border text-xs text-[#24352D] focus:border-[#B58B50] focus:bg-white focus:outline-none ${
                        step1Touched && !step1Valid.emailOk ? "border-red-400" : "border-[#B58B50]/30"
                      }`}
                    />
                  </div>
                  {step1Touched && !step1Valid.emailOk && (
                    <p className="text-[11px] text-red-600 mt-1">Please provide a valid email address</p>
                  )}
                  {fieldErrors.email && (
                    <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#B58B50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5EF] border text-xs text-[#24352D] focus:border-[#B58B50] focus:bg-white focus:outline-none ${
                        step1Touched && !step1Valid.phoneOk ? "border-red-400" : "border-[#B58B50]/30"
                      }`}
                    />
                  </div>
                  {step1Touched && !step1Valid.phoneOk && (
                    <p className="text-[11px] text-red-600 mt-1">Please provide a valid contact number (minimum 8 digits)</p>
                  )}
                  {fieldErrors.phone && (
                    <p className="text-[11px] text-red-600 mt-1">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>

              {/* Optional Context */}
              <div>
                <label className="block text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-1.5">
                  Brief Context or Goals (Optional)
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share any key background, primary concerns, or scheduling preferences..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#B58B50]/30 text-xs text-[#24352D] focus:border-[#B58B50] focus:bg-white focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* --- Privacy Consent --- */}
            <div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 text-[#173D34] focus:ring-[#B58B50]"
                />
                <span className="text-xs text-[#59675F] leading-relaxed">
                  I understand that this consultation request is handled under strict professional confidentiality. I consent to being contacted by Nair&apos;s Epigenetic Wellness via email or phone/WhatsApp to confirm this appointment.
                </span>
              </label>
              {step1Touched && !step1Valid.consentOk && (
                <p className="text-[11px] text-red-600 mt-1 ml-7">You must accept the confidentiality agreement to continue</p>
              )}
            </div>

            {/* --- Continue CTA --- */}
            <div className="pt-5 border-t border-[#E8EDE4] flex justify-end">
              <button
                type="button"
                onClick={handleStep1Continue}
                className="px-8 py-3.5 rounded-full bg-[#173D34] hover:bg-[#102E27] text-[#DFBD83] hover:text-white text-xs font-semibold tracking-wide transition-all flex items-center gap-2 shadow-md cursor-pointer"
              >
                <span>Choose Your Time Slot</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* STEP 2: DATE & TIME SELECTION                                    */}
        {/* ================================================================ */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-200">

            {/* Summary Strip showing Step 1 selections */}
            <div className="p-4 rounded-2xl bg-[#F7F5EF] border border-[#B58B50]/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <div>
                <span className="text-[#59675F]">Service: </span>
                <span className="font-medium text-[#173D34]">{selectedServiceObj?.title}</span>
              </div>
              <div>
                <span className="text-[#59675F]">Mode: </span>
                <span className="font-medium text-[#173D34]">
                  {MODE_OPTIONS.find((m) => m.id === mode)?.label}
                </span>
              </div>
              <div>
                <span className="text-[#59675F]">Client: </span>
                <span className="font-medium text-[#173D34]">{clientName}</span>
              </div>
              {selectedProfObj && (
                <div>
                  <span className="text-[#59675F]">Practitioner: </span>
                  <span className="font-medium text-[#173D34]">{selectedProfObj.name}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="ml-auto text-[#B58B50] hover:text-[#173D34] font-medium underline underline-offset-2 transition-colors"
              >
                Edit
              </button>
            </div>

            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#173D34] mb-1">
                Choose Your Date &amp; Time
              </h2>
              <p className="text-xs sm:text-sm text-[#59675F] font-light">
                Consultations are 50 minutes. All times in IST (UTC+5:30). Closed on Sundays.
              </p>
            </div>

            {/* Date Input */}
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-[#173D34] uppercase tracking-wider mb-2">
                Consultation Date *
              </label>
              <div className="relative">
                <CalendarIcon className="w-4 h-4 text-[#B58B50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  min={todayStr}
                  max={maxDateStr}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#B58B50]/30 text-xs font-medium text-[#173D34] focus:outline-none focus:border-[#B58B50]"
                />
              </div>
            </div>

            {/* Slots Grid */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#173D34]">
                  Available Slots for {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}
                </span>
                {isLoadingSlots && (
                  <span className="text-xs text-[#B58B50] flex items-center gap-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Fetching availability...</span>
                  </span>
                )}
              </div>

              {isLoadingSlots ? (
                <div className="py-12 text-center text-xs text-[#59675F]">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#B58B50]" />
                  <span>Checking calendar slots...</span>
                </div>
              ) : availableSlots.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {availableSlots.map((slot, idx) => {
                    const isSelected = selectedSlot?.start_at === slot.start_at;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!slot.is_available}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 rounded-xl text-center text-xs font-medium transition-all border ${
                          !slot.is_available
                            ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through"
                            : isSelected
                            ? "bg-[#173D34] text-[#DFBD83] border-[#B58B50] shadow-md ring-2 ring-[#B58B50]/30"
                            : "bg-[#F7F5EF] hover:bg-[#E8EDE4] text-[#173D34] border-[#B58B50]/20"
                        }`}
                      >
                        <Clock className={`w-3.5 h-3.5 mx-auto mb-1 ${isSelected ? "text-[#DFBD83]" : "text-[#B58B50]"}`} />
                        <span>{slot.time_label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-[#F7F5EF] text-center text-xs text-[#59675F] space-y-2">
                  <AlertCircle className="w-6 h-6 text-[#B58B50] mx-auto" />
                  <p className="font-medium text-[#173D34]">No slots available on this date.</p>
                  <p className="font-light">
                    The clinic is closed on Sundays and gazetted holidays. Please choose another weekday.
                  </p>
                </div>
              )}
            </div>

            {/* Error Banner */}
            {submissionError && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{submissionError}</span>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="pt-5 border-t border-[#E8EDE4] flex items-center justify-between">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="px-6 py-3 rounded-full border border-[#B58B50]/30 hover:border-[#B58B50] text-[#173D34] text-xs font-medium tracking-wide transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                disabled={!selectedSlot || isSubmitting}
                onClick={handleSubmitBooking}
                className="px-8 py-3.5 rounded-full bg-[#173D34] hover:bg-[#102E27] text-[#DFBD83] hover:text-white text-xs font-semibold tracking-wide transition-all flex items-center gap-2 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#DFBD83]" />
                    <span>Confirming Appointment...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Consultation</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
