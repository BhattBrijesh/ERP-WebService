import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import "./MainLayout.css";
import LeftMenu from "@/Components/LeftMenu/LeftMenu";
import Navbar from "@/Components/Navbar/Navbar";

function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="main-layout">
      <div className="mobileBar">
        <button
          type="button"
          className="menuBtn"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <div
        className={`menuOverlay ${menuOpen ? "show" : ""}`}
        onClick={() => setMenuOpen(false)}
      />

      <aside className={`sidebarWrap ${menuOpen ? "open" : ""}`}>
        <LeftMenu />
      </aside>

      <main className="mainContent">
        <Navbar />
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
