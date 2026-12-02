"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Dna, Leaf, Shield, Sparkles } from "lucide-react";

export default function AboutSection({ onOpenBooking }: { onOpenBooking: () => void }) {

  return (
    <section id="about" className="py-20 lg:py-28 bg-[#F4F7F2] relative overflow-hidden">
      {/* Decorative Gold & Botanical Lines */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#DFE8DC]/70 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#9E783E]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16 lg:mb-20">
          <div className="inline-flex items-center gap-3 mb-3">
            <span className="w-6 h-[1px] bg-[#9E783E]" />
            <span className="text-xs font-semibold tracking-[0.22em] text-[#7D6335] uppercase font-sans">
              About Nair&apos;s Epigenetic Wellness
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#173D34] leading-[1.18] tracking-tight">
            The Science &amp; Philosophy of{" "}
            <span className="italic text-[#2F5A48] block mt-1">Epigenetic Wellbeing.</span>
          </h2>

          <p className="mt-6 font-sans text-base sm:text-lg text-[#3F5448] leading-relaxed font-light">
            At Nair&apos;s Epigenetic Wellness (N.E.W.), we believe wellbeing begins with understanding
            the experiences, patterns, and environments that shape how we think, feel, and relate.
            Our approach combines clinical psychology, cognitive behavioural therapies, clinical hypnotherapy,
            and mindfulness into an integrative, person-centered approach.
          </p>
        </div>

        {/* The Epigenetic Wellness Insight Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left: What is Epigenetic Wellness? */}
          <div className="lg:col-span-7 bg-[#E5ECE2] border border-[#C5D4C2] rounded-3xl p-8 sm:p-10 lg:p-12 relative shadow-xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#1E3F35] text-[#DFBD83] flex items-center justify-center">
                <Dna className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#7D6335]">
                  The Science of Adaptability
                </span>
                <h3 className="font-serif text-2xl font-medium text-[#173D34]">
                  What is Epigenetic Wellness?
                </h3>
              </div>
            </div>

            <p className="font-sans text-sm sm:text-base text-[#24352D] leading-relaxed mb-6 font-light">
              In biological science, <em className="font-medium text-[#173D34] not-italic">epigenetics</em> demonstrates
              that while our DNA code remains constant, how our genes express themselves is profoundly influenced
              by our psychological environment: thoughts, emotional stress, lifestyle, relationships, and learned patterns of coping.
            </p>

            <blockquote className="border-l-2 border-[#9E783E] pl-5 my-6 italic font-serif text-base sm:text-lg text-[#173D34] font-normal">
              &ldquo;Understanding is where meaningful change begins. By transforming how we respond to life&apos;s
              challenges, we help rewrite our psychological and physiological patterns.&rdquo;
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#C5D4C2]">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#1E3F35] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[#24352D]">
                  <strong className="font-semibold block text-[#173D34]">Bio-Psycho-Social Model</strong>
                  Integrating biological, emotional, and relational dimensions.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#1E3F35] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[#24352D]">
                  <strong className="font-semibold block text-[#173D34]">Neuroplastic Potential</strong>
                  Building healthier emotional circuits through conscious practice.
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Visual Composition */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[380px] h-[420px] rounded-2xl border border-[#B8C9B5] bg-gradient-to-br from-[#2D5043] via-[#244337] to-[#1B362C] p-8 text-[#F7F5EF] flex flex-col justify-between shadow-lg overflow-hidden">
              
              {/* Background Art */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#DFBD83]/15 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-[#DFE8DC]/15 rounded-full blur-xl pointer-events-none" />
              
              {/* Top Card Header */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-[#DFBD83]" />
                  <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#DFBD83]">
                    Holistic Philosophy
                  </span>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#DFBD83]/20 border border-[#DFBD83]/40 text-[#DFBD83]">
                  N.E.W.
                </span>
              </div>

              {/* Middle Feature Graphic */}
              <div className="relative z-10 my-auto text-center py-6">
                <div className="w-20 h-20 mx-auto rounded-full border border-[#DFBD83]/40 bg-[#162F27]/80 flex items-center justify-center mb-4 shadow-inner">
                  <Sparkles className="w-10 h-10 text-[#DFBD83]" strokeWidth={1.3} />
                </div>
                <h4 className="font-serif text-2xl font-light text-[#F7F5EF]">
                  A Safe, Non-Judgemental Space
                </h4>
                <p className="text-xs text-[#E8EDE4]/80 mt-2 font-light max-w-xs mx-auto">
                  Every person’s path is honoured with dignity, clinical confidentiality, and unconditional positive regard.
                </p>
              </div>

              {/* Bottom Badge */}
              <div className="relative z-10 pt-4 border-t border-[#DFBD83]/30 flex items-center justify-between text-xs text-[#DFBD83]">
                <div className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#DFBD83]" />
                  <span>Licensed Clinical Guidance</span>
                </div>
                <span className="font-serif italic">Indore &bull; Online</span>
              </div>

            </div>
          </div>

        </div>

        {/* Link to Full About Page & Discovery Booking */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-[#C5D4C2]">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#173D34] hover:text-[#9E783E] group transition-colors"
          >
            <span>Read Our Full Story, Epigenetics Guide &amp; Philosophy</span>
            <ArrowUpRight className="w-4 h-4 text-[#9E783E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>

          <button
            onClick={onOpenBooking}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E3F35] hover:bg-[#285246] text-[#F7F5EF] text-xs sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
          >
            <span>Schedule Your Initial Discovery Session</span>
            <ArrowUpRight className="w-4 h-4 text-[#DFBD83]" />
          </button>
        </div>

      </div>
    </section>
  );
}

