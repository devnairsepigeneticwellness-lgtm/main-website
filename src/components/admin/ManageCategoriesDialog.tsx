"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Tag, Plus, Pencil, Trash2, Check, X } from "lucide-react";
import {
  addWorkshopCategory,
  renameWorkshopCategory,
  deleteWorkshopCategory,
} from "@/lib/events/categoryActions";

interface ManageCategoriesDialogProps {
  open: boolean;
  categories: string[];
  categoryUsageCounts: Record<string, number>;
  onCategoriesChange: (nextCategories: string[]) => void;
  onCategoryRenamed: (oldName: string, newName: string) => void;
  onCategoryDeleted: (deletedName: string, reassignedTo: string) => void;
  onNotify: (type: "success" | "error", message: string) => void;
  onClose: () => void;
}

/**
 * Accessible native modal <dialog> for adding, renaming, and deleting
 * workshop categories dynamically with optimistic updates.
 */
export default function ManageCategoriesDialog({
  open,
  categories,
  categoryUsageCounts,
  onCategoriesChange,
  onCategoryRenamed,
  onCategoryDeleted,
  onNotify,
  onClose,
}: ManageCategoriesDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const newInputId = useId();

  const [newName, setNewName] = useState("");
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [deleteConfirmCat, setDeleteConfirmCat] = useState<string | null>(null);
  const [reassignTarget, setReassignTarget] = useState<string>("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback light-dismiss for native <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const handleDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handleUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        onClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handleDown);
    dialog.addEventListener("pointerup", handleUp);
    return () => {
      dialog.removeEventListener("pointerdown", handleDown);
      dialog.removeEventListener("pointerup", handleUp);
    };
  }, [onClose]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim().replace(/\s+/g, " ");
    if (trimmed.length < 2) {
      onNotify("error", "Category name must be at least 2 characters.");
      return;
    }
    if (trimmed.length > 60) {
      onNotify("error", "Category name must be 60 characters or fewer.");
      return;
    }

    const existing = categories.find((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      onNotify("error", `Category "${existing}" already exists.`);
      return;
    }

    const prev = categories;
    const optimistic = [...categories, trimmed];
    onCategoriesChange(optimistic);
    setNewName("");
    onNotify("success", `Added category "${trimmed}".`);

    const res = await addWorkshopCategory(trimmed);
    if (!res.success) {
      onCategoriesChange(prev);
      setNewName(trimmed);
      onNotify("error", res.error || "Could not add category.");
      return;
    }
    if (res.categories) {
      onCategoriesChange(res.categories);
    }
  };

  const handleRename = async (oldName: string) => {
    const trimmed = editValue.trim().replace(/\s+/g, " ");
    if (trimmed.length < 2) {
      onNotify("error", "Category name must be at least 2 characters.");
      return;
    }
    if (trimmed.length > 60) {
      onNotify("error", "Category name must be 60 characters or fewer.");
      return;
    }
    if (trimmed === oldName) {
      setEditingCat(null);
      return;
    }

    const duplicate = categories.find(
      (c) => c.toLowerCase() === trimmed.toLowerCase() && c.toLowerCase() !== oldName.toLowerCase()
    );
    if (duplicate) {
      onNotify("error", `Category "${duplicate}" already exists.`);
      return;
    }

    const prevCategories = categories;
    const optimistic = categories.map((c) => (c === oldName ? trimmed : c));

    setEditingCat(null);
    onCategoriesChange(optimistic);
    onCategoryRenamed(oldName, trimmed);
    onNotify("success", `Renamed "${oldName}" to "${trimmed}".`);

    const res = await renameWorkshopCategory(oldName, trimmed);
    if (!res.success) {
      onCategoriesChange(prevCategories);
      onCategoryRenamed(trimmed, oldName);
      onNotify("error", res.error || "Could not rename category.");
      return;
    }
    if (res.categories) {
      onCategoriesChange(res.categories);
    }
  };

  const handleDelete = async (target: string, fallbackOverride?: string) => {
    if (categories.length <= 1) {
      onNotify("error", "At least one workshop category must remain.");
      return;
    }

    const remaining = categories.filter((c) => c !== target);
    const fallback = fallbackOverride || remaining[0];
    const prevCategories = categories;

    setDeleteConfirmCat(null);
    onCategoriesChange(remaining);
    onCategoryDeleted(target, fallback);
    onNotify(
      "success",
      (categoryUsageCounts[target] || 0) > 0
        ? `Removed "${target}" and moved its events to "${fallback}".`
        : `Removed category "${target}".`
    );

    const res = await deleteWorkshopCategory(target, fallback);
    if (!res.success) {
      onCategoriesChange(prevCategories);
      onNotify("error", res.error || "Could not remove category.");
      return;
    }
    if (res.categories) {
      onCategoriesChange(res.categories);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        if (open) onClose();
      }}
      className="m-auto rounded-3xl p-0 bg-white max-w-lg w-[calc(100%-2rem)] border border-[#B58B50]/30 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-xs"
    >
      <div className="p-6 sm:p-7 space-y-5 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E8EDE4]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#E8EDE4] text-[#173D34] flex items-center justify-center shrink-0">
              <Tag className="w-4 h-4 text-[#9E783E]" />
            </div>
            <div>
              <h2 id={titleId} className="font-serif text-lg sm:text-xl font-medium text-[#173D34]">
                Manage Workshop Categories
              </h2>
              <p className="text-xs text-[#59675F] font-light">
                Add, rename, or remove categories across all upcoming and past events.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close category manager"
            className="p-1.5 rounded-full text-[#59675F] hover:text-[#173D34] hover:bg-[#F7F5EF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Add New Category Form */}
        <form onSubmit={(e) => void handleAdd(e)} className="flex items-center gap-2">
          <label htmlFor={newInputId} className="sr-only">
            New category name
          </label>
          <input
            id={newInputId}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add new category (e.g. Mindfulness Retreat)..."
            maxLength={60}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#B58B50]/30 text-xs text-[#24352D] focus:border-[#B58B50] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173D34] hover:bg-[#102E27] text-[#DFBD83] text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {/* Categories List */}
        <div className="overflow-y-auto space-y-2 pr-1">
          {categories.map((cat) => {
            const count = categoryUsageCounts[cat] || 0;
            const isEditing = editingCat === cat;
            const isConfirmingDelete = deleteConfirmCat === cat;
            const otherCategories = categories.filter((c) => c !== cat);

            return (
              <div
                key={cat}
                className="p-3 rounded-2xl bg-[#F7F5EF] border border-[#B58B50]/20 space-y-2"
              >
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void handleRename(cat);
                        } else if (e.key === "Escape") {
                          setEditingCat(null);
                        }
                      }}
                      aria-label={`Rename ${cat}`}
                      maxLength={60}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#B58B50]/40 text-xs text-[#24352D] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleRename(cat)}
                      aria-label="Save category name"
                      className="p-1.5 rounded-lg bg-[#173D34] text-white cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      aria-label="Cancel rename"
                      className="p-1.5 rounded-lg bg-white border border-stone-300 text-[#59675F] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#173D34] truncate">
                        {cat}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-[#C8D6C6] text-[#59675F] shrink-0">
                        {count} {count === 1 ? "event" : "events"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteConfirmCat(null);
                          setEditingCat(cat);
                          setEditValue(cat);
                        }}
                        title={`Rename ${cat}`}
                        aria-label={`Rename ${cat}`}
                        className="p-1.5 rounded-lg text-[#173D34] hover:bg-white transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={categories.length <= 1}
                        onClick={() => {
                          if (count === 0) {
                            void handleDelete(cat);
                          } else {
                            setEditingCat(null);
                            setDeleteConfirmCat(cat);
                            setReassignTarget(otherCategories[0] || "Workshop");
                          }
                        }}
                        title={
                          categories.length <= 1
                            ? "At least one category is required"
                            : `Delete ${cat}`
                        }
                        aria-label={`Delete ${cat}`}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {isConfirmingDelete && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-900 space-y-2">
                    <p>
                      <strong>{count}</strong> {count === 1 ? "event uses" : "events use"} &ldquo;{cat}&rdquo;.
                      Move them to:
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={reassignTarget}
                        onChange={(e) => setReassignTarget(e.target.value)}
                        className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg bg-white border border-red-200 text-xs text-[#24352D]"
                      >
                        {otherCategories.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleDelete(cat, reassignTarget)}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer"
                      >
                        Move &amp; Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmCat(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 text-[#59675F] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#E8EDE4] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#173D34] hover:bg-[#102E27] text-white text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}
