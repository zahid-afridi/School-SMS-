"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FaUserGraduate,
  FaUsers,
  FaSearch,
  FaCheckCircle,
  FaTimes,
  FaCamera,
  FaIdCard,
  FaPhone,
  FaPlus,
} from "react-icons/fa";
import {
  useAddStudentMutation,
  useUpdateStudentMutation,
  useGetStudentByIdQuery,
  useGetNextRegistrationNoQuery,
  useLazySearchParentsQuery,
} from "@/redux/features/students/studentApi";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import type { ParentSearchResult } from "@/redux/features/students/studentTypes";
import { resolveUploadUrl } from "@/lib/apiBase";
import PageLoader from "@/app/components/PageLoader";

type ParentMode = "new" | "existing";

function getCurrentAcademicYear() {
  const d = new Date();
  const m = d.getMonth() + 1;
  const y = d.getFullYear();
  return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

function todayKey() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const EMPTY_FORM = {
  registrationNo: "",
  name: "",
  admissionDate: todayKey(),
  dateOfBirth: "",
  gender: "",
  contactPhone: "",
  email: "",
  bloodGroup: "",
  religion: "",
  nationality: "",
  motherTongue: "",
  familyCode: "",
  address: "",
  city: "",
  province: "",
  postalCode: "",
  emergencyPhone: "",
  previousSchool: "",
  previousClass: "",
  previousRollNo: "",
  birthFormId: "",
  additionalNote: "",
  classId: "",
  sectionId: "",
  academicYear: getCurrentAcademicYear(),
  rollNo: "",
  feeDiscount: "0",
  fatherName: "",
  fatherMobile: "",
  fatherCnic: "",
  fatherOccupation: "",
  motherName: "",
  motherMobile: "",
  motherCnic: "",
  photo: null as File | null,
};

const inputClass =
  "w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition disabled:bg-slate-50 disabled:text-slate-400";

export default function Page() {
  return (
    <Suspense fallback={<PageLoader label="Loading student form..." />}>
      <StudentFormInner />
    </Suspense>
  );
}

function StudentFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("editId");
  const isEditMode = Boolean(editId);

  const [form, setForm] = useState(EMPTY_FORM);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [parentMode, setParentMode] = useState<ParentMode>("new");
  const [parentSearch, setParentSearch] = useState("");
  const [cnicSearch, setCnicSearch] = useState("");
  const [selectedParents, setSelectedParents] = useState<ParentSearchResult[]>(
    []
  );
  const [primaryParentId, setPrimaryParentId] = useState("");

  const [addStudent, { isLoading: isAdding }] = useAddStudentMutation();
  const [updateStudent, { isLoading: isUpdating }] = useUpdateStudentMutation();
  const isLoading = isAdding || isUpdating;

  const { data: studentToEdit, isLoading: isStudentLoading } = useGetStudentByIdQuery(
    editId!,
    { skip: !editId }
  );

  const { data: classes = [], isLoading: classesLoading } =
    useGetAllClassesQuery();
  const [searchParents, { data: searchResults = [], isFetching: isSearching }] =
    useLazySearchParentsQuery();
  const { data: nextRegData, isFetching: loadingNextReg, refetch: refetchNextReg } =
    useGetNextRegistrationNoQuery(undefined, { skip: isEditMode });

  // Prepopulate form if in edit mode
  useEffect(() => {
    if (!studentToEdit) return;

    const currentEnrollment =
      studentToEdit.enrollments?.find((e) => e.isCurrent) ||
      studentToEdit.enrollments?.[0];

    const parentsList: ParentSearchResult[] =
      studentToEdit.parents?.map((sp) => ({
        id: sp.parent.id,
        name: sp.parent.name,
        type: sp.parent.type,
        mobileNo: sp.parent.mobileNo ?? null,
        nationalId: sp.parent.nationalId ?? null,
        students: [],
      })) || [];

    const primaryGuardian = studentToEdit.parents?.find((p) => p.isPrimaryGuardian);

    setForm({
      registrationNo: studentToEdit.registrationNo || "",
      name: studentToEdit.name || "",
      admissionDate: studentToEdit.admissionDate
        ? new Date(studentToEdit.admissionDate).toISOString().split("T")[0]
        : todayKey(),
      dateOfBirth: studentToEdit.dateOfBirth
        ? new Date(studentToEdit.dateOfBirth).toISOString().split("T")[0]
        : "",
      gender: studentToEdit.gender || "",
      contactPhone: studentToEdit.contactPhone || "",
      email: studentToEdit.email || "",
      bloodGroup: studentToEdit.bloodGroup || "",
      religion: studentToEdit.religion || "",
      nationality: studentToEdit.nationality || "",
      motherTongue: studentToEdit.motherTongue || "",
      familyCode: studentToEdit.familyCode || "",
      address: studentToEdit.address || "",
      city: studentToEdit.city || "",
      province: studentToEdit.province || "",
      postalCode: studentToEdit.postalCode || "",
      emergencyPhone: studentToEdit.emergencyPhone || "",
      previousSchool: studentToEdit.previousSchool || "",
      previousClass: studentToEdit.previousClass || "",
      previousRollNo: studentToEdit.previousRollNo || "",
      birthFormId: studentToEdit.birthFormId || "",
      additionalNote: studentToEdit.additionalNote || "",
      classId: currentEnrollment?.class?.id || "",
      sectionId: currentEnrollment?.section?.id || "",
      academicYear: currentEnrollment?.academicYear || getCurrentAcademicYear(),
      rollNo: currentEnrollment?.rollNo || "",
      feeDiscount: String(currentEnrollment?.feeDiscount ?? 0),
      fatherName: "",
      fatherMobile: "",
      fatherCnic: "",
      fatherOccupation: "",
      motherName: "",
      motherMobile: "",
      motherCnic: "",
      photo: null,
    });

    if (studentToEdit.photoUrl) {
      setPhotoPreview(resolveUploadUrl(studentToEdit.photoUrl));
    }

    if (parentsList.length > 0) {
      setParentMode("existing");
      setSelectedParents(parentsList);
      setPrimaryParentId(primaryGuardian?.parent.id || parentsList[0]?.id || "");
    }
  }, [studentToEdit]);

  useEffect(() => {
    if (!isEditMode && nextRegData?.nextRegistrationNo) {
      setForm((prev) => ({
        ...prev,
        registrationNo: nextRegData.nextRegistrationNo,
      }));
    }
  }, [nextRegData?.nextRegistrationNo, isEditMode]);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === form.classId) ?? null,
    [classes, form.classId]
  );

  useEffect(() => {
    const term = parentSearch.trim();
    const cnic = cnicSearch.trim();
    if (parentMode !== "existing") return;
    if (term.length < 2 && cnic.length < 4) return;

    const timer = setTimeout(() => {
      searchParents({
        ...(term.length >= 2 ? { search: term } : {}),
        ...(cnic.length >= 4 ? { nationalId: cnic } : {}),
        limit: 20,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [parentSearch, cnicSearch, parentMode, searchParents]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => {
      if (name === "classId") return { ...prev, classId: value, sectionId: "" };
      return { ...prev, [name]: value };
    });
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setForm((prev) => ({ ...prev, photo: file }));
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const toggleParent = (parent: ParentSearchResult) => {
    setSelectedParents((prev) => {
      const exists = prev.some((p) => p.id === parent.id);
      if (exists) {
        const next = prev.filter((p) => p.id !== parent.id);
        if (primaryParentId === parent.id) {
          setPrimaryParentId(next[0]?.id ?? "");
        }
        return next;
      }
      if (prev.length === 0) setPrimaryParentId(parent.id);
      return [...prev, parent];
    });
  };

  const validate = (): string | null => {
    const regNo = (form.registrationNo || nextRegData?.nextRegistrationNo || "1").trim();
    if (!regNo) return "Registration number is required";
    if (!form.name.trim()) return "Student name is required";
    if (!form.admissionDate) return "Admission date is required";
    if (!form.classId) return "Class is required";
    if (!form.academicYear.trim()) return "Academic year is required";

    if (parentMode === "new") {
      if (!form.fatherName.trim() && !form.motherName.trim()) {
        return "Add at least one parent (father or mother)";
      }
    } else if (selectedParents.length === 0) {
      return "Select at least one existing parent";
    }

    return null;
  };

  const resetAll = () => {
    setForm({
      ...EMPTY_FORM,
      admissionDate: todayKey(),
      registrationNo: nextRegData?.nextRegistrationNo || "1",
    });
    setPhotoPreview(null);
    setSelectedParents([]);
    setPrimaryParentId("");
    setParentSearch("");
    setCnicSearch("");
    setParentMode("new");
    refetchNextReg();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    const finalRegNo = (
      form.registrationNo ||
      nextRegData?.nextRegistrationNo ||
      "1"
    ).trim();

    const formData = new FormData();
    formData.append("registrationNo", finalRegNo);
    formData.append("name", form.name.trim());
    formData.append("admissionDate", form.admissionDate);
    formData.append("classId", form.classId);
    formData.append("academicYear", form.academicYear.trim());

    if (parentMode === "existing") {
      formData.append("existing", "true");
      formData.append(
        "parentIds",
        JSON.stringify(selectedParents.map((p) => p.id))
      );
      if (primaryParentId) formData.append("primaryParentId", primaryParentId);
    } else {
      const parents = [];
      if (form.fatherName.trim()) {
        parents.push({
          name: form.fatherName.trim(),
          type: "FATHER",
          mobileNo: form.fatherMobile || undefined,
          nationalId: form.fatherCnic || undefined,
          occupation: form.fatherOccupation || undefined,
          isPrimaryGuardian: true,
          isEmergencyContact: true,
        });
      }
      if (form.motherName.trim()) {
        parents.push({
          name: form.motherName.trim(),
          type: "MOTHER",
          mobileNo: form.motherMobile || undefined,
          nationalId: form.motherCnic || undefined,
          isPrimaryGuardian: !form.fatherName.trim(),
          isEmergencyContact: !form.fatherName.trim(),
        });
      }
      formData.append("existing", "false");
      formData.append("parents", JSON.stringify(parents));
    }

    const optionalFields: Array<[string, string]> = [
      ["sectionId", form.sectionId],
      ["rollNo", form.rollNo],
      ["feeDiscount", form.feeDiscount || "0"],
      ["contactPhone", form.contactPhone],
      ["email", form.email],
      ["dateOfBirth", form.dateOfBirth],
      ["gender", form.gender],
      ["bloodGroup", form.bloodGroup],
      ["religion", form.religion],
      ["nationality", form.nationality],
      ["motherTongue", form.motherTongue],
      ["familyCode", form.familyCode],
      ["address", form.address],
      ["city", form.city],
      ["province", form.province],
      ["postalCode", form.postalCode],
      ["emergencyPhone", form.emergencyPhone],
      ["previousSchool", form.previousSchool],
      ["previousClass", form.previousClass],
      ["previousRollNo", form.previousRollNo],
      ["birthFormId", form.birthFormId],
      ["additionalNote", form.additionalNote],
    ];

    optionalFields.forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });
    if (form.photo) formData.append("photo", form.photo);

    try {
      if (isEditMode && editId) {
        await updateStudent({ id: editId, data: formData }).unwrap();
        toast.success("Student updated successfully");
        router.push("/dashboard/students");
      } else {
        const res = await addStudent(formData).unwrap();
        const creds = res.data.credentials;
        toast.success(
          `${res.message}. Login: ${creds.username} / ${creds.password}`
        );
        resetAll();
        router.push("/dashboard/students");
      }
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          (isEditMode ? "Failed to update student" : "Failed to add student")
      );
    }
  };

  if (isEditMode && isStudentLoading) {
    return (
      <div className="w-full min-w-0 pb-16">
        <PageLoader label="Loading student details..." />
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {isEditMode ? "Edit student" : "Add student"}
          </h1>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={resetAll}
              className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="submit"
              form="student-form"
              disabled={isLoading}
              className="h-10 cursor-pointer rounded-xl bg-sky-600 px-5 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:opacity-50"
            >
              {isEditMode
                ? isUpdating
                  ? "Updating…"
                  : "Update student"
                : isLoading
                ? "Saving…"
                : "Save student"}
            </button>
          </div>
        </div>

        <form id="student-form" onSubmit={handleSubmit} className="space-y-4">
          <Section
            title="Student information"
            icon={<FaUserGraduate size={15} />}
          >
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[140px_1fr]">
              <label className="flex cursor-pointer flex-col items-center">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50 transition-colors hover:border-sky-400 hover:bg-sky-50/30">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="p-3 text-center text-slate-400">
                      <FaCamera className="mx-auto mb-1.5 text-xl" />
                      <p className="text-[11px]">Upload photo</p>
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImage}
                />
                {photoPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setForm((p) => ({ ...p, photo: null }));
                      setPhotoPreview(null);
                    }}
                    className="mt-2 cursor-pointer text-xs text-rose-600 hover:text-rose-800"
                  >
                    Remove photo
                  </button>
                )}
              </label>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-medium text-slate-600">
                      Registration No <span className="text-rose-500">*</span>
                    </label>
                    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {isEditMode ? "Assigned" : "Auto"}
                    </span>
                  </div>
                  <input
                    type="text"
                    name="registrationNo"
                    value={
                      !isEditMode && loadingNextReg
                        ? "Loading..."
                        : form.registrationNo || nextRegData?.nextRegistrationNo || "1"
                    }
                    readOnly
                    disabled
                    aria-readonly="true"
                    title={
                      isEditMode
                        ? "Student registration number."
                        : "Auto-assigned sequentially by the database. Not editable."
                    }
                    className={`${inputClass} bg-slate-100/80 text-slate-700 font-mono font-semibold cursor-not-allowed select-none border-slate-200`}
                  />
                </div>
                <Field
                  label="Full name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Student name"
                  required
                />
                <Field
                  label="Admission date"
                  name="admissionDate"
                  type="date"
                  value={form.admissionDate}
                  onChange={handleChange}
                  required
                />
                <Field
                  label="Date of birth"
                  name="dateOfBirth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                />
                <Select
                  label="Gender"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  options={[
                    { value: "", label: "Select gender" },
                    { value: "MALE", label: "Male" },
                    { value: "FEMALE", label: "Female" },
                    { value: "OTHER", label: "Other" },
                  ]}
                />
                <Field
                  label="Contact Phone (SMS)"
                  name="contactPhone"
                  value={form.contactPhone}
                  onChange={handleChange}
                  placeholder="03XX XXXXXXX"
                />
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@gmail.com"
                />
                <Select
                  label="Blood group"
                  name="bloodGroup"
                  value={form.bloodGroup}
                  onChange={handleChange}
                  options={[
                    { value: "", label: "Select" },
                    ...["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                      (g) => ({ value: g, label: g })
                    ),
                  ]}
                />
                <Select
                  label="Religion"
                  name="religion"
                  value={form.religion}
                  onChange={handleChange}
                  options={[
                    { value: "", label: "Select religion" },
                    { value: "Islam", label: "Islam" },
                    { value: "Christianity", label: "Christianity" },
                    { value: "Hinduism", label: "Hinduism" },
                    { value: "Sikhism", label: "Sikhism" },
                    { value: "Other", label: "Other" },
                  ]}
                />
                <Field
                  label="Nationality"
                  name="nationality"
                  value={form.nationality}
                  onChange={handleChange}
                />
                <Field
                  label="Mother tongue"
                  name="motherTongue"
                  value={form.motherTongue}
                  onChange={handleChange}
                />
                <Field
                  label="Family code"
                  name="familyCode"
                  value={form.familyCode}
                  onChange={handleChange}
                  placeholder="Shared sibling code"
                />
                <Field
                  label="B-Form / birth ID"
                  name="birthFormId"
                  value={form.birthFormId}
                  onChange={handleChange}
                />
                <Field
                  label="Emergency phone"
                  name="emergencyPhone"
                  value={form.emergencyPhone}
                  onChange={handleChange}
                />
                <div className="sm:col-span-2 xl:col-span-3">
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Address
                  </label>
                  <textarea
                    name="address"
                    rows={2}
                    value={form.address}
                    onChange={handleChange}
                    className={`${inputClass} h-auto resize-none py-2.5`}
                    placeholder="Home address"
                  />
                </div>
                <Field
                  label="City"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                />
                <Field
                  label="Province"
                  name="province"
                  value={form.province}
                  onChange={handleChange}
                />
                <Field
                  label="Postal code"
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                />
              </div>
            </div>
          </Section>

          <Section
            title="Enrollment"
            icon={<FaPlus size={14} />}
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              <Select
                label="Class"
                name="classId"
                value={form.classId}
                onChange={handleChange}
                disabled={classesLoading}
                required
                options={[
                  { value: "", label: "Select class" },
                  ...classes.map((c) => ({
                    value: c.id,
                    label: `${c.className} · PKR ${c.montlyFee.toLocaleString()}/mo`,
                  })),
                ]}
              />
              <Select
                label="Section"
                name="sectionId"
                value={form.sectionId}
                onChange={handleChange}
                disabled={!selectedClass}
                options={[
                  { value: "", label: "Select section" },
                  ...(selectedClass?.sections.map((s) => ({
                    value: s.id,
                    label: s.sectionName,
                  })) ?? []),
                ]}
              />
              <Field
                label="Academic year"
                name="academicYear"
                value={form.academicYear}
                onChange={handleChange}
                placeholder="2026-2027"
                required
              />
              <Field
                label="Roll No"
                name="rollNo"
                value={form.rollNo}
                onChange={handleChange}
              />
              <Field
                label="Tuition discount (% off base tuition)"
                name="feeDiscount"
                type="number"
                value={form.feeDiscount}
                onChange={handleChange}
                placeholder="e.g. 10"
              />
              <Field
                label="Previous school"
                name="previousSchool"
                value={form.previousSchool}
                onChange={handleChange}
              />
              <Field
                label="Previous class"
                name="previousClass"
                value={form.previousClass}
                onChange={handleChange}
              />
              <Field
                label="Previous roll no"
                name="previousRollNo"
                value={form.previousRollNo}
                onChange={handleChange}
              />
            </div>
            {selectedClass && (
              <p className="mt-3 text-xs text-slate-500">
                Monthly tuition for {selectedClass.className} is{" "}
                <span className="font-medium text-slate-700">
                  PKR {selectedClass.montlyFee.toLocaleString()}
                </span>
                .
              </p>
            )}
          </Section>

          <Section
            title="Parent / guardian"
            icon={<FaUsers size={15} />}
          >
            <div className="mb-4 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <ModeButton
                active={parentMode === "new"}
                onClick={() => setParentMode("new")}
                label="Add new parents"
              />
              <ModeButton
                active={parentMode === "existing"}
                onClick={() => setParentMode("existing")}
                label="Link existing parents"
              />
            </div>

            {parentMode === "new" ? (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Father
                  </h3>
                  <Field
                    label="Father name"
                    name="fatherName"
                    value={form.fatherName}
                    onChange={handleChange}
                    required={!form.motherName.trim()}
                  />
                  <Field
                    label="Mobile"
                    name="fatherMobile"
                    value={form.fatherMobile}
                    onChange={handleChange}
                  />
                  <Field
                    label="CNIC"
                    name="fatherCnic"
                    value={form.fatherCnic}
                    onChange={handleChange}
                    placeholder="xxxxx-xxxxxxx-x"
                  />
                  <Field
                    label="Occupation"
                    name="fatherOccupation"
                    value={form.fatherOccupation}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Mother
                  </h3>
                  <Field
                    label="Mother name"
                    name="motherName"
                    value={form.motherName}
                    onChange={handleChange}
                    required={!form.fatherName.trim()}
                  />
                  <Field
                    label="Mobile"
                    name="motherMobile"
                    value={form.motherMobile}
                    onChange={handleChange}
                  />
                  <Field
                    label="CNIC"
                    name="motherCnic"
                    value={form.motherCnic}
                    onChange={handleChange}
                    placeholder="xxxxx-xxxxxxx-x"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  <div className="relative">
                    <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={parentSearch}
                      onChange={(e) => setParentSearch(e.target.value)}
                      placeholder="Search by name or mobile"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                  <div className="relative">
                    <FaIdCard className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={cnicSearch}
                      onChange={(e) => setCnicSearch(e.target.value)}
                      placeholder="Search by CNIC"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                {selectedParents.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedParents.map((parent) => (
                      <span
                        key={parent.id}
                        className="inline-flex items-center gap-2 rounded-full bg-sky-600 px-3 py-1.5 text-xs font-medium text-white"
                      >
                        {parent.name}
                        {primaryParentId === parent.id && (
                          <span className="rounded-full bg-white/20 px-2 py-0.5">
                            Primary
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleParent(parent)}
                          className="cursor-pointer hover:text-rose-100"
                        >
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
                  {isSearching ? (
                    <p className="p-4 text-sm text-slate-500">Searching...</p>
                  ) : searchResults.length === 0 ? (
                    <p className="p-4 text-sm text-slate-500">
                      Type a name, mobile, or CNIC to find existing parents.
                    </p>
                  ) : (
                    <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                      {searchResults.map((parent) => {
                        const selected = selectedParents.some(
                          (p) => p.id === parent.id
                        );
                        const linkedNames =
                          parent.students
                            ?.map((s) => s.student.name)
                            .join(", ") || "No linked students";

                        return (
                          <li
                            key={parent.id}
                            className={`flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                              selected ? "bg-sky-50/70" : "hover:bg-slate-50"
                            }`}
                          >
                            <div>
                              <p className="font-semibold text-slate-800">
                                {parent.name}{" "}
                                <span className="text-xs font-medium text-slate-400">
                                  ({parent.type})
                                </span>
                              </p>
                              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1">
                                  <FaIdCard /> {parent.nationalId || "No CNIC"}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <FaPhone /> {parent.mobileNo || "No mobile"}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-400">
                                Linked: {linkedNames}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {selected && (
                                <button
                                  type="button"
                                  onClick={() => setPrimaryParentId(parent.id)}
                                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                                    primaryParentId === parent.id
                                      ? "border-sky-600 bg-sky-600 text-white"
                                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                  }`}
                                >
                                  {primaryParentId === parent.id
                                    ? "Primary"
                                    : "Make primary"}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleParent(parent)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                                  selected
                                    ? "bg-sky-600 text-white hover:bg-sky-700"
                                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {selected ? (
                                  <>
                                    <FaCheckCircle /> Selected
                                  </>
                                ) : (
                                  "Select"
                                )}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </Section>

          <Section title="Additional note">
            <textarea
              name="additionalNote"
              rows={3}
              value={form.additionalNote}
              onChange={handleChange}
              className={`${inputClass} h-auto resize-none py-2.5`}
              placeholder="Any extra notes about this student..."
            />
          </Section>

          <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row sm:gap-3">
            <button
              type="button"
              onClick={resetAll}
              className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="h-11 cursor-pointer rounded-xl bg-sky-600 px-6 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
            >
              {isEditMode
                ? isUpdating
                  ? "Updating..."
                  : "Update student"
                : isLoading
                ? "Saving..."
                : "Save student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
        {icon && <span className="shrink-0 text-slate-500">{icon}</span>}
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ModeButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200"
          : "text-slate-600 hover:text-slate-900"
      }`}
    >
      {label}
    </button>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  );
}

function Select({
  label,
  name,
  value,
  onChange,
  options,
  disabled,
  required,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`${inputClass} cursor-pointer`}
      >
        {options.map((opt) => (
          <option key={`${opt.value}-${opt.label}`} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
