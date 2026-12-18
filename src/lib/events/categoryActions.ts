"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "../supabase/client";
import { getAdminReadClient } from "../supabase/admin";
import { getWorkshopCategories, saveWorkshopCategoryList } from "./categories";

function revalidateCategoryPaths() {
  revalidatePath("/events");
  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath("/admin/events/new");
  revalidatePath("/admin/events/new/previous");
  revalidatePath("/admin/gallery");
}

export async function addWorkshopCategory(rawName: string) {
  const name = rawName.trim().replace(/\s+/g, " ");
  if (name.length < 2) {
    return { success: false, error: "Category name must be at least 2 characters." };
  }
  if (name.length > 60) {
    return { success: false, error: "Category name must be 60 characters or fewer." };
  }

  const current = await getWorkshopCategories();
  const existing = current.find((c) => c.toLowerCase() === name.toLowerCase());
  if (existing) {
    return {
      success: true,
      categories: current,
      category: existing,
      alreadyExisted: true,
    };
  }

  const next = [...current, name];
  const saved = await saveWorkshopCategoryList(next);
  if (!saved.success) {
    return { success: false, error: saved.error || "Could not save category." };
  }

  revalidateCategoryPaths();
  return { success: true, categories: saved.categories, category: name };
}

export async function renameWorkshopCategory(oldName: string, rawNewName: string) {
  const oldTrimmed = oldName.trim();
  const newName = rawNewName.trim().replace(/\s+/g, " ");

  if (newName.length < 2) {
    return { success: false, error: "Category name must be at least 2 characters." };
  }
  if (newName.length > 60) {
    return { success: false, error: "Category name must be 60 characters or fewer." };
  }

  const current = await getWorkshopCategories();
  const duplicate = current.find(
    (c) => c.toLowerCase() === newName.toLowerCase() && c.toLowerCase() !== oldTrimmed.toLowerCase()
  );
  if (duplicate) {
    return {
      success: false,
      error: `Category "${duplicate}" already exists. Choose a different name.`,
    };
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await getAdminReadClient();
      const { error: updateEventsErr } = await supabase
        .from("events")
        .update({ category: newName })
        .eq("category", oldTrimmed);

      if (updateEventsErr) {
        return { success: false, error: updateEventsErr.message };
      }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Could not update existing events.",
      };
    }
  }

  const replaced = current.map((c) => (c === oldTrimmed ? newName : c));
  const next = replaced.includes(newName) ? replaced : [...replaced, newName];
  const saved = await saveWorkshopCategoryList(next);
  if (!saved.success) {
    return { success: false, error: saved.error || "Could not update category list." };
  }

  revalidateCategoryPaths();
  return { success: true, categories: saved.categories, category: newName };
}

export async function deleteWorkshopCategory(name: string, reassignTo?: string) {
  const target = name.trim();
  const current = await getWorkshopCategories();

  if (current.length <= 1) {
    return {
      success: false,
      error: "At least one workshop category must remain.",
    };
  }

  const remaining = current.filter((c) => c !== target);
  const fallbackCategory = reassignTo?.trim() || remaining[0] || "Workshop";

  if (isSupabaseConfigured()) {
    try {
      const supabase = await getAdminReadClient();
      const { error: reassignErr } = await supabase
        .from("events")
        .update({ category: fallbackCategory })
        .eq("category", target);

      if (reassignErr) {
        return { success: false, error: reassignErr.message };
      }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Could not reassign events for this category.",
      };
    }
  }

  const saved = await saveWorkshopCategoryList(remaining);
  if (!saved.success) {
    return { success: false, error: saved.error || "Could not remove category." };
  }

  revalidateCategoryPaths();
  return {
    success: true,
    categories: saved.categories,
    reassignedTo: fallbackCategory,
  };
}
