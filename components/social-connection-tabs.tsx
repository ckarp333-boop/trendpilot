import Link from "next/link";

const tabs = [
  { href: "/connections", label: "Accounts" },
  { href: "/connections/setup", label: "API & token setup" },
] as const;

export function SocialConnectionTabs({ active }: { active: (typeof tabs)[number]["href"] }) {
  return (
    <nav aria-label="Social connection sections" className="flex gap-2 border-b">
      {tabs.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={active === href ? "page" : undefined}
          className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            active === href
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
