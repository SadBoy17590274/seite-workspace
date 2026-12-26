import {
  CalendarDays,
  ChevronLeft,
  ListChecks,
  NotebookPen,
  Sun,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SectionId } from "../types";

interface SidebarProps {
  activeSection: SectionId;
  collapsed: boolean;
  onNavigate: (section: SectionId) => void;
  onToggle: () => void;
}

interface NavItem {
  id: SectionId;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: "today", label: "Heute", icon: Sun },
  { id: "calendar", label: "Kalender", icon: CalendarDays },
  { id: "notes", label: "Notizen", icon: NotebookPen },
  { id: "tasks", label: "Aufgaben", icon: ListChecks },
];

export function Sidebar({
  activeSection,
  collapsed,
  onNavigate,
  onToggle,
}: SidebarProps) {
  return (
    <>
      <div className={`sidebar-shell${collapsed ? " is-collapsed" : ""}`}>
        <aside
          id="workspace-sidebar"
          className="sidebar"
          aria-label="Workspace-Navigation"
          aria-hidden={collapsed}
          inert={collapsed ? true : undefined}
        >
          <div className="sidebar__top">
            <button
              type="button"
              className="sidebar__collapse"
              onClick={onToggle}
              aria-label="Seitenleiste einklappen"
              aria-controls="workspace-sidebar"
              aria-expanded={!collapsed}
              title="Seitenleiste einklappen"
            >
              <ChevronLeft size={22} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>

          <nav className="sidebar__nav" aria-label="Hauptnavigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`sidebar__link${active ? " is-active" : ""}`}
                  onClick={() => onNavigate(id)}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="sidebar__icon" aria-hidden="true">
                    <Icon
                      size={21}
                      strokeWidth={active ? 2.1 : 1.8}
                      absoluteStrokeWidth={false}
                    />
                  </span>
                  <span className="sidebar__label">{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>
      </div>

      {!collapsed && (
        <button
          type="button"
          className="sidebar-scrim"
          onClick={onToggle}
          aria-label="Seitenleiste schließen"
        />
      )}

      {collapsed && (
        <button
          type="button"
          className="sidebar-reopen"
          onClick={onToggle}
          aria-label="Seitenleiste ausklappen"
          aria-controls="workspace-sidebar"
          aria-expanded="false"
          title="Seitenleiste ausklappen"
        >
          <ChevronLeft size={22} strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
