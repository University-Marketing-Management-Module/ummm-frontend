import Link from "next/link";

export type NavItem = { href: string; label: string };

export default function Header({ title, links = [], tone = "brand" }: { title: string; links?: NavItem[]; tone?: "brand" | "dark" }) {
  return (
    <header className={`${tone === "dark" ? "bg-gray-900" : "bg-brand"} text-white`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <span className="font-semibold">{title}</span>
        <nav className="flex gap-4 text-sm">
          {links.map((l) => <Link key={l.href} href={l.href} className="hover:underline">{l.label}</Link>)}
        </nav>
      </div>
    </header>
  );
}
