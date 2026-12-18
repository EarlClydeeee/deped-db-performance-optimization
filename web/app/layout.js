import Link from "next/link";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata = { title: "DepEd Schools", description: "DepEd school directory with enrollment data" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside>
            <Link href="/" className="brand">
              <span className="mark" aria-hidden="true">D</span>
              <span>DepEd Schools<small>Directory and enrollment</small></span>
            </Link>
            <Nav />
            <p className="aside-note">Enrollment numbers are synthetic.</p>
          </aside>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
