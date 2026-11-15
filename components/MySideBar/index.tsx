import React, { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Calculator,
  PiggyBank,
  Type,
  Hash,
  Code,
  Key,
  CalendarDays,
  Home,
  ChevronDown,
  Lock,
  Users,
  Regex,
  Keyboard,
  Monitor,
  QrCode,
  Sparkles,
  Table,
  Coins,
  Server,
  Clock,
  Terminal
} from "lucide-react";
import { Button, SearchInput, EmptyState, IconBadge } from "../ui";
import { MENU_ITEMS, MENU_GROUPS, PAGE } from "../../constants/PageURL";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  __home: Home,
  str_len: Type,
  base_64_encode_decoder: Hash,
  json_beautifier: Code,
  jwt_token_viewer: Key,
  emi: Calculator,
  savings_plan: PiggyBank,
  kh_tax: CalendarDays,
  kh_tax_gross: CalendarDays,
  password_generator: Lock,
  random_group_generator: Users,
  regex_tester: Regex,
  keyboard_tester: Keyboard,
  display_color_tester: Monitor,
  qr_code_generator: QrCode,
  lucky_draw: Sparkles,
  table_converter: Table,
  day_count: CalendarDays,
  gold_price: Coins,
  nginx_config: Server,
  cron_expression: Clock,
  code_highlighter: Terminal
};

export default function MySideBar({
  sidebarOpen,
  setSidebarOpen,
  isCollapsed,
  setIsCollapsed
}: { sidebarOpen: boolean; setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>; isCollapsed: boolean; setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>> }) {
  const activePath = useRouterState({ select: state => state.location.pathname });
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [isDesktop, setIsDesktop] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  // The compact rail is a desktop preference; mobile always opens a full menu.
  const compact = isCollapsed && isDesktop;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("devtools.sidebar.groups");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setCollapsedGroups(Object.fromEntries(Object.entries(parsed).filter(([, value]) => typeof value === "boolean")));
        }
      }
    } catch { /* Storage may be unavailable. Navigation still works. */ }
  }, []);

  useEffect(() => {
    if (!sidebarOpen || isDesktop) return;
    searchRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        document.getElementById("open-tool-menu")?.focus();
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])') ?? []).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen, isDesktop, setSidebarOpen]);

  const query = searchQuery.trim().toLowerCase();
  const isSearching = query.length > 0;
  const items: Record<string, { name: string; page: string }> = { ...MENU_ITEMS, __home: { name: "Overview", page: PAGE.INDEX } };
  const matchesQuery = (key: string) =>
    items[key] && items[key].name.toLowerCase().includes(query);

  const toggleGroup = (id: string) =>
    setCollapsedGroups((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try { localStorage.setItem("devtools.sidebar.groups", JSON.stringify(next)); } catch { /* Optional preference. */ }
      return next;
    });

  const renderItem = (key: string) => {
    const item = items[key];
    if (!item) return null;
    const Icon = ICON_MAP[key] || Code;
    const isActive =
      activePath === item.page || activePath === `/${item.page}`;

    return (
      <Link
        to={item.page.startsWith('/') ? item.page : `/${item.page}`}
        key={key}
        onClick={() => setSidebarOpen(false)}
        title={item.name}
        aria-current={isActive ? "page" : undefined}
        className={`group relative flex min-h-11 w-full items-center gap-3 rounded-full px-3 py-2.5 text-[13px] font-medium transition-colors ${isActive ? "bg-[#b2ed75] text-[#17331b]" : "text-[#68746a] hover:bg-white hover:text-[#172019]"} ${compact ? "justify-center" : ""}`}
      >
        <Icon
          className={`w-[18px] h-[18px] shrink-0 ${
            isActive ? "text-[#17331b]" : "text-[#667568] group-hover:text-[#172019]"
          }`}
        />
        {!compact && (
          <span className="truncate whitespace-nowrap">{item.name}</span>
        )}
      </Link>
    );
  };

  const homeMatches =
    !isSearching || "homepage".includes(query) || "home".includes(query) || "overview".includes(query);
  const totalMatches = MENU_GROUPS.reduce(
    (sum, group) => sum + group.items.filter(matchesQuery).length,
    0
  );

  return (
    <aside
      ref={panelRef}
      id="tool-navigation"
      aria-label="Tool navigation"
      role={isDesktop ? "navigation" : "dialog"}
      aria-modal={!isDesktop && sidebarOpen ? true : undefined}
      inert={!isDesktop && !sidebarOpen ? true : undefined}
      className={`fixed inset-y-0 left-0 z-50 flex flex-col transform bg-[#f7f8f6] text-[#172019] shadow-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:static lg:translate-x-0 lg:border-r lg:border-[#e4e8e2] lg:shadow-none ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } ${compact ? "w-16" : "w-72"}`}
    >
      {/* Wordmark / rail header */}
      <div
        className={`flex items-center h-20 shrink-0 ${
          compact ? "justify-center px-0" : "px-4 gap-2"
        }`}
      >
        {compact ? (
          <Button variant="accent" size="icon"
            onClick={() => setIsCollapsed(false)}
            title="Expand"
            aria-label="Expand sidebar"
          >
            ❯
          </Button>
        ) : (
          <>
            <span className="text-lg font-semibold text-[#172019] tracking-tight flex items-center gap-2 truncate">
              <IconBadge>✦</IconBadge>
              devtools
            </span>

            <div className="ml-auto lg:hidden"><Button variant="toolbar" size="icon"
              onClick={() => { setSidebarOpen(false); document.getElementById("open-tool-menu")?.focus(); }}
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </Button></div>

            <div className="hidden lg:block ml-auto"><Button variant="toolbar" size="icon"
              onClick={() => setIsCollapsed(true)}
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-[18px] h-[18px]" />
            </Button></div>
          </>
        )}
      </div>

      {/* Filter */}
      {!compact && (
        <div className="px-3 pb-4 shrink-0">
          <div>
            <SearchInput
              ref={searchRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools"
              aria-label="Filter tools"
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 pb-4 custom-scrollbar overflow-x-hidden">
        {homeMatches && renderItem("__home")}

        {/* Collapsed (icon-only) rail: flat list, no group headers */}
        {compact &&
          MENU_GROUPS.flatMap((group) => group.items).map((key) =>
            renderItem(key)
          )}

        {/* Searching: flat list of matching items */}
        {!compact &&
          isSearching &&
          MENU_GROUPS.flatMap((group) =>
            group.items.filter(matchesQuery)
          ).map((key) => renderItem(key))}

        {/* Default: collapsible grouped sections, framed like a file tree */}
        {!compact &&
          !isSearching &&
          MENU_GROUPS.map((group) => {
            const isOpen = !collapsedGroups[group.id];
            return (
              <div key={group.id} className="mt-2 first:mt-0">
                <Button variant="disclosure"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isOpen}
                  aria-controls={`navigation-group-${group.id}`}
                >
                  <ChevronDown
                    className={`w-3 h-3 shrink-0 transition-transform duration-200 ${
                      isOpen ? "" : "-rotate-90"
                    }`}
                  />
                  <span className="truncate text-left">{group.name}</span>
                </Button>
                <div id={`navigation-group-${group.id}`} hidden={!isOpen}>{group.items.map((key) => renderItem(key))}</div>
              </div>
            );
          })}

        {!compact && isSearching && totalMatches === 0 && !homeMatches && (
          <EmptyState title="No tools match" description={`Try a different search than “${searchQuery}”.`} />
        )}
      </div>

      {/* Expand control on collapsed rail bottom (desktop) */}
      {compact && (
        <div className="hidden lg:block self-center shrink-0"><Button variant="toolbar" size="icon"
          onClick={() => setIsCollapsed(false)}
          aria-label="Expand sidebar"
        >
          <PanelLeftOpen className="w-[18px] h-[18px]" />
        </Button></div>
      )}
    </aside>
  );
}
