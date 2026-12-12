// Applicant area (applicant login or link/OTP token): /applicant/...
// Add pages as src/app/applicant/<route>/page.tsx.
export default function ApplicantLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-brand text-white px-6 py-3 font-semibold">UMMM Applicant</header>
      <main className="flex-1 mx-auto w-full max-w-3xl p-6">{children}</main>
    </div>
  );
}
