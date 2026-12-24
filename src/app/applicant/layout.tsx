import { Header, Footer } from "@/shared/components";

// Applicant area (applicant login or link/OTP token): /applicant/...
// Add pages as src/app/applicant/<route>/page.tsx.
export default function ApplicantLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
        <Header title="UMMM Applicant" links={[{ href: "/applicant/application", label: "My application" }]} />      <main className="flex-1 mx-auto w-full max-w-3xl p-6">{children}</main>
      <Footer />
    </div>
  );
}
