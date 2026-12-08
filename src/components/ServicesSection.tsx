"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Sparkles, Sun, Brain, Heart, Compass, Shield, ClipboardList } from "lucide-react";

interface ServicesSectionProps {
  onOpenBooking: (serviceName?: string) => void;
}

export default function ServicesSection({ onOpenBooking }: ServicesSectionProps) {
  const services = [
    {
      id: "counselling",
      number: "01",
      category: "therapy",
      title: "Counselling",
      subtitle: "Personal, Relational & Transitional Guidance",
      description:
        "A supportive, confidential space to explore personal concerns, emotional difficulties, relationship dynamics, career crossroads, and life transitions.",
      modalities: ["Person-Centered Approach", "Solution-Focused", "Cognitive Reframing"],
      format: "Online & In-Person",
      bestFor: "Stress, relationship strain, grief, life adjustments, clarity",
      icon: Heart,
    },
    {
      id: "psychotherapy",
      number: "02",
      category: "therapy",
      title: "Psychotherapy",
      subtitle: "In-Depth Pattern Analysis & Cognitive Healing",
      description:
        "Evidence-informed psychological therapies tailored to understand deep-seated patterns in thoughts, emotions, core beliefs, and behavioural loops.",
      modalities: ["CBT", "REBT", "DBT Skills", "ACT", "IPT", "EFT"],
      format: "Online & In-Person",
      bestFor: "Chronic anxiety, persistent low mood, emotional dysregulation, self-esteem",
      icon: Brain,
    },
    {
      id: "hypnotherapy",
      number: "03",
      category: "clinical",
      title: "Hypnotherapy",
      subtitle: "Collaborative Focused Attention & Deep Relaxation",
      description:
        "A structured, clinical modality using guided focused attention and somatic calm to address subconscious blocks, habits, psychosomatic stress, and fear responses.",
      modalities: ["Clinical Trance Induction", "Ericksonian Metaphor", "Somatic Calming"],
      format: "In-Person & Select Online",
      bestFor: "Phobias, stress manifestations, sleep habits, performance anxiety",
      icon: Sparkles,
    },
    {
      id: "rehabilitation",
      number: "04",
      category: "clinical",
      title: "Online Rehabilitation",
      subtitle: "Structured Autonomy & Psychosocial Functioning",
      description:
        "Specialized remote rehabilitation counselling helping individuals rebuild functional independence, coping skills, and community participation.",
      modalities: ["Functional Autonomy", "Coping Adaptation", "Psychosocial Support"],
      format: "Secure Remote Platform",
      bestFor: "Psychosocial recovery, neurodivergent adaptation, chronic condition coping",
      icon: Shield,
    },
    {
      id: "renewal",
      number: "05",
      category: "mindfulness",
      title: "Renewal Programme",
      subtitle: "Restorative Reset & Value Realignment",
      description:
        "A structured reflective journey designed to alleviate burnout, reconnect with intrinsic strengths, unlearn maladaptive exhaustion habits, and rebuild nourishing daily rhythms.",
      modalities: ["Life-Pacing", "Burnout Recovery", "Values Alignment"],
      format: "One-on-One Guided",
      bestFor: "Burnout, professional fatigue, loss of purpose, emotional replenishment",
      icon: Compass,
    },
    {
      id: "spiritual",
      number: "06",
      category: "mindfulness",
      title: "Spiritual Practices",
      subtitle: "Exploration of Inner Consciousness & Meaning",
      description:
        "Optional, belief-aligned modalities tailored exclusively for clients who explicitly request or resonate with spiritual, transpersonal, or inner self-exploration.",
      modalities: ["Transpersonal Therapy", "Past Life Regression (PLRT)", "Life Between Lives (LBL)"],
      format: "Optional & Client-Requested",
      bestFor: "Existential clarity, personal meaning, inner awareness, value alignment",
      icon: Sun,
    },
    {
      id: "support-plans",
      number: "07",
      category: "therapy",
      title: "Treatment & Structured Support Plans",
      subtitle: "Collaborative Care Roadmaps with Measurable Milestones",
      description:
        "Personalised, multi-session therapeutic roadmaps integrating clinical psychological care, progress reviews, and coordinated psychoeducational resources.",
      modalities: ["Goal Formulation", "Progress Metrics", "Multi-Disciplinary Care"],
      format: "Online & In-Person",
      bestFor: "Complex life challenges, continuous therapeutic guidance, multi-stage recovery",
      icon: ClipboardList,
    },
  ];

  return (
    <section id="services" className="py-20 lg:py-28 bg-[#E8EFE5] text-[#24352D] relative overflow-hidden border-b border-[#C8D6C6]">
      {/* Decorative Sage & Ambient Elements */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#D7E3D3] rounded-full blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-[400px] h-[400px] bg-[#9E783E]/10 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-14">
          <div className="inline-flex items-center gap-3 mb-3">
            <span className="w-6 h-[1px] bg-[#9E783E]" />
            <span className="text-xs font-semibold tracking-[0.22em] text-[#7D6335] uppercase font-sans">
              Areas of Clinical &amp; Therapeutic Support
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#173D34] leading-[1.18] tracking-tight">
            Integrative{" "}
            <span className="italic text-[#2F5A48]">Care Pathways.</span>
          </h2>

          <p className="mt-4 font-sans text-sm sm:text-base text-[#3F5448] leading-relaxed font-light">
            Every person brings a unique background, emotional narrative, and set of goals.
            Explore our structured pathways delivered with empathy, ethical integrity, and clinical precision.
          </p>
        </div>

        {/* Services Grid — Sage Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id}
                className="group relative rounded-2xl bg-[#F2F6F0] border border-[#C8D6C5] hover:border-[#9E783E] hover:bg-[#F6FAF4] p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  {/* Card Top Row */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-serif text-2xl font-light text-[#9E783E]">
                      {service.number}
                    </span>
                    <div className="w-11 h-11 rounded-full bg-[#DCE6DA] border border-[#C8D6C5] flex items-center justify-center text-[#1E3F35] group-hover:scale-110 group-hover:bg-[#1E3F35] group-hover:text-[#F7F5EF] transition-all">
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="font-serif text-2xl font-medium text-[#173D34] mb-1 group-hover:text-[#2A5244] transition-colors">
                    {service.title}
                  </h3>
                  <span className="block text-xs font-sans tracking-wide text-[#6A8274] mb-4 font-medium">
                    {service.subtitle}
                  </span>

                  {/* Description */}
                  <p className="font-sans text-sm text-[#45574D] leading-relaxed font-light mb-6">
                    {service.description}
                  </p>

                  {/* Modalities Badges */}
                  <div className="mb-6">
                    <span className="text-[10px] uppercase tracking-wider text-[#7D6335] block mb-2 font-semibold">
                      Therapeutic Frameworks
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {service.modalities.map((mod) => (
                        <span
                          key={mod}
                          className="px-2.5 py-0.5 rounded-full bg-[#E2EBE0] text-[#2D4438] text-[11px] border border-[#C6D4C3] font-medium"
                        >
                          {mod}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Details */}
                <div className="pt-5 border-t border-[#C8D6C5] space-y-4">
                  <div className="flex items-center text-xs text-[#4F6457]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#7D6335]" />
                      {service.format}
                    </span>
                  </div>

                  <button
                    onClick={() => onOpenBooking(service.title)}
                    className="w-full py-2.5 rounded-full bg-transparent hover:bg-[#1E3F35] text-[#1E3F35] hover:text-[#F7F5EF] border border-[#1E3F35]/40 text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Request Consultation</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Link to Dedicated Comprehensive Services Page */}
        <div className="mt-12 text-center">
          <Link
            href="/services"
            className="group inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#1E3F35] hover:bg-[#285246] text-[#F7F5EF] text-sm font-semibold tracking-wide border border-[#1E3F35] shadow-sm hover:shadow-md transition-all duration-200"
          >
            <span>Explore In-Depth Clinical Modalities &amp; Programmes</span>
            <ArrowUpRight className="w-4 h-4 text-[#DFBD83] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Bottom Assurance Note */}
        <div className="mt-14 p-6 rounded-2xl bg-[#DEE7DB] border border-[#C6D5C3] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-[#1E3F35] shrink-0" />
            <p className="text-xs sm:text-sm text-[#273C30] font-light">
              <strong className="text-[#173D34] font-semibold">Unsure which pathway aligns with your situation?</strong>{" "}
              Book an initial 20-minute exploratory conversation where our clinical team helps clarify your best path forward.
            </p>
          </div>
          <button
            onClick={() => onOpenBooking("Exploratory Call")}
            className="shrink-0 px-5 py-2.5 rounded-full bg-[#1E3F35] hover:bg-[#285246] text-[#F7F5EF] text-xs font-semibold tracking-wide transition-colors cursor-pointer"
          >
            Speak to a Specialist &rarr;
          </button>
        </div>

      </div>
    </section>
  );
}

