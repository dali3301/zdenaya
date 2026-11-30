import { Logo } from "@/components/Logo";
import { LoginForm } from "@/features/auth/LoginForm";

export default function GirisPage() {
  return (
    <div className="flex flex-1 flex-col p-6 sm:p-10">
      {/* Köşe imzası */}
      <Logo variant="imza" className="w-32 drop-shadow-[0_0_6px_rgb(242_179_90/0.25)] sm:w-40" />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center pb-16">
        {/* Formu zemine bağlayan hafif yüzey */}
        <div className="flex flex-col gap-6 rounded-2xl border border-sis/10 bg-gece-acik/40 p-6 shadow-2xl shadow-black/20 sm:p-8">
          <h1 className="font-display text-3xl">Hoş geldin</h1>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
