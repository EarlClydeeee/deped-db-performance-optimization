"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const ITEMS = [
  ["/", "Overview", "overview"],
  ["/schools", "Schools", "schools"],
  ["/enrollments", "Enrollments", "enrollments"],
  ["/summary", "Summary", "summary"],
  ["/replication", "Database", "replication"],
  ["/add", "Add school", "add"],
];

export default function Nav() {
  const path = usePathname();
  const active = (href) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/schools" && path.startsWith("/school/")));
  return (
    <nav aria-label="Main">
      {ITEMS.map(([href, label, icon]) => (
        <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}>
          <Icon name={icon} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
