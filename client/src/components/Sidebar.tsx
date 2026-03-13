import { Link } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { LayoutDashboard, Users, Briefcase, ArrowLeftRight, Sun, Moon, ChevronRight, BookTemplate } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Organization, OrgType } from "@shared/schema";
import { ORG_TYPE_LABELS } from "@shared/schema";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/roles", label: "Roles", icon: Briefcase },
  { href: "/members", label: "Members", icon: Users },
  { href: "/handoffs", label: "Handoffs", icon: ArrowLeftRight },
  { href: "/templates", label: "Templates", icon: BookTemplate },
];

interface SidebarProps {
  dark: boolean;
  onToggleDark: () => void;
}

export default function Sidebar({ dark, onToggleDark }: SidebarProps) {
  const [location] = useHashLocation();
  const { data: orgs } = useQuery<Organization[]>({ queryKey: ["/api/orgs"] });
  const org = orgs?.[0];

  return (
    <aside className="w-56 shrink-0 border-r border-border flex flex-col min-h-screen bg-card" data-testid="sidebar">
      <div className="px-5 py-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-label="Cycle12" className="shrink-0">
            <circle cx="16" cy="16" r="14" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" />
            <circle cx="16" cy="16" r="6" fill="hsl(var(--primary))" />
            <text x="16" y="20.5" textAnchor="middle" fill="white" fontSize="7" fontWeight="700" fontFamily="system-ui">12</text>
          </svg>
          <div>
            <span className="font-bold text-base tracking-tight text-foreground" style={{fontFamily: 'var(--font-display)'}}>Cycle12</span>
          </div>
        </div>
        {org && (
          <div className="mt-3 px-2 py-1.5 rounded-md bg-muted">
            <p className="text-xs text-muted-foreground">Organization</p>
            <p className="text-sm font-medium text-foreground truncate">{org.name}</p>
            <span className="inline-block mt-0.5 text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary">
              {ORG_TYPE_LABELS[org.orgType as OrgType] ?? org.orgType}
            </span>
          </div>
        )}
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5" role="navigation" aria-label="Main navigation">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? location === "/" || location === "" : location.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              data-testid={`nav-${label.toLowerCase()}`}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
              {active && <ChevronRight size={12} className="ml-auto opacity-60" />}
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-4 border-t border-border space-y-2">
        <button
          onClick={onToggleDark}
          data-testid="toggle-dark"
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Toggle dark mode"
        >
          {dark ? <Sun size={14} /> : <Moon size={14} />}
          <span>{dark ? "Light mode" : "Dark mode"}</span>
        </button>
        <p className="text-xs text-muted-foreground/50 text-center">
          <a href="https://www.perplexity.ai/computer" target="_blank" rel="noopener noreferrer" className="hover:text-muted-foreground transition-colors">
            Created with Perplexity Computer
          </a>
        </p>
      </div>
    </aside>
  );
}
