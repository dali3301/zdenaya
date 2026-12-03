import { LoginForm } from "@/features/auth/LoginForm";
import { LoginScene } from "@/features/pixel/LoginScene";
import { MotionArea } from "@/features/pixel/MotionArea";

export default function GirisPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center p-6 pb-16">
      <h1 className="sr-only">Giriş</h1>
      <MotionArea>
        {/* Alt boşluk eksi: bacaklar kutunun üst kenarından aşağı sarkar. Her sanat pikseli 2 px. */}
        <div className="pointer-events-none relative z-10 mx-auto -mb-[86px] w-[272px]">
          {/* Arkada fener ışığı: koyu dış hatlar gece zemininde seçilsin. */}
          <div className="absolute -inset-x-8 -top-6 bottom-6 -z-10 bg-[radial-gradient(closest-side,rgb(242_179_90/0.22),rgb(150_110_190/0.12)_60%,transparent)]" />
          <LoginScene />
        </div>
      </MotionArea>
      {/* Figürlerin oturduğu şifre kutusu */}
      <div className="rounded-2xl border border-sis/15 bg-gece-acik/50 p-6 pt-[104px] shadow-2xl shadow-black/20 sm:p-8 sm:pt-[108px]">
        <LoginForm />
      </div>
    </main>
  );
}
