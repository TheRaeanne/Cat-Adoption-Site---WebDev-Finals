import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../AppContext.jsx";
import { Icon, Logo, Paw } from "./Art.jsx";

const NAV = [
  ["/", "Home"],
  ["/about", "About us"],
  ["/adoption", "Adoption"],
  ["/shelter", "Shelter"],
  ["/guide", "Guide & FAQs"],
  ["/contact", "Contact us"],
  ["/account", "Me"],
];

// Active-nav color per page
const ACCENT = {
  "/": "var(--blue)",
  "/about": "var(--orange)",
  "/adoption": "var(--green)",
  "/shelter": "var(--red)",
  "/guide": "var(--text)",
  "/contact": "var(--red)",
  "/account": "var(--orange)",
};

// ===== Header: logo, sign in, menu dropdown, theme toggle, nav =====
export function Header() {
  const { user, theme, toggleTheme } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const away = (e) =>
      ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  const go = (to, state) => {
    setOpen(false);
    nav(to, { state });
  };
  const items = [
    ["How this works - Guide and FAQs", () => go("/guide"), "is-blue"],
    ["My account", () => go("/account"), "is-orange"],
    ["Find a Cat", () => go("/adoption")],
    ["Find a Shelter", () => go("/shelter")],
    ["View bookmarks", () => go("/account", { scroll: "bookmarks" })],
    [
      theme === "dark" ? "Enable light mode" : "Enable dark mode",
      () => {
        toggleTheme();
        setOpen(false);
      },
    ],
    ["Contact us", () => go("/contact")],
  ];

  return (
    <header
      className="site-header"
      style={{
        "--accent": ACCENT["/" + loc.pathname.split("/")[1]] || "var(--blue)",
      }}
    >
      <div className="site-header__top">
        <Link to="/" aria-label="Pawsitively Yours home">
          <Logo />
        </Link>
        <div className="site-header__actions" ref={ref}>
          {user ? (
            <Link
              to="/account"
              className="pill pill--green pill--icon"
              aria-label="My account"
            >
              <Icon name="user" size={18} />
            </Link>
          ) : (
            <Link to="/account" className="pill pill--green">
              Sign in
            </Link>
          )}
          <button
            className="round round--orange"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name="menu" />
          </button>
          <button
            className="round round--ink"
            aria-label="Toggle dark mode"
            onClick={toggleTheme}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          {open && (
            <ul className="dropdown" role="menu">
              {items.map(([label, fn, cls]) => (
                <li key={label}>
                  <button role="menuitem" className={cls || ""} onClick={fn}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <nav className="main-nav" aria-label="Main">
        {NAV.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

// ===== Footer with cat-ear shape =====
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__shape">
        <Logo light />
        <p>Follow us on our offical social platforms</p>
        <div className="socials">
          <a href="https://facebook.com" aria-label="Facebook">
            <Icon name="facebook" size={30} />
          </a>
          <a href="mailto:pawsitivelyyoursph@gmail.com" aria-label="Email">
            <Icon name="mail" size={30} />
          </a>
          <a href="https://instagram.com" aria-label="Instagram">
            <Icon name="insta" size={30} />
          </a>
        </div>
        <ul className="footer-links">
          {[
            ["/", "Home"],
            ["/about", "About us"],
            ["/adoption", "Adoption"],
            ["/shelter", "Shelter"],
            ["/guide", "Guide and Faqs"],
            ["/contact", "Contact Us"],
            ["/account", "Your Account"],
          ].map(([to, l], i, a) => (
            <li key={to}>
              <Link to={to}>{l}</Link>
              {i < a.length - 1 && <Paw size={12} />}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

// ===== Back to top =====
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow(window.scrollY > 400);
    window.addEventListener("scroll", f);
    f();
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <button
      className={`back-top ${show ? "show" : ""}`}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <Icon name="up" />
    </button>
  );
}
