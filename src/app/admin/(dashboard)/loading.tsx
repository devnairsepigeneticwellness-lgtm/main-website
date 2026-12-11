import React from "react";

/**
 * Instant route transition skeleton for /admin/* pages so clicking any
 * sidebar link or dashboard button gives immediate visual response while
 * fresh Supabase data streams in.
 */
export default function AdminDashboardLoading() {
  return (
    <div className="space-y-8 pb-12 animate-pulse" aria-busy="true" aria-label="Loading admin page">
      {/* Header Skeleton matching AdminStickyHeader */}
      <div className="-mx-4 -mt-4 px-4 pt-4 pb-5 sm:-mx-6 sm:-mt-6 sm:px-6 sm:pt-6 lg:-mx-8 lg:-mt-8 lg:px-8 lg:pt-7 bg-[#F7F5EF]/95 border-b border-[#E8EDE4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3 w-28 rounded-full bg-[#B58B50]/25" />
          <div className="h-7 w-56 rounded-xl bg-[#173D34]/15" />
          <div className="h-3.5 w-72 max-w-full rounded-lg bg-[#59675F]/15" />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-36 rounded-full bg-[#173D34]/15" />
        </div>
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white border border-[#B58B50]/20 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-20 rounded-full bg-[#E8EDE4]" />
              <div className="h-8 w-8 rounded-lg bg-[#E8EDE4]" />
            </div>
            <div className="space-y-1.5">
              <div className="h-6 w-12 rounded-md bg-[#173D34]/15" />
              <div className="h-3 w-28 rounded bg-[#E8EDE4]" />
            </div>
          </div>
        ))}
      </div>

      {/* Content Block Skeleton */}
      <div className="rounded-3xl bg-white border border-[#B58B50]/20 p-6 sm:p-8 space-y-4">
        <div className="h-5 w-48 rounded-lg bg-[#173D34]/15" />
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-[#F7F5EF] border border-[#E8EDE4]" />
          ))}
        </div>
      </div>
    </div>
  );
}
