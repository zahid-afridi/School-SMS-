"use client";

import PageLoader from "@/app/components/PageLoader";

import { useState } from "react";
import Link from "next/link";
import {
  FaPlus,
  FaLayerGroup,
  FaMoneyBillWave,
  FaEdit,
  FaTrash,
  FaChevronDown,
  FaChevronUp,
  FaTimes,
  FaSave,
} from "react-icons/fa";
import toast from "react-hot-toast";
import {
  useGetAllClassesQuery,
  useUpdateClassMutation,
  useDeleteClassMutation,
} from "@/redux/features/classes/ClassApi";
import { useGetAllTeachersQuery } from "@/redux/features/teachers/teacherApi";
import type { SchoolClass } from "@/redux/features/classes/ClassTypes";

export default function AllClassesPage() {
  const { data: classes, isLoading, isError } = useGetAllClassesQuery();
  const { data: teachers } = useGetAllTeachersQuery({ designation: "TEACHER" });
  const [updateClass, { isLoading: isUpdating }] = useUpdateClassMutation();
  const [deleteClass, { isLoading: isDeleting }] = useDeleteClassMutation();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [editForm, setEditForm] = useState({ className: "", montlyFee: "" });
  const [search, setSearch] = useState("");

  const toggleExpand = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const startEdit = (cls: SchoolClass) => {
    setEditingClass(cls);
    setEditForm({ className: cls.className, montlyFee: String(cls.montlyFee) });
  };

  const handleUpdate = async () => {
    if (!editingClass) return;
    if (!editForm.className.trim()) {
      toast.error("Class name is required");
      return;
    }
    if (
      editForm.montlyFee === "" ||
      Number.isNaN(Number(editForm.montlyFee)) ||
      Number(editForm.montlyFee) < 0
    ) {
      toast.error("Enter a valid monthly fee (0 or more)");
      return;
    }
    try {
      await updateClass({
        id: editingClass.id,
        data: {
          className: editForm.className.trim(),
          montlyFee: Number(editForm.montlyFee),
        },
      }).unwrap();
      toast.success("Class updated successfully");
      setEditingClass(null);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to update class"
      );
    }
  };

  const handleDelete = async (cls: SchoolClass) => {
    const enrolled = cls._count?.enrollments ?? 0;
    if (enrolled > 0) {
      toast.error(
        `Cannot delete "${cls.className}" — ${enrolled} student(s) enrolled`
      );
      return;
    }
    if (!confirm(`Delete "${cls.className}"? This cannot be undone.`)) return;
    try {
      await deleteClass(cls.id).unwrap();
      toast.success("Class deleted successfully");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to delete class"
      );
    }
  };

  const getTeacherName = (teacherId: string | null) => {
    if (!teacherId) return "Unassigned";
    return teachers?.find((t) => t.id === teacherId)?.name ?? "Unknown";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <PageLoader compact label="Loading classes" />
      </div>
    );
  }

  if (isError || !classes) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-red-500 text-lg">Failed to load classes.</p>
      </div>
    );
  }

  const visibleClasses = classes.filter((cls) =>
    cls.className.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            All Classes ({visibleClasses.length}
            {search.trim() ? ` of ${classes.length}` : ""})
          </h1>
          <p className="text-gray-500 mt-1">View, edit, and manage all classes</p>
        </div>
        <Link
          href="/dashboard/classes/add-class"
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 font-semibold text-white transition hover:bg-gray-800 sm:w-auto"
        >
          <FaPlus size={13} /> Add Class
        </Link>
      </div>

      <div className="mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search classes..."
          className="w-full max-w-md h-11 rounded-xl border border-gray-300 bg-white px-4 outline-none focus:border-black"
        />
      </div>

      {visibleClasses.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <FaLayerGroup size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">
            {classes.length === 0
              ? "No classes found. Create one to get started."
              : "No classes match your search."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleClasses.map((cls) => (
            <div
              key={cls.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
            >
              {/* Class Row */}
              <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div
                  className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 sm:items-center sm:gap-4"
                  onClick={() => toggleExpand(cls.id)}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                    {cls.className.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800">{cls.className}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 sm:text-sm">
                      <span className="flex items-center gap-1">
                        <FaMoneyBillWave size={12} /> PKR {cls.montlyFee.toLocaleString()}/mo
                      </span>
                      <span className="flex items-center gap-1">
                        <FaLayerGroup size={12} /> {cls.sections?.length ?? 0} section(s)
                      </span>
                      <span className="text-xs text-gray-400">
                        {cls._count?.enrollments ?? 0} enrolled
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                  <button
                    onClick={() => startEdit(cls)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-blue-600 hover:bg-blue-50 transition"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(cls)}
                    disabled={isDeleting}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-red-500 hover:bg-red-50 transition disabled:opacity-50"
                  >
                    <FaTrash size={14} />
                  </button>
                  <button
                    onClick={() => toggleExpand(cls.id)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition"
                  >
                    {expandedId === cls.id ? (
                      <FaChevronUp size={13} />
                    ) : (
                      <FaChevronDown size={13} />
                    )}
                  </button>
                </div>
              </div>

              {/* Sections Expand */}
              {expandedId === cls.id && (
                <div className="border-t border-gray-100 bg-gray-50 px-4 py-4 sm:px-6">
                  {cls.sections?.length === 0 ? (
                    <p className="text-sm text-gray-400">No sections yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {cls.sections?.map((sec) => (
                        <div
                          key={sec.id}
                          className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">
                              Section {sec.sectionName}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {sec.teacher
                                ? sec.teacher.name
                                : getTeacherName(sec.teacherId)}
                            </p>
                          </div>
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                            {sec.sectionName}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingClass && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-8 relative">
            <button
              onClick={() => setEditingClass(null)}
              className="absolute right-5 top-5 text-gray-400 hover:text-red-500 transition"
            >
              <FaTimes size={18} />
            </button>

            <h2 className="text-xl font-bold text-gray-800 mb-6">Edit Class</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Class Name
                </label>
                <input
                  type="text"
                  value={editForm.className}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, className: e.target.value }))
                  }
                  className="w-full h-11 border border-gray-300 rounded-xl px-4 text-sm outline-none focus:border-black transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-0.5">
                  Monthly Base Tuition (PKR)
                </label>
                <p className="text-[11px] text-gray-500 mb-1.5">
                  Base tuition used for fee invoice generation.
                </p>
                <input
                  type="number"
                  value={editForm.montlyFee}
                  min={0}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, montlyFee: e.target.value }))
                  }
                  className="w-full h-11 border border-gray-300 rounded-xl px-4 text-sm outline-none focus:border-black transition"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={handleUpdate}
                disabled={isUpdating}
                className="flex-1 flex items-center justify-center gap-2 bg-black text-white py-3 rounded-xl font-semibold hover:bg-neutral-800 transition disabled:opacity-60"
              >
                <FaSave size={14} />
                {isUpdating ? "Saving..." : "Save Changes"}
              </button>
              <button
                onClick={() => setEditingClass(null)}
                className="flex-1 bg-black text-white py-3 rounded-xl font-semibold hover:bg-neutral-800 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
