"use client";

import Link from "next/link";
import PageLoader from "@/app/components/PageLoader";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FaCheck,
  FaSearch,
  FaMoneyBillWave,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSlidersH,
  FaLayerGroup,
  FaTimes,
  FaLock,
  FaSchool,
  FaGraduationCap,
  FaUserGraduate,
  FaInfoCircle,
  FaToggleOn,
  FaToggleOff,
  FaCheckCircle,
} from "react-icons/fa";
import {
  useGetFeeStructureQuery,
  useSaveFeeStructureMutation,
  useGetFeeParticularsQuery,
  useCreateFeeParticularMutation,
  useUpdateFeeParticularMutation,
  useDeleteFeeParticularMutation,
} from "@/redux/features/fees/feeApi";
import type {
  FeeScope,
  FeeParticularItem,
} from "@/redux/features/fees/feeTypes";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import { useGetAllStudentsQuery } from "@/redux/features/students/studentApi";
import FeeNavHeader from "../../fees/components/FeeNavHeader";

const inputClass =
  "w-full border border-slate-200 bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition";

export default function FeesStructureSettingsPage() {
  const [activeTab, setActiveTab] = useState<"amounts" | "heads">("amounts");

  // Tab 1: Amount assignment state
  const [scope, setScope] = useState<FeeScope>("ALL_STUDENTS");
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Tab 2: Particulars Management state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<FeeParticularItem | null>(null);
  const [formLabel, setFormLabel] = useState("");
  const [formKey, setFormKey] = useState("");
  const [formSortOrder, setFormSortOrder] = useState("50");
  const [formCycle, setFormCycle] = useState<"MONTHLY" | "ONCE">("MONTHLY");

  const { data: classes = [] } = useGetAllClassesQuery();
  const { data: particularsList = [], isLoading: loadingParticulars } =
    useGetFeeParticularsQuery();
  const [createParticular, { isLoading: isCreating }] =
    useCreateFeeParticularMutation();
  const [updateParticular, { isLoading: isUpdating }] =
    useUpdateFeeParticularMutation();
  const [deleteParticular, { isLoading: isDeleting }] =
    useDeleteFeeParticularMutation();

  const { data: studentsData } = useGetAllStudentsQuery(
    {
      search: studentSearch || undefined,
      limit: 20,
      status: "ACTIVE",
    },
    { skip: scope !== "STUDENT" || studentSearch.trim().length < 1 }
  );

  const queryArgs = useMemo(() => {
    if (scope === "CLASS" && !classId) return null;
    if (scope === "STUDENT" && !studentId) return null;
    return {
      scope,
      ...(scope === "CLASS" ? { classId } : {}),
      ...(scope === "STUDENT" ? { studentId } : {}),
    };
  }, [scope, classId, studentId]);

  const { data, isLoading, isFetching, isError } = useGetFeeStructureQuery(
    queryArgs as { scope: FeeScope; classId?: string; studentId?: string },
    { skip: !queryArgs }
  );

  const [saveFeeStructure, { isLoading: isSaving }] =
    useSaveFeeStructureMutation();

  useEffect(() => {
    if (!data?.items) return;
    const next: Record<string, string> = {};
    data.items.forEach((item) => {
      next[item.particularId] = String(item.amount ?? 0);
    });
    setAmounts(next);
    setHasUnsavedChanges(false);
  }, [data]);

  const handleScopeChange = (value: FeeScope) => {
    setScope(value);
    setClassId("");
    setStudentId("");
    setStudentSearch("");
    setAmounts({});
    setHasUnsavedChanges(false);
  };

  const handleAmountChange = (particularId: string, val: string) => {
    setAmounts((prev) => ({ ...prev, [particularId]: val }));
    setHasUnsavedChanges(true);
  };

  const handleSave = async () => {
    if (!queryArgs || !data) {
      toast.error("Select fee particulars target first");
      return;
    }

    const items = data.items
      .filter((item) => item.isEditable)
      .map((item) => ({
        particularId: item.particularId,
        amount: Number(amounts[item.particularId] ?? 0),
      }));

    try {
      const res = await saveFeeStructure({
        scope,
        ...(scope === "CLASS" ? { classId } : {}),
        ...(scope === "STUDENT" ? { studentId } : {}),
        items,
      }).unwrap();
      toast.success(res.message || "Fee structure saved successfully");
      setHasUnsavedChanges(false);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to save fee structure"
      );
    }
  };

  const handleCreateParticular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLabel.trim()) {
      toast.error("Label is required");
      return;
    }
    try {
      await createParticular({
        label: formLabel.trim(),
        key: formKey.trim() || undefined,
        sortOrder: Number(formSortOrder) || 50,
        billingCycle: formCycle,
      }).unwrap();
      toast.success("Fee head created successfully");
      setShowAddModal(false);
      setFormLabel("");
      setFormKey("");
      setFormSortOrder("50");
      setFormCycle("MONTHLY");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to create fee head"
      );
    }
  };

  const handleUpdateParticular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      await updateParticular({
        id: editingItem.id,
        label: formLabel.trim() || editingItem.label,
        sortOrder: Number(formSortOrder) || editingItem.sortOrder,
        isActive: editingItem.isActive,
        billingCycle: formCycle,
      }).unwrap();
      toast.success("Fee head updated");
      setEditingItem(null);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to update fee head"
      );
    }
  };

  const handleToggleActive = async (item: FeeParticularItem) => {
    try {
      await updateParticular({
        id: item.id,
        isActive: !item.isActive,
      }).unwrap();
      toast.success(
        `${item.label} is now ${!item.isActive ? "Active" : "Inactive"}`
      );
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to toggle status"
      );
    }
  };

  const handleDeleteParticular = async (item: FeeParticularItem) => {
    if (item.isSystem) {
      toast.error("System particulars cannot be deleted");
      return;
    }
    if (
      !confirm(
        `Are you sure you want to delete "${item.label}"? If it has been used in existing invoices, it will be safely deactivated.`
      )
    ) {
      return;
    }
    try {
      await deleteParticular(item.id).unwrap();
      toast.success("Fee particular deleted or deactivated");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Cannot delete fee particular"
      );
    }
  };

  const students = studentsData?.students ?? [];
  const selectedStudent =
    students.find((s) => s.id === studentId) || data?.student || null;

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation Bar */}
        <FeeNavHeader
          title="Fee rates"
          subtitle="Set admission, exam, transport, and other fee amounts for the school, a class, or one student."
        />

        {/* Tab Switcher */}
        <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("amounts")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeTab === "amounts"
                ? "bg-white text-slate-900 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FaSlidersH className={activeTab === "amounts" ? "text-slate-900" : "text-slate-400"} size={11} />
            <span>Set rates</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("heads")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeTab === "heads"
                ? "bg-white text-slate-900 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FaLayerGroup className={activeTab === "heads" ? "text-slate-900" : "text-slate-400"} size={11} />
            <span>Manage fee heads</span>
          </button>
        </div>

        {/* TAB 1: Set Particular Amounts */}
        {activeTab === "amounts" && (
          <div className="space-y-5">
            {/* Scope Selector Card */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">
                  Applies to
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    ["ALL_STUDENTS", "All students (School default)"],
                    ["CLASS", "Specific class"],
                    ["STUDENT", "Specific student"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleScopeChange(val as FeeScope)}
                      className={`h-9 px-3.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                        scope === val
                          ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Class Selector */}
              {scope === "CLASS" && (
                <div className="pt-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Class
                  </label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full sm:w-80 h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-slate-800 focus:outline-none"
                  >
                    <option value="">Choose a class...</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.className} (Base Tuition: PKR {c.montlyFee.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Student Search */}
              {scope === "STUDENT" && (
                <div className="pt-2 max-w-md">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Student
                  </label>
                  <div className="relative">
                    <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                    <input
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search by student name or registration #..."
                      className="w-full h-10 pl-9 pr-8 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none"
                    />
                    {studentSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          setStudentSearch("");
                          setStudentId("");
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      >
                        <FaTimes size={10} />
                      </button>
                    )}
                  </div>

                  {studentSearch.trim() && students.length > 0 && !studentId && (
                    <ul className="mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-lg z-20 relative">
                      {students.map((student) => (
                        <li key={student.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setStudentId(student.id);
                              setStudentSearch(
                                `${student.name} (${student.registrationNo})`
                              );
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                          >
                            <div>
                              <span className="font-semibold text-slate-900 text-xs">
                                {student.name}
                              </span>
                              <span className="text-slate-400 ml-2 font-mono text-[11px]">
                                #{student.registrationNo}
                              </span>
                            </div>
                            <span className="text-xs text-slate-500">
                              Select →
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {selectedStudent && studentId && (
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                      <div className="text-xs">
                        <span className="font-semibold text-slate-900">
                          {selectedStudent.name}
                        </span>
                        <span className="text-slate-500 ml-2 font-mono text-[11px]">
                          #{selectedStudent.registrationNo}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setStudentId("");
                          setStudentSearch("");
                        }}
                        className="text-xs text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Configure Particular Amounts Grid */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Fee particular amounts
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Amounts entered here are billed to monthly invoices when generated.
                  </p>
                </div>

                {hasUnsavedChanges && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                    Unsaved changes
                  </span>
                )}
              </div>

              {!queryArgs ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  {scope === "CLASS"
                    ? "Please select a class above to load particulars."
                    : "Please search and select a student above to load particulars."}
                </div>
              ) : isLoading || isFetching ? (
                <div className="py-12 flex justify-center">
                  <PageLoader compact label="Loading particulars..." />
                </div>
              ) : isError || !data ? (
                <div className="py-12 text-center text-rose-500 text-xs">
                  Failed to load fee particulars for selected target.
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Scope Info Callout */}
                  {scope === "ALL_STUDENTS" && (
                    <div className="p-3.5 rounded-xl bg-sky-50/80 border border-sky-100 text-xs text-sky-900 flex items-start gap-2.5">
                      <FaInfoCircle className="text-sky-600 shrink-0 mt-0.5 text-sm" />
                      <div>
                        <p className="font-semibold text-sky-950">
                          School-wide Extra Particulars
                        </p>
                        <p className="text-sky-800 text-[11px] mt-0.5 leading-relaxed">
                          Base monthly tuition is configured per class in <strong>Class Settings</strong>. The fee particulars below (Exam, Computer, Sports, Lab, etc.) apply school-wide unless overridden for a specific class or student.
                        </p>
                      </div>
                    </div>
                  )}

                  {data.class && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div>
                        <p className="font-semibold text-slate-900">
                          Base Tuition: PKR {data.class.montlyFee.toLocaleString()} / month
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Base tuition for {data.class.className} is managed in Class settings. Particulars below are billed in addition to tuition.
                        </p>
                      </div>
                      <Link
                        href="/dashboard/classes/all-classes"
                        className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-sky-700 border border-slate-200 shadow-2xs hover:bg-slate-50 hover:text-sky-800 transition"
                      >
                        Edit Class Tuition →
                      </Link>
                    </div>
                  )}

                  {/* Fee Items Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {data.items.map((item) => (
                      <div
                        key={item.particularId}
                        className={`p-3.5 rounded-xl border transition flex flex-col justify-between space-y-2.5 ${
                          item.isEditable
                            ? "bg-white border-slate-200 hover:border-slate-300"
                            : "bg-slate-50/70 border-slate-200/60"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-xs text-slate-900 block">
                              {item.label}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {item.key}
                              {item.billingCycle === "ONCE" ? " · Once" : " · Every month"}
                            </span>
                            {item.key === "FINE" && (
                              <span className="mt-1 block text-[10px] text-amber-700 bg-amber-50 rounded px-1.5 py-0.5 border border-amber-200/60 font-sans">
                                Late fee applied on overdue bills via Dues, not monthly billing
                              </span>
                            )}
                          </div>

                          {!item.isEditable ? (
                            <span className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                              <FaLock size={8} /> Auto Managed
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 font-medium">
                              Customizable
                            </span>
                          )}
                        </div>

                        {item.isEditable ? (
                          <div>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                PKR
                              </span>
                              <input
                                type="number"
                                min={0}
                                value={amounts[item.particularId] ?? "0"}
                                onChange={(e) =>
                                  handleAmountChange(item.particularId, e.target.value)
                                }
                                className="w-full h-9 pl-11 pr-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900 focus:border-slate-800 focus:outline-none transition"
                              />
                            </div>
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <button
                                type="button"
                                onClick={() => handleAmountChange(item.particularId, "0")}
                                className="text-[10px] text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded cursor-pointer transition"
                              >
                                0
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAmountChange(
                                    item.particularId,
                                    String(Number(amounts[item.particularId] ?? 0) + 500)
                                  )
                                }
                                className="text-[10px] text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded cursor-pointer transition"
                              >
                                +500
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAmountChange(
                                    item.particularId,
                                    String(Number(amounts[item.particularId] ?? 0) + 1000)
                                  )
                                }
                                className="text-[10px] text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded cursor-pointer transition"
                              >
                                +1,000
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="h-9 px-3 rounded-lg bg-slate-100/70 border border-slate-200/50 flex items-center justify-between text-xs font-medium text-slate-600">
                            <span>Computed:</span>
                            <span className="font-semibold text-slate-800">
                              {typeof item.displayValue === "number"
                                ? `PKR ${item.displayValue.toLocaleString()}`
                                : item.displayValue}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Save Button */}
                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={!queryArgs || isSaving || !data}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition cursor-pointer disabled:opacity-50"
                    >
                      <FaCheck size={10} />
                      <span>{isSaving ? "Saving..." : "Save changes"}</span>
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: Manage Fee Heads */}
        {activeTab === "heads" && (
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Fee heads catalog
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure billing categories (Tuition, Admission, Exam, Transport, etc.).
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFormLabel("");
                  setFormKey("");
                  setFormSortOrder("50");
                  setFormCycle("MONTHLY");
                  setShowAddModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition cursor-pointer self-start sm:self-auto"
              >
                <FaPlus size={9} />
                <span>Add fee head</span>
              </button>
            </div>

            {loadingParticulars ? (
              <div className="py-16 flex justify-center">
                <PageLoader compact label="Loading Fee Heads..." />
              </div>
            ) : particularsList.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs">
                No fee particulars configured yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-slate-400 font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Particular Name</th>
                      <th className="py-3 px-4">System Key</th>
                      <th className="py-3 px-4 text-center">Billed</th>
                      <th className="py-3 px-4 text-center">Category Type</th>
                      <th className="py-3 px-4 text-center">Active Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {particularsList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {item.label}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-500">
                          {item.key}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              item.billingCycle === "ONCE"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-sky-50 text-sky-800 border-sky-200"
                            }`}
                          >
                            {item.billingCycle === "ONCE" ? "Once" : "Every month"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {item.isSystem ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              <FaLock size={8} /> System Protected
                            </span>
                          ) : (
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                              Custom Head
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(item)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                              item.isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                : "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200"
                            }`}
                          >
                            {item.isActive ? (
                              <>
                                <FaToggleOn size={13} className="text-emerald-600" />
                                <span>Active</span>
                              </>
                            ) : (
                              <>
                                <FaToggleOff size={13} className="text-slate-400" />
                                <span>Disabled</span>
                              </>
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(item);
                                setFormLabel(item.label);
                                setFormSortOrder(String(item.sortOrder));
                                setFormCycle(item.billingCycle === "ONCE" ? "ONCE" : "MONTHLY");
                              }}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                              title="Edit label & sort order"
                            >
                              <FaEdit size={11} />
                            </button>
                            {!item.isSystem && (
                              <button
                                type="button"
                                onClick={() => handleDeleteParticular(item)}
                                disabled={isDeleting}
                                className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                title="Delete fee head"
                              >
                                <FaTrash size={11} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Modal: Create Fee Particular */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <FaPlus className="text-emerald-600" /> Add Custom Fee Head
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleCreateParticular} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Head Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={formLabel}
                    onChange={(e) => {
                      setFormLabel(e.target.value);
                      if (!formKey) {
                        setFormKey(
                          e.target.value
                            .trim()
                            .toUpperCase()
                            .replace(/[^A-Z0-9_]/g, "_")
                        );
                      }
                    }}
                    placeholder="e.g. Science Lab Charges, Sports Fee"
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    System Code Key
                  </label>
                  <input
                    type="text"
                    value={formKey}
                    onChange={(e) => setFormKey(e.target.value)}
                    placeholder="e.g. LAB_CHARGES"
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 font-mono uppercase focus:border-emerald-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Auto-generated unique code identifier used in invoices and receipts.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Display Sort Order
                  </label>
                  <input
                    type="number"
                    value={formSortOrder}
                    onChange={(e) => setFormSortOrder(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    How often
                  </label>
                  <select
                    value={formCycle}
                    onChange={(e) =>
                      setFormCycle(e.target.value === "ONCE" ? "ONCE" : "MONTHLY")
                    }
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="MONTHLY">Every month</option>
                    <option value="ONCE">Once (admission, books, uniform)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg cursor-pointer"
                  >
                    {isCreating ? "Creating..." : "Save fee head"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Fee Particular */}
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                  <FaEdit className="text-slate-400" />
                  <span>Edit fee head</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <FaTimes size={13} />
                </button>
              </div>

              <form onSubmit={handleUpdateParticular} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Label Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formLabel}
                    onChange={(e) => setFormLabel(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Display Sort Order
                  </label>
                  <input
                    type="number"
                    value={formSortOrder}
                    onChange={(e) => setFormSortOrder(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    How often
                  </label>
                  <select
                    value={formCycle}
                    onChange={(e) =>
                      setFormCycle(e.target.value === "ONCE" ? "ONCE" : "MONTHLY")
                    }
                    className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
                  >
                    <option value="MONTHLY">Every month</option>
                    <option value="ONCE">Once per student</option>
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Once means the student is charged the first time a bill is made, then never again.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg cursor-pointer"
                  >
                    {isUpdating ? "Saving..." : "Save changes"}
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
