// Public area (no login): home, enquiry, status check, application start.
// Add pages as src/app/(public)/<route>/page.tsx. Header/footer come from src/shared/components later.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-brand text-white px-6 py-3 font-semibold">UMMM</header>
      <main className="flex-1 mx-auto w-full max-w-5xl p-6">{children}</main>
    </div>
  );
}
