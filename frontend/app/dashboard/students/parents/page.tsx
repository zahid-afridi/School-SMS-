"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaUsers,
  FaSearch,
  FaPlus,
  FaEdit,
  FaTrash,
  FaPhone,
  FaIdCard,
  FaUserGraduate,
  FaTimes,
  FaCheck,
  FaRedo,
  FaWhatsapp,
} from "react-icons/fa";
import {
  useGetAllParentsQuery,
  useCreateParentMutation,
  useUpdateParentMutation,
  useDeleteParentMutation,
} from "@/redux/features/students/studentApi";
import type { ParentRecord, ParentType } from "@/redux/features/students/studentTypes";
import PageLoader from "@/app/components/PageLoader";

const inputClass =
  "w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition";

const EMPTY_PARENT = {
  name: "",
  type: "FATHER" as ParentType,
  nationalId: "",
  mobileNo: "",
  whatsappNo: "",
  email: "",
  occupation: "",
  address: "",
};

export default function ParentsPage() {
  const [search, setSearch] = useState("");
  const {
    data: parents = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetAllParentsQuery();

  const [createParent, { isLoading: isCreating }] = useCreateParentMutation();
  const [updateParent, { isLoading: isUpdating }] = useUpdateParentMutation();
  const [deleteParent] = useDeleteParentMutation();

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_PARENT);

  // Filter parents by search
  const filteredParents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return parents;
    return parents.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.nationalId && p.nationalId.toLowerCase().includes(q)) ||
        (p.mobileNo && p.mobileNo.toLowerCase().includes(q)) ||
        (p.whatsappNo && p.whatsappNo.toLowerCase().includes(q)) ||
        p.students?.some((s) => s.student.name.toLowerCase().includes(q))
    );
  }, [parents, search]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_PARENT);
    setModalOpen(true);
  };

  const openEditModal = (p: ParentRecord) => {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      type: p.type || "FATHER",
      nationalId: p.nationalId || "",
      mobileNo: p.mobileNo || "",
      whatsappNo: p.whatsappNo || "",
      email: p.email || "",
      occupation: p.occupation || "",
      address: p.address || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_PARENT);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Parent name is required");
      return;
    }

    try {
      if (editingId) {
        await updateParent({ id: editingId, data: form }).unwrap();
        toast.success("Parent updated successfully");
      } else {
        await createParent(form).unwrap();
        toast.success("Parent created successfully");
      }
      closeModal();
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to save parent"
      );
    }
  };

  const handleDelete = async (parent: ParentRecord) => {
    const studentCount = parent.students?.length ?? 0;
    const confirmMsg =
      studentCount > 0
        ? `Delete ${parent.name}? Note: This parent is linked to ${studentCount} student(s).`
        : `Delete ${parent.name}?`;
    if (!confirm(confirmMsg)) return;

    try {
      await deleteParent(parent.id).unwrap();
      toast.success("Parent deleted successfully");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to delete parent"
      );
    }
  };

  // Stats
  const totalParents = parents.length;
  const linkedStudentsCount = useMemo(() => {
    const studentIds = new Set<string>();
    parents.forEach((p) => {
      p.students?.forEach((s) => studentIds.add(s.student.id));
    });
    return studentIds.size;
  }, [parents]);

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Link href="/dashboard" className="hover:text-slate-600">
                Dashboard
              </Link>
              <span>/</span>
              <Link href="/dashboard/students" className="hover:text-slate-600">
                Students
              </Link>
              <span>/</span>
              <span className="text-slate-800">Parents & Families</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Parents & Families ({parents.length})
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage parent profiles, update CNIC/contact information, and see linked children.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <FaRedo className={isFetching ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-sky-700 cursor-pointer"
            >
              <FaPlus /> Add Parent
            </button>
          </div>
        </div>

        {/* Pastel summary stat tiles */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-sky-50/60 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
              <FaUsers size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Registered Parents</p>
              <p className="text-2xl font-bold text-slate-900">{totalParents}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-emerald-50/60 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <FaUserGraduate size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Linked Students</p>
              <p className="text-2xl font-bold text-slate-900">{linkedStudentsCount}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-orange-50/60 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <FaIdCard size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">With CNIC Recorded</p>
              <p className="text-2xl font-bold text-slate-900">
                {parents.filter((p) => p.nationalId).length}
              </p>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm md:p-4">
          <div className="relative">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search parent by name, CNIC, mobile number, or student name..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
        </div>

        {/* Parents List */}
        {isLoading ? (
          <PageLoader label="Loading parents and families..." />
        ) : filteredParents.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <FaUsers size={24} />
            </div>
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              No parents found
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {search
                ? "No parents match your search criteria. Try a different query."
                : "No parent records created yet. Click 'Add Parent' to register one."}
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
            >
              <FaPlus /> Add Parent Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredParents.map((parent) => {
              const students = parent.students ?? [];
              const studentCount = students.length;

              return (
                <div
                  key={parent.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow transition"
                >
                  <div>
                    {/* Top row: Name & Type badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-800">
                          {parent.name}
                        </h3>
                        <span className="inline-block mt-0.5 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-600">
                          {parent.type}
                        </span>
                      </div>

                      {/* Number of children badge */}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          studentCount > 0
                            ? "bg-sky-50 text-sky-700 border border-sky-200/60"
                            : "bg-slate-100 text-slate-500"
                        }`}
                        title="Number of children enrolled in the school"
                      >
                        <FaUserGraduate className="text-[10px]" />
                        {studentCount} {studentCount === 1 ? "child" : "children"}
                      </span>
                    </div>

                    {/* Contact & CNIC details */}
                    <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <FaIdCard className="text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-500">CNIC:</span>
                        <span className="font-mono text-slate-800">
                          {parent.nationalId || "Not recorded"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <FaPhone className="text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-500">Mobile:</span>
                        <span>{parent.mobileNo || "Not recorded"}</span>
                      </div>

                      {parent.whatsappNo && (
                        <div className="flex items-center gap-2 text-emerald-700">
                          <FaWhatsapp className="shrink-0" />
                          <span className="font-medium">WhatsApp:</span>
                          <span>{parent.whatsappNo}</span>
                        </div>
                      )}

                      {parent.occupation && (
                        <div className="flex items-center gap-2 text-slate-500">
                          <span className="font-medium">Occupation:</span>
                          <span>{parent.occupation}</span>
                        </div>
                      )}
                    </div>

                    {/* Linked students list */}
                    <div className="mt-3 border-t border-slate-100 pt-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Linked Children ({studentCount})
                      </p>
                      {studentCount === 0 ? (
                        <p className="mt-1 text-xs italic text-slate-400">
                          No students currently linked.
                        </p>
                      ) : (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {students.map((st) => (
                            <Link
                              key={st.student.id}
                              href={`/dashboard/students/${st.student.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 transition"
                            >
                              <FaUserGraduate className="text-[10px] text-sky-600" />
                              <span>{st.student.name}</span>
                              <span className="text-[10px] text-slate-400">
                                (#{st.student.registrationNo})
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(parent)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-sky-600"
                    >
                      <FaEdit /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(parent)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal for Add / Edit Parent */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-5 shadow-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Parent Details" : "Add New Parent"}
                </h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer text-slate-400 hover:text-slate-600"
                >
                  <FaTimes size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-500">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Muhammad Ali"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Relationship Type
                    </label>
                    <select
                      value={form.type}
                      onChange={(e) =>
                        setForm({ ...form, type: e.target.value as ParentType })
                      }
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="FATHER">Father</option>
                      <option value="MOTHER">Mother</option>
                      <option value="GUARDIAN">Guardian</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      National ID / CNIC
                    </label>
                    <input
                      type="text"
                      value={form.nationalId}
                      onChange={(e) => setForm({ ...form, nationalId: e.target.value })}
                      placeholder="XXXXX-XXXXXXX-X"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Mobile Number
                    </label>
                    <input
                      type="text"
                      value={form.mobileNo}
                      onChange={(e) => setForm({ ...form, mobileNo: e.target.value })}
                      placeholder="03XX XXXXXXX"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={form.whatsappNo}
                      onChange={(e) => setForm({ ...form, whatsappNo: e.target.value })}
                      placeholder="03XX XXXXXXX"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="parent@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Occupation
                    </label>
                    <input
                      type="text"
                      value={form.occupation}
                      onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                      placeholder="e.g. Businessman / Doctor"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-500">
                    Residential Address
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Full address"
                    className={inputClass}
                  />
                </div>

                <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-10 cursor-pointer rounded-xl border border-slate-200 px-4 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating || isUpdating}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-5 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                  >
                    <FaCheck />
                    {isCreating || isUpdating
                      ? "Saving..."
                      : editingId
                      ? "Update Parent"
                      : "Create Parent"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
