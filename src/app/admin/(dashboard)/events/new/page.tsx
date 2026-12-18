import React from "react";
import { connection } from "next/server";
import { getWorkshopCategories } from "@/lib/events/categories";
import NewUpcomingEventClient from "@/components/admin/NewUpcomingEventClient";

export default async function CreateUpcomingEventPage() {
  await connection();
  const categories = await getWorkshopCategories();
  return <NewUpcomingEventClient initialCategories={categories} />;
}
