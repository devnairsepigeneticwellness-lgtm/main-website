import { EVENT_CATEGORIES } from "../admin/helpers";
import { isSupabaseConfigured } from "../supabase/client";
import { getAdminReadClient } from "../supabase/admin";

const STORAGE_BUCKET = "events";
const STORAGE_CONFIG_PATH = "_config/workshop-categories.json";

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("workshop_categories"))
  );
}

function dedupeCategories(list: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of list) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

async function readDistinctEventCategories(
  supabase: Awaited<ReturnType<typeof getAdminReadClient>>
): Promise<string[]> {
  const { data } = await supabase.from("events").select("category");
  if (!data) return [];
  return (data as { category?: string | null }[])
    .map((row) => row.category || "")
    .filter(Boolean);
}

async function readStorageCategories(
  supabase: Awaited<ReturnType<typeof getAdminReadClient>>
): Promise<string[] | null> {
  try {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(STORAGE_CONFIG_PATH);

    if (error || !data) return null;
    const text = await data.text();
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return dedupeCategories(parsed.filter((v): v is string => typeof v === "string"));
    }
    return null;
  } catch {
    return null;
  }
}

export async function writeStorageCategories(
  supabase: Awaited<ReturnType<typeof getAdminReadClient>>,
  categories: string[]
): Promise<{ success: boolean; error?: string }> {
  const cleaned = dedupeCategories(categories);
  const payload = JSON.stringify(cleaned, null, 2);
  const blob = new Blob([payload], { type: "application/json" });

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(STORAGE_CONFIG_PATH, blob, {
      contentType: "application/json",
      upsert: true,
    });

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

/**
 * Fetches the dynamically managed workshop categories list.
 * Uses the `workshop_categories` table when present, and falls back seamlessly
 * to Supabase Storage (`events/_config/workshop-categories.json`) + distinct
 * event categories so no manual migration is required to start managing categories.
 */
export async function getWorkshopCategories(): Promise<string[]> {
  if (!isSupabaseConfigured()) {
    return [...EVENT_CATEGORIES];
  }

  try {
    const supabase = await getAdminReadClient();

    // 1. Try dedicated table first
    const { data: tableRows, error: tableErr } = await supabase
      .from("workshop_categories")
      .select("name, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (!tableErr && tableRows) {
      if (tableRows.length > 0) {
        const eventCats = await readDistinctEventCategories(supabase);
        return dedupeCategories([
          ...tableRows.map((r: { name: string }) => r.name),
          ...eventCats,
        ]);
      }

      // Table exists but is empty — seed defaults + existing event categories
      const eventCats = await readDistinctEventCategories(supabase);
      const initial = dedupeCategories([...EVENT_CATEGORIES, ...eventCats]);
      await supabase.from("workshop_categories").insert(
        initial.map((name, idx) => ({ name, sort_order: idx + 1 }))
      );
      return initial;
    }

    if (tableErr && !isMissingTableError(tableErr)) {
      console.error("Error reading workshop_categories table:", tableErr);
    }

    // 2. Fallback: Storage JSON config in existing `events` bucket
    const [stored, eventCats] = await Promise.all([
      readStorageCategories(supabase),
      readDistinctEventCategories(supabase),
    ]);

    if (stored && stored.length > 0) {
      return dedupeCategories([...stored, ...eventCats]);
    }

    const seeded = dedupeCategories([...EVENT_CATEGORIES, ...eventCats]);
    await writeStorageCategories(supabase, seeded).catch(() => undefined);
    return seeded;
  } catch (err) {
    console.error("Error loading workshop categories:", err);
    return [...EVENT_CATEGORIES];
  }
}

export async function saveWorkshopCategoryList(
  categories: string[]
): Promise<{ success: boolean; categories: string[]; error?: string }> {
  const cleaned = dedupeCategories(categories);

  if (!isSupabaseConfigured()) {
    return { success: true, categories: cleaned };
  }

  try {
    const supabase = await getAdminReadClient();

    // Check if dedicated table exists
    const { data: existingRows, error: probeErr } = await supabase
      .from("workshop_categories")
      .select("id, name");

    if (!probeErr && existingRows) {
      const existingNames = new Set(existingRows.map((r: { name: string }) => r.name));
      const desiredNames = new Set(cleaned);

      const toDelete = existingRows
        .filter((r: { name: string }) => !desiredNames.has(r.name))
        .map((r: { id: string }) => r.id);

      if (toDelete.length > 0) {
        const { error: delErr } = await supabase
          .from("workshop_categories")
          .delete()
          .in("id", toDelete);
        if (delErr) return { success: false, categories: cleaned, error: delErr.message };
      }

      const toInsert = cleaned
        .map((name, idx) => ({ name, sort_order: idx + 1 }))
        .filter((row) => !existingNames.has(row.name));

      if (toInsert.length > 0) {
        const { error: insErr } = await supabase.from("workshop_categories").insert(toInsert);
        if (insErr) return { success: false, categories: cleaned, error: insErr.message };
      }

      // Update sort_order for remaining entries
      await Promise.all(
        cleaned.map((name, idx) =>
          supabase
            .from("workshop_categories")
            .update({ sort_order: idx + 1 })
            .eq("name", name)
        )
      );

      return { success: true, categories: cleaned };
    }

    // Fallback: write to Storage config
    const writeRes = await writeStorageCategories(supabase, cleaned);
    if (!writeRes.success) {
      return { success: false, categories: cleaned, error: writeRes.error };
    }
    return { success: true, categories: cleaned };
  } catch (err) {
    return {
      success: false,
      categories: cleaned,
      error: err instanceof Error ? err.message : "Failed to save categories.",
    };
  }
}
