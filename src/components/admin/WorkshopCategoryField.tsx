"use client";

import React, { useState } from "react";
import { Plus, Check, X } from "lucide-react";
import { addWorkshopCategory } from "@/lib/events/categoryActions";

interface WorkshopCategoryFieldProps {
  id: string;
  label?: string;
  value: string;
  categories: string[];
  onChange: (category: string) => void;
  onCategoriesChange: (nextCategories: string[]) => void;
  onNotify?: (type: "success" | "error", message: string) => void;
}

/**
 * Reusable Workshop Category select with inline "+ Add Category" creation
 * that persists dynamically to Supabase without losing form progress.
 */
export default function WorkshopCategoryField({
  id,
  label = "Workshop Category",
  value,
  categories,
  onChange,
  onCategoriesChange,
  onNotify,
}: WorkshopCategoryFieldProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const options = Array.from(new Set(value ? [...categories, value] : categories));

  const handleCreateCategory = async () => {
    const trimmed = newCategoryName.trim().replace(/\s+/g, " ");
    if (trimmed.length < 2) {
      onNotify?.("error", "Category name must be at least 2 characters.");
      return;
    }
    if (trimmed.length > 60) {
      onNotify?.("error", "Category name must be 60 characters or fewer.");
      return;
    }

    const existing = options.find((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      onChange(existing);
      setNewCategoryName("");
      setIsAdding(false);
      onNotify?.("success", `Selected existing category "${existing}".`);
      return;
    }

    const prevCategories = categories;
    const prevValue = value;
    const optimisticList = [...categories, trimmed];

    // Optimistic update so selection feels instantaneous
    onCategoriesChange(optimisticList);
    onChange(trimmed);
    setNewCategoryName("");
    setIsAdding(false);
    setIsSaving(true);
    onNotify?.("success", `Added category "${trimmed}".`);

    const res = await addWorkshopCategory(trimmed);
    setIsSaving(false);

    if (!res.success) {
      onCategoriesChange(prevCategories);
      onChange(prevValue);
      onNotify?.("error", res.error || "Could not save the new category.");
      return;
    }

    if (res.categories) {
      onCategoriesChange(res.categories);
    }
    if (res.category) {
      onChange(res.category);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#173D34] uppercase tracking-wider"
        >
          {label} <span className="text-red-600">*</span>
        </label>

        <button
          type="button"
          onClick={() => {
            setIsAdding((prev) => !prev);
            setNewCategoryName("");
          }}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9E783E] hover:text-[#173D34] transition-colors cursor-pointer"
        >
          {isAdding ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
          <span>{isAdding ? "Cancel" : "Add new category"}</span>
        </button>
      </div>

      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#B58B50]/30 text-sm text-[#24352D] focus:border-[#B58B50] focus:bg-white focus:outline-none"
      >
        {options.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      {isAdding && (
        <div className="mt-2 p-3 rounded-2xl bg-[#F7F5EF] border border-[#B58B50]/25 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleCreateCategory();
              }
            }}
            placeholder="Type new category name (e.g. Corporate Wellbeing)..."
            aria-label="New workshop category name"
            maxLength={60}
            className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#B58B50]/30 text-xs text-[#24352D] focus:border-[#B58B50] focus:outline-none"
          />
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleCreateCategory()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#173D34] hover:bg-[#102E27] text-[#DFBD83] text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Add &amp; Select</span>
          </button>
        </div>
      )}
    </div>
  );
}
