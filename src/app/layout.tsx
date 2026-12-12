import "./globals.css";

export const metadata = { title: "UMMM", description: "University Marketing Management Module" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
