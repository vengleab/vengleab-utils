import React, { useState, useEffect } from "react";
import { Menu, Sparkles } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import MySideBar from "../MySideBar";
import { Badge, Button, IconBadge, Text } from "../ui";
import { PAGE } from "../../constants/PageURL";

const ROOT_DOMAIN = 'svl-labs.uk';

export default function Layout({
  children,
  title,
  description = "A collection of useful tools for everyday work.",
  keywords = "developer tools, formatter, calculator, utilities"
}: { children: React.ReactNode; title?: string; description?: string; keywords?: string }) {
  const pathname = useRouterState({ select: state => state.location.pathname });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSubdomain, setIsSubdomain] = useState(false);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  useEffect(() => {
    try { setIsCollapsed(localStorage.getItem("devtools.sidebar.collapsed") === "true"); } catch { /* Storage is optional. */ }
    setPreferencesLoaded(true);
  }, []);
  useEffect(() => {
    if (!preferencesLoaded) return;
    try { localStorage.setItem("devtools.sidebar.collapsed", String(isCollapsed)); } catch { /* Storage is optional. */ }
  }, [isCollapsed, preferencesLoaded]);

  useEffect(() => {
    const host = window.location.hostname;
    if (host.endsWith(`.${ROOT_DOMAIN}`) && host !== `www.${ROOT_DOMAIN}` && host !== `tools.${ROOT_DOMAIN}`) setIsSubdomain(true);
  }, []);

  const isLandingPage = pathname === PAGE.INDEX || isSubdomain;
  const displayTitle = title ? `${title} | devtools` : "devtools — useful tools for everyday work";

  return (
    <div className="min-h-screen bg-[#d1d1d1] p-0 text-[#172019] sm:p-4 lg:p-7">
      <title>{displayTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={displayTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:site_name" content="devtools" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={displayTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="theme-color" content="#b2ed75" />
      <div className="mx-auto flex min-h-screen max-w-[1600px] overflow-hidden bg-[#f2f3f1] sm:min-h-[calc(100vh-2rem)] sm:rounded-[28px] lg:min-h-[calc(100vh-3.5rem)]">
        {!isLandingPage && sidebarOpen && <button aria-label="Close menu" className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => { setSidebarOpen(false); document.getElementById("open-tool-menu")?.focus(); }} />}
        {!isLandingPage && <MySideBar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />}
        <main className="flex min-w-0 flex-1 flex-col">
          {!isLandingPage && <header className="flex h-20 shrink-0 items-center justify-between px-5 sm:px-8 lg:px-10">
            <Link to={PAGE.INDEX} className="flex items-center gap-3 text-lg font-semibold tracking-tight text-[#172019]">
              <IconBadge><Sparkles /></IconBadge>
              <span>devtools</span>
            </Link>
            <div className="hidden sm:block"><Badge>Ready to work</Badge></div>
            <div className="lg:hidden"><Button variant="secondary" size="icon" id="open-tool-menu" aria-controls="tool-navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></Button></div>
          </header>}
          <div className="flex-1 w-full">
            <div className="mx-auto max-w-7xl p-4 pt-2 sm:p-6 sm:pt-2 lg:px-10 lg:pb-10">
              {children}
            </div>
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-2 px-6 py-5 text-xs text-[#879087] sm:px-10"><Text as="span" variant="caption" tone="muted">devtools · Made for everyday work</Text><Text as="span" variant="caption" tone="muted">Private by design</Text></footer>
        </main>
      </div>
    </div>
  );
}
