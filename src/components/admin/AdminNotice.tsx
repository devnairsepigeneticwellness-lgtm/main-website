"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface AdminNoticeProps {
  type: "success" | "error";
  message: string | null;
  onDismiss?: () => void;
  durationMs?: number;
}

interface ToastCardProps {
  type: "success" | "error";
  message: string;
  onDismiss?: () => void;
  autoHideMs: number;
}

function ToastCard({ type, message, onDismiss, autoHideMs }: ToastCardProps) {
  const toastRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const isSuccess = type === "success";

  // Promote toast into Top Layer via popover="manual" when available
  useEffect(() => {
    const el = toastRef.current;
    if (!el || typeof el.showPopover !== "function") return;

    try {
      if (!el.matches(":popover-open")) {
        el.showPopover();
      }
    } catch {
      // Ignore if element is not in a popover-ready state
    }

    return () => {
      try {
        if (el.matches(":popover-open")) {
          el.hidePopover();
        }
      } catch {
        // Ignore cleanup errors on unmount
      }
    };
  }, []);

  // Announce via ariaNotify when supported (alongside persistent live region fallback)
  useEffect(() => {
    const doc = document as Document & {
      ariaNotify?: (text: string, options?: { priority?: "normal" | "high" }) => void;
    };
    if (typeof doc.ariaNotify === "function") {
      doc.ariaNotify(message, { priority: isSuccess ? "normal" : "high" });
    }
  }, [message, isSuccess]);

  // Auto-dismiss timer that pauses while hovered or keyboard-focused
  useEffect(() => {
    if (!onDismiss || autoHideMs <= 0 || isPaused) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, autoHideMs);
    return () => window.clearTimeout(timer);
  }, [onDismiss, autoHideMs, isPaused]);

  return (
    <div
      ref={toastRef}
      popover="manual"
      role={isSuccess ? "status" : "alert"}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className={`admin-toast-enter pointer-events-auto fixed inset-auto bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 m-0 w-auto sm:max-w-md rounded-2xl border p-4 text-xs sm:text-sm flex items-start justify-between gap-3 shadow-2xl ${
        isSuccess
          ? "bg-[#102E27] border-[#B58B50]/60 text-[#F7F5EF]"
          : "bg-red-50 border-red-300 text-red-900"
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 text-[#DFBD83] shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
        )}
        <span className="leading-relaxed break-words">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={`p-1 rounded-lg transition-colors shrink-0 cursor-pointer ${
            isSuccess
              ? "text-[#E8EDE4]/75 hover:text-white hover:bg-white/10"
              : "text-red-700/75 hover:text-red-950 hover:bg-red-100"
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/**
 * Floating accessible toaster notification for all admin views.
 * Uses Top-Layer popover="manual" when supported (falling back to fixed
 * positioning) so notifications stay visible anywhere on the page without
 * layout shifts or accidental light-dismissal.
 */
export default function AdminNotice({
  type,
  message,
  onDismiss,
  durationMs,
}: AdminNoticeProps) {
  const isSuccess = type === "success";
  const autoHideMs = durationMs ?? (isSuccess ? 4500 : 7500);

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="!mt-0 pointer-events-none"
    >
      {/* Persistent hidden live region fallback for screen readers */}
      <div
        aria-live={isSuccess ? "polite" : "assertive"}
        aria-atomic="true"
        className="sr-only"
      >
        {message || ""}
      </div>

      {message && (
        <ToastCard
          key={`${type}-${message}`}
          type={type}
          message={message}
          onDismiss={onDismiss}
          autoHideMs={autoHideMs}
        />
      )}
    </div>
  );
}
