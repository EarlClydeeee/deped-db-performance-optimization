import Link from "next/link";
import "./globals.css";

export const metadata = { title: "DepEd Schools" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Schools</Link>
          <Link href="/enrollments">Enrollments</Link>
          <Link href="/summary">Summary</Link>
          <Link href="/add">Add school</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
