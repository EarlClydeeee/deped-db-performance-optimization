import Link from "next/link";
import "./globals.css";

export const metadata = { title: "DepEd Schools", description: "Search DepEd schools and their enrollment" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">DepEd Schools</Link>
          <nav aria-label="More">
            <Link href="/">Search</Link>
            <Link href="/summary">Summary</Link>
            <Link href="/replication">Database</Link>
            <Link href="/add">Add school</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>Enrollment numbers are synthetic.</footer>
      </body>
    </html>
  );
}
