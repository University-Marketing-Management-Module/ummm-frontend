import { Header, Footer } from "@/shared/components";

// Staff area (login + role needed): /staff/...
// Add pages as src/app/staff/<route>/page.tsx.
export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header
        title="UMMM Staff"
        tone="dark"
        links={[
            { href: "/staff", label: "Dashboard" },
            { href: "/staff/enquiries/new", label: "New Enquiry" },
            { href: "/staff/applications", label: "Applications" },
            { href: "/staff/applications", label: "Applications" },
            { href: "/staff/documents", label: "Documents" },
            { href: "/staff/marketing", label: "Marketing" },
        ]}
      />
      <main className="flex-1 mx-auto w-full max-w-6xl p-6">{children}</main>
      <Footer />
    </div>
  );
}
