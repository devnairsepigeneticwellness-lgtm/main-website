import React from "react";
import { connection } from "next/server";
import { getWorkshopCategories } from "@/lib/events/categories";
import NewPreviousEventClient from "@/components/admin/NewPreviousEventClient";

export default async function AddPreviousEventPage() {
  await connection();
  const categories = await getWorkshopCategories();
  return <NewPreviousEventClient initialCategories={categories} />;
}
