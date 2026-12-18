import React from "react";
import AdminEventsClient from "@/components/admin/AdminEventsClient";
import { getAllAdminEvents } from "@/lib/events/queries";
import { getWorkshopCategories } from "@/lib/events/categories";
import { connection } from "next/server";

interface AdminEventsPageProps {
  searchParams: Promise<{ filter?: string }>;
}

export default async function AdminEventsPage({ searchParams }: AdminEventsPageProps) {
  await connection();
  const [events, categories, resolvedParams] = await Promise.all([
    getAllAdminEvents(),
    getWorkshopCategories(),
    searchParams,
  ]);
  const initialFilter = resolvedParams?.filter || "all";

  return (
    <AdminEventsClient
      key={`${initialFilter}-${events.length}`}
      initialEvents={events}
      initialCategories={categories}
      initialFilter={initialFilter}
      serverNowIso={new Date().toISOString()}
    />
  );
}
