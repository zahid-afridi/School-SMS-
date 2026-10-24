"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  FaBriefcase,
  FaCamera,
  FaCheckCircle,
  FaCopy,
  FaGraduationCap,
  FaTimes,
  FaUserTie,
} from "react-icons/fa";

import { useRegisterTeacherMutation } from "@/redux/features/teachers/teacherApi";
import {
  CREATABLE_DESIGNATIONS,
  DESIGNATION_LABELS,
  type EmployeeDesignation,
} from "@/redux/features/teachers/teacherTypes";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const RELIGIONS = [
  "Islam",
  "Christianity",
  "Hinduism",
  "Sikhism",
  "Buddhism",
  "Other",
];

function todayKey() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const EMPTY_FORM = {
  fullName: "",
  fatherName: "",
  gender: "",
  dob: "",
  bloodGroup: "",
  cnic: "",
  phone: "",
  nationality: "Pakistani",
  religion: "",
  address: "",
  designation: "TEACHER" as EmployeeDesignation | string,
  salary: "",
  experience: "",
  joiningDate: todayKey(),
  qualification: "",
  university: "",
  passingYear: "",
  certifications: "",
  photo: null as File | null,
};

const inputClass =
  "w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition disabled:bg-slate-50 disabled:text-slate-400";

type EmployeeFormProps = {
  lockedDesignation?: EmployeeDesignation;
};

export default function EmployeeForm({
  lockedDesignation,
}: EmployeeFormProps) {
  const [teacher, setTeacher] = useState({
    ...EMPTY_FORM,
    designation: lockedDesignation ?? EMPTY_FORM.designation,
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [successStaff, setSuccessStaff] = useState<{
    name: string;
    role: string;
    username: string;
    password: string;
  } | null>(null);

  const [registerTeacher, { isLoading }] = useRegisterTeacherMutation();

  const isTeacherPage = lockedDesignation === "TEACHER";
  const pageTitle = isTeacherPage ? "Add teacher" : "Add employee";
  const pageSubtitle = isTeacherPage
    ? "Create a teacher profile with personal, employment, and education details. Fields marked with * are required."
    : "Add teachers, accountants, librarians, and other staff. Choose a designation below. Fields marked with * are required.";
  const saveLabel = isTeacherPage ? "Save teacher" : "Save employee";

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setTeacher((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setTeacher((prev) => ({ ...prev, photo: null }));
      setPhotoPreview(null);
      return;
    }
    setTeacher((prev) => ({ ...prev, photo: file }));
    setPhotoPreview(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    setTeacher((prev) => ({ ...prev, photo: null }));
    setPhotoPreview(null);
  };

  const resetForm = () => {
    setTeacher({
      ...EMPTY_FORM,
      designation: lockedDesignation ?? EMPTY_FORM.designation,
    });
    setPhotoPreview(null);
  };

  const validateForm = (): string | null => {
    if (!teacher.fullName.trim()) return "Full name is required";
    if (!teacher.cnic.trim()) return "CNIC / National ID is required";
    if (!teacher.designation) return "Designation is required";
    if (!teacher.salary) return "Salary is required";
    if (Number(teacher.salary) < 0) return "Salary cannot be negative";
    if (!teacher.joiningDate) return "Joining date is required";
    if (
      teacher.gender &&
      !["MALE", "FEMALE", "OTHER"].includes(teacher.gender)
    ) {
      return "Invalid gender";
    }
    return null;
  };

  const handleSubmitTeacher = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const error = validateForm();
    if (error) {
      toast.error(error);
      return;
    }

    const formData = new FormData();
    formData.append("name", teacher.fullName.trim());
    formData.append("fatherOrHusbandName", teacher.fatherName.trim());
    formData.append(
      "designation",
      lockedDesignation ?? teacher.designation
    );
    formData.append("joiningDate", teacher.joiningDate);
    formData.append("salary", teacher.salary);
    formData.append("phone", teacher.phone.trim());

    if (teacher.gender) {
      formData.append("gender", teacher.gender);
    }

    formData.append("experience", teacher.experience);
    formData.append("nationalId", teacher.cnic.trim());
    formData.append("religion", teacher.religion.trim());
    formData.append("education", teacher.qualification.trim());
    formData.append("bloodGroup", teacher.bloodGroup.trim());

    if (teacher.dob) {
      formData.append("dateOfBirth", teacher.dob);
    }

    formData.append("address", teacher.address.trim());

    if (teacher.photo) {
      formData.append("photo", teacher.photo);
    }

    const roleLabel =
      (lockedDesignation ?? teacher.designation) === "TEACHER"
        ? "Teacher"
        : DESIGNATION_LABELS[
            (lockedDesignation ?? teacher.designation) as EmployeeDesignation
          ] || "Employee";
    const submittedName = teacher.fullName.trim();

    try {
      const res = await registerTeacher(formData).unwrap();
      const credentials = res.data?.credentials;

      if (credentials?.username && credentials?.password) {
        toast.success(
          `${roleLabel} added successfully! Login: ${credentials.username} / ${credentials.password}`,
          { duration: 8000 }
        );
        setSuccessStaff({
          name: submittedName,
          role: roleLabel,
          username: credentials.username,
          password: credentials.password,
        });
      } else {
        toast.success(`${roleLabel} added successfully!`, { duration: 5000 });
      }

      resetForm();
    } catch (err: unknown) {
      const errData = err as {
        data?: { message?: string; errors?: string[] };
        message?: string;
      };
      const errorMessage =
        errData?.data?.message ||
        (Array.isArray(errData?.data?.errors)
          ? errData.data.errors.join(", ")
          : null) ||
        errData?.message ||
        "Failed to register employee";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="mx-auto max-w-5xl space-y-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{pageSubtitle}</p>
        </div>

        {successStaff && (
          <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-emerald-950 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <FaCheckCircle className="text-xl" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-emerald-900">
                  {successStaff.role} added successfully
                </h3>
                <p className="mt-0.5 text-sm text-emerald-700">
                  <span className="font-medium">{successStaff.name}</span> has
                  been registered. Share their login details:
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-white/90 px-3 py-1.5 font-mono text-xs text-slate-800">
                  <span>
                    Username:{" "}
                    <strong className="font-semibold text-sky-700">
                      {successStaff.username}
                    </strong>
                  </span>
                  <span className="text-slate-300">|</span>
                  <span>
                    Password:{" "}
                    <strong className="font-semibold text-sky-700">
                      {successStaff.password}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(
                    `Role: ${successStaff.role}\nName: ${successStaff.name}\nUsername: ${successStaff.username}\nPassword: ${successStaff.password}`
                  );
                  toast.success("Credentials copied to clipboard!");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <FaCopy className="text-xs" /> Copy login info
              </button>
              <button
                type="button"
                onClick={() => setSuccessStaff(null)}
                className="cursor-pointer rounded-lg p-1.5 text-emerald-700 transition hover:bg-emerald-100"
                title="Dismiss"
                aria-label="Dismiss"
              >
                <FaTimes className="text-sm" />
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitTeacher} className="space-y-4">
          <Section
            title="Personal information"
            subtitle="Identity, contact, and basic profile details"
            icon={<FaUserTie className="text-sky-600" />}
          >
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[140px_1fr]">
              <label className="flex cursor-pointer flex-col items-center">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-slate-50">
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
                    onClick={clearPhoto}
                    className="mt-2 cursor-pointer text-xs text-rose-600 hover:text-rose-800"
                  >
                    Remove photo
                  </button>
                )}
              </label>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                <Field
                  label="Full name"
                  name="fullName"
                  value={teacher.fullName}
                  onChange={handleChange}
                  placeholder="Employee full name"
                  required
                />
                <Field
                  label="Father / Husband name"
                  name="fatherName"
                  value={teacher.fatherName}
                  onChange={handleChange}
                  placeholder="Father or husband name"
                />
                <Select
                  label="Gender"
                  name="gender"
                  value={teacher.gender}
                  onChange={handleChange}
                  options={[
                    { value: "", label: "Select gender" },
                    { value: "MALE", label: "Male" },
                    { value: "FEMALE", label: "Female" },
                    { value: "OTHER", label: "Other" },
                  ]}
                />
                <Field
                  label="Date of birth"
                  name="dob"
                  type="date"
                  value={teacher.dob}
                  onChange={handleChange}
                />
                <Select
                  label="Blood group"
                  name="bloodGroup"
                  value={teacher.bloodGroup}
                  onChange={handleChange}
                  options={[
                    { value: "", label: "Select blood group" },
                    ...BLOOD_GROUPS.map((group) => ({
                      value: group,
                      label: group,
                    })),
                  ]}
                />
                <Field
                  label="CNIC / National ID"
                  name="cnic"
                  value={teacher.cnic}
                  onChange={handleChange}
                  placeholder="xxxxx-xxxxxxx-x"
                  required
                />
                <Field
                  label="Phone"
                  name="phone"
                  value={teacher.phone}
                  onChange={handleChange}
                  placeholder="+92 300 1234567"
                />
                <Field
                  label="Nationality"
                  name="nationality"
                  value={teacher.nationality}
                  onChange={handleChange}
                  placeholder="Pakistani"
                />
                <Select
                  label="Religion"
                  name="religion"
                  value={teacher.religion}
                  onChange={handleChange}
                  options={[
                    { value: "", label: "Select religion" },
                    ...RELIGIONS.map((religion) => ({
                      value: religion,
                      label: religion,
                    })),
                  ]}
                />
                <div className="sm:col-span-2 xl:col-span-3">
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">
                    Address
                  </label>
                  <textarea
                    name="address"
                    rows={2}
                    value={teacher.address}
                    onChange={handleChange}
                    className={`${inputClass} h-auto resize-none py-2.5`}
                    placeholder="Home address"
                  />
                </div>
              </div>
            </div>
          </Section>

          <Section
            title="Employment details"
            subtitle="Role, salary, and joining information"
            icon={<FaBriefcase className="text-sky-600" />}
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              <Select
                label="Designation"
                name="designation"
                value={lockedDesignation ?? teacher.designation}
                onChange={handleChange}
                disabled={Boolean(lockedDesignation)}
                required
                options={
                  lockedDesignation
                    ? [
                        {
                          value: lockedDesignation,
                          label: DESIGNATION_LABELS[lockedDesignation],
                        },
                      ]
                    : CREATABLE_DESIGNATIONS.map((designation) => ({
                        value: designation,
                        label: DESIGNATION_LABELS[designation],
                      }))
                }
              />
              <Field
                label="Salary (PKR)"
                name="salary"
                type="number"
                value={teacher.salary}
                onChange={handleChange}
                placeholder="e.g. 45000"
                required
              />
              <Field
                label="Experience (years)"
                name="experience"
                type="number"
                value={teacher.experience}
                onChange={handleChange}
                placeholder="e.g. 5"
              />
              <Field
                label="Joining date"
                name="joiningDate"
                type="date"
                value={teacher.joiningDate}
                onChange={handleChange}
                required
              />
            </div>
          </Section>

          <Section
            title="Education"
            subtitle="Qualification and academic background"
            icon={<FaGraduationCap className="text-sky-600" />}
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              <Field
                label="Qualification"
                name="qualification"
                value={teacher.qualification}
                onChange={handleChange}
                placeholder="e.g. B.Ed, M.A"
              />
              <Field
                label="University"
                name="university"
                value={teacher.university}
                onChange={handleChange}
                placeholder="University name"
              />
              <Field
                label="Passing year"
                name="passingYear"
                type="number"
                value={teacher.passingYear}
                onChange={handleChange}
                placeholder="e.g. 2020"
              />
              <Field
                label="Certifications"
                name="certifications"
                value={teacher.certifications}
                onChange={handleChange}
                placeholder="Any extra certifications"
              />
            </div>
          </Section>

          <div className="flex flex-col-reverse justify-end gap-2 pt-1 sm:flex-row sm:gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="h-11 cursor-pointer rounded-xl border border-slate-200 px-6 text-sm font-medium text-slate-700 transition hover:bg-white"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="h-11 cursor-pointer rounded-xl bg-sky-600 px-6 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
            >
              {isLoading ? "Saving..." : saveLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Section({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        {icon && (
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50">
            {icon}
          </div>
        )}
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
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
      <label className="mb-1.5 block text-xs font-medium text-slate-500">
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
      <label className="mb-1.5 block text-xs font-medium text-slate-500">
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
        {options.map((option) => (
          <option key={`${option.value}-${option.label}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
