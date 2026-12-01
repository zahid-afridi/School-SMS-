import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#f5f7fb] px-4 py-8">
      <main className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <RegisterForm />
      </main>
    </div>
  );
}
