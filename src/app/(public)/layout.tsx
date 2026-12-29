import { Header, Footer } from "@/shared/components";
import ChatbotWidget from "@/dev3/communication/components/ChatbotWidget";

// Public area (no login): home, enquiry, status check, application start.
// Add pages as src/app/(public)/<route>/page.tsx.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header
        title="UMMM Admissions"
        links={[
          { href: "/", label: "Home" },
          { href: "/courses", label: "Programmes" },
          { href: "/start", label: "Start Enquiry" },
          { href: "/enquiries/status", label: "Track Status" },
        ]}
      />
      <main className="flex-1 mx-auto w-full max-w-5xl p-6">{children}</main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
}
