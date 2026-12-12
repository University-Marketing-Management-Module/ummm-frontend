// Staff area (login + role needed): /staff/...
// Add pages as src/app/staff/<route>/page.tsx.
export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-900 text-white px-6 py-3 font-semibold">UMMM Staff</header>
      <main className="flex-1 mx-auto w-full max-w-6xl p-6">{children}</main>
    </div>
  );
}
