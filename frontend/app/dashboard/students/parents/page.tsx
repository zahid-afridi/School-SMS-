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
  FaEnvelope,
  FaBriefcase,
  FaMapMarkerAlt,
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
  "w-full h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 transition";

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
  const [selectedType, setSelectedType] = useState<string>("ALL");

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

  // Filter parents by search and relationship type
  const filteredParents = useMemo(() => {
    let result = parents;

    if (selectedType !== "ALL") {
      result = result.filter((p) => p.type === selectedType);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.nationalId && p.nationalId.toLowerCase().includes(q)) ||
          (p.mobileNo && p.mobileNo.toLowerCase().includes(q)) ||
          (p.whatsappNo && p.whatsappNo.toLowerCase().includes(q)) ||
          p.students?.some((s) => s.student.name.toLowerCase().includes(q))
      );
    }

    return result;
  }, [parents, search, selectedType]);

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

  const withCnicCount = useMemo(() => {
    return parents.filter((p) => p.nationalId && p.nationalId.trim() !== "").length;
  }, [parents]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: parents.length,
      FATHER: 0,
      MOTHER: 0,
      GUARDIAN: 0,
      OTHER: 0,
    };
    parents.forEach((p) => {
      if (counts[p.type] !== undefined) {
        counts[p.type]++;
      }
    });
    return counts;
  }, [parents]);

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header and Breadcrumbs */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Link href="/dashboard" className="transition hover:text-slate-600">
                Dashboard
              </Link>
              <span>/</span>
              <Link href="/dashboard/students" className="transition hover:text-slate-600">
                Students
              </Link>
              <span>/</span>
              <span className="font-semibold text-slate-800">Parents & Families</span>
            </div>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Parents & Families
              </h1>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {parents.length}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Manage parent profiles, update CNIC/contact information, and inspect linked children.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <FaRedo className={`text-slate-400 ${isFetching ? "animate-spin text-sky-600" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700 cursor-pointer"
            >
              <FaPlus /> Add Parent
            </button>
          </div>
        </div>

        {/* Pastel summary stat tiles */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-sky-100/70 bg-sky-50/70 p-5 shadow-xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
              <FaUsers size={20} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total Parents
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-900">{totalParents}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-emerald-100/70 bg-emerald-50/70 p-5 shadow-xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <FaUserGraduate size={20} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Linked Students
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-900">{linkedStudentsCount}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-orange-100/70 bg-orange-50/70 p-5 shadow-xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <FaIdCard size={20} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                CNIC Recorded
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-900">{withCnicCount}</p>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search parent by name, CNIC, mobile, or student name..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-9 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10 transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Clear search"
                >
                  <FaTimes size={13} />
                </button>
              )}
            </div>

            {/* Relationship Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
              {[
                { label: "All", value: "ALL" },
                { label: "Fathers", value: "FATHER" },
                { label: "Mothers", value: "MOTHER" },
                { label: "Guardians", value: "GUARDIAN" },
                { label: "Others", value: "OTHER" },
              ].map((tab) => {
                const count = typeCounts[tab.value] ?? 0;
                const active = selectedType === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setSelectedType(tab.value)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      active
                        ? "bg-slate-900 text-white shadow-xs"
                        : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 hover:text-slate-800"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold ${
                        active ? "bg-slate-800 text-slate-200" : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Parents List */}
        {isLoading ? (
          <PageLoader label="Loading parents and families..." />
        ) : filteredParents.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <FaUsers size={24} />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              No parent records found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {search || selectedType !== "ALL"
                ? "No parents match your search and filter criteria. Try clearing filters."
                : "No parent records created yet. Click 'Add Parent' to register one."}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {(search || selectedType !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedType("ALL");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <FaRedo size={11} /> Reset Filters
                </button>
              )}
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-sky-700 cursor-pointer"
              >
                <FaPlus size={11} /> Add Parent Now
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredParents.map((parent) => {
              const students = parent.students ?? [];
              const studentCount = students.length;
              const initials = parent.name
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase();

              return (
                <div
                  key={parent.id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-md"
                >
                  <div className="space-y-4">
                    {/* Header: Avatar, Name, Relationship Pill, Quick Actions */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 font-bold text-xs text-sky-700 border border-sky-100">
                          {initials || "P"}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold text-slate-900 group-hover:text-sky-700 transition-colors">
                            {parent.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${
                                parent.type === "MOTHER"
                                  ? "bg-purple-50 text-purple-700 border border-purple-100"
                                  : parent.type === "FATHER"
                                  ? "bg-sky-50 text-sky-700 border border-sky-100"
                                  : "bg-slate-100 text-slate-700 border border-slate-200"
                              }`}
                            >
                              {parent.type}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                studentCount > 0
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                  : "bg-slate-50 text-slate-400 border border-slate-200/60"
                              }`}
                              title="Children linked to this parent"
                            >
                              <FaUserGraduate className="text-[10px]" />
                              {studentCount} {studentCount === 1 ? "Child" : "Children"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(parent)}
                          title="Edit Parent"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-sky-600 cursor-pointer"
                        >
                          <FaEdit size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(parent)}
                          title="Delete Parent"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50/60 text-rose-600 transition hover:bg-rose-100 cursor-pointer"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Contact & Identification Grid */}
                    <div className="space-y-2 rounded-xl bg-slate-50/70 p-3.5 text-xs text-slate-600 border border-slate-100">
                      {/* CNIC */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-medium text-slate-400">
                          <FaIdCard className="text-slate-400 shrink-0" />
                          CNIC
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-800">
                          {parent.nationalId || (
                            <span className="font-sans font-normal text-slate-400 italic">
                              Not recorded
                            </span>
                          )}
                        </span>
                      </div>

                      {/* Mobile */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-medium text-slate-400">
                          <FaPhone className="text-slate-400 shrink-0" />
                          Mobile
                        </span>
                        {parent.mobileNo ? (
                          <a
                            href={`tel:${parent.mobileNo}`}
                            className="font-medium text-slate-800 hover:text-sky-600 transition"
                          >
                            {parent.mobileNo}
                          </a>
                        ) : (
                          <span className="font-normal text-slate-400 italic">Not recorded</span>
                        )}
                      </div>

                      {/* WhatsApp */}
                      {parent.whatsappNo && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-medium text-emerald-600">
                            <FaWhatsapp className="shrink-0" />
                            WhatsApp
                          </span>
                          <a
                            href={`https://wa.me/${parent.whatsappNo.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-emerald-700 hover:underline"
                          >
                            {parent.whatsappNo}
                          </a>
                        </div>
                      )}

                      {/* Email */}
                      {parent.email && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-medium text-slate-400">
                            <FaEnvelope className="text-slate-400 shrink-0" />
                            Email
                          </span>
                          <a
                            href={`mailto:${parent.email}`}
                            className="truncate max-w-[170px] font-medium text-slate-800 hover:text-sky-600"
                            title={parent.email}
                          >
                            {parent.email}
                          </a>
                        </div>
                      )}

                      {/* Occupation */}
                      {parent.occupation && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-medium text-slate-400">
                            <FaBriefcase className="text-slate-400 shrink-0" />
                            Occupation
                          </span>
                          <span className="truncate max-w-[170px] text-slate-700 font-medium">
                            {parent.occupation}
                          </span>
                        </div>
                      )}

                      {/* Address */}
                      {parent.address && (
                        <div className="flex items-start justify-between gap-2 pt-0.5">
                          <span className="flex items-center gap-1.5 font-medium text-slate-400 shrink-0">
                            <FaMapMarkerAlt className="text-slate-400 shrink-0" />
                            Address
                          </span>
                          <span className="text-right text-[11px] text-slate-600 line-clamp-1">
                            {parent.address}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Linked Children Section */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-semibold uppercase tracking-wider text-slate-400 text-[10px]">
                          Enrolled Children
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {studentCount} registered
                        </span>
                      </div>

                      {studentCount === 0 ? (
                        <p className="text-xs italic text-slate-400 py-1">
                          No students currently linked.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {students.map((st) => (
                            <Link
                              key={st.student.id}
                              href={`/dashboard/students/${st.student.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-sky-300 hover:bg-sky-50/70 hover:text-sky-700"
                            >
                              <FaUserGraduate className="text-[10px] text-sky-600" />
                              <span className="font-medium">{st.student.name}</span>
                              <span className="font-mono text-[10px] text-slate-400">
                                #{st.student.registrationNo}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal for Add / Edit Parent */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
            <div className="w-full max-w-xl rounded-2xl border border-slate-100 bg-white shadow-xl transition-all">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4.5">
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-slate-900">
                    {editingId ? "Edit Parent Details" : "Register New Parent"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {editingId
                      ? "Update parent information, CNIC, and contact numbers."
                      : "Add a parent or guardian profile to link students to."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer transition"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleSubmit}>
                <div className="max-h-[75vh] overflow-y-auto px-6 py-5 space-y-4">
                  {/* Basic Details */}
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Personal Information
                    </p>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Muhammad Tariq"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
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
                        <label className="mb-1 block text-xs font-medium text-slate-700">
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
                  </div>

                  {/* Contact Numbers */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Contact Details
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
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
                        <label className="mb-1 block text-xs font-medium text-slate-700">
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

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                          Email Address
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
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                          Occupation / Profession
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
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Residential Address
                      </label>
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="House / Street / City address"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-6 py-4 rounded-b-2xl">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating || isUpdating}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-5 text-xs font-semibold text-white shadow-xs hover:bg-sky-700 disabled:opacity-50 transition"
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
