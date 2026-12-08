import { useEffect, useLayoutEffect, useRef, useState } from "react";import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../AppContext.jsx";
import { Icon, Logo, Paw } from "./Art.jsx";

// [path, label, hover/active color, icon file name]
const NAV = [
  ["/", "Home", "var(--blue)", "home"],
  ["/about", "About us", "var(--orange)", "about"],
  ["/adoption", "Adoption", "var(--green)", "adoption"],
  ["/shelter", "Shelter", "var(--red)", "Shelter"],
  ["/guide", "Guide & FAQs", "var(--text)", "guide"],
  ["/contact", "Contact us", "var(--red)", "contacts"],
  ["/account", "Me", "var(--orange)", "me"],
];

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
  {
    label: (
      <>
        How this works
        <span className="long"> - Guide and FAQs</span>
        <span className="short">?</span>
      </>
    ),
    fn: () => go("/guide"),
    c: "var(--blue)",
  },
  { label: "My account", fn: () => go("/account"), c: "var(--orange)" },
  { label: "Find a Cat", fn: () => go("/adoption"), c: "var(--green)" },
  { label: "Find a Shelter", fn: () => go("/shelter"), c: "var(--red)" },
  { label: "View bookmarks", fn: () => go("/account", { scroll: "bookmarks" }), c: "var(--blue)" },
  {
    label: theme === "dark" ? "Enable light mode" : "Enable dark mode",
    fn: () => {
      toggleTheme();
      setOpen(false);
    },
    c: "var(--orange)",
  },
  { label: "Contact us", fn: () => go("/contact"), c: "var(--red)" },
];

  return (
    <header className="site-header">
      <div className="site-header__top">
        <Link to="/" aria-label="Pawsitively Yours home">
          <Logo />
        </Link>
        <div className="site-header__actions" ref={ref}>
          <Link
            to="/account"
            className={`pill pill--green account-btn${user ? " is-in" : ""}`}
            aria-label={user ? "My account" : "Sign in"}
          >
            <span className="account-btn__text">Sign in</span>
            <span className="account-btn__icon">
              <Icon name="user" size={20} />
            </span>
          </Link>
          <button
            className="round round--orange round--menu"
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
              {items.map(({ label, fn, c }, i) => (
                  <li key={i}>
                    <button role="menuitem" style={{ "--c": c }} onClick={fn}>
                      {label}
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>
      <nav className="main-nav" aria-label="Main">
        {NAV.map(([to, label, color, icon]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            style={{ "--c": color }}
            className={({ isActive }) =>
              `nav-${icon}${isActive ? " active" : ""}`
            }
          >
            <img className="nav-ico" src={`${import.meta.env.BASE_URL}images/mobile-icon/${ icon === "guide" && theme === "dark" ? "guide-darkmode" : icon}.svg`} alt=""/>
            <span className="nav-label" data-label={label}>
              {label}
            </span>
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
        <p>Follow us on our official social platforms</p>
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

// ===== Scroll reveal: auto-tags common elements on every page =====
const AUTO_REVEAL = [
  ".page-head", ".about-hero", ".title", ".sub", ".center-h", ".center-p", ".band",
  ".red-card", ".about-connect__row", ".pill-title", ".vmg__card", ".team__member",
  ".searchbar", ".cat-card", ".profile", ".note", ".req", ".sent",
  ".guide__card", ".faq__item", ".shelter-card", ".contact > *",
  ".auth", ".idcard", ".pd", ".pets", ".panel", ".step", ".btn.center",
].map((s) => `main ${s}`).join(", ");

// never animate these (moving tracks, popups) or anything inside .no-reveal
const SKIP = ".drag-marquee, .marquee, .carousel__row, .dropdown, .modal, .overlay, .filter-panel, .no-reveal";

export function ScrollReveal() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    // add .reveal to matching elements, staggering siblings
    const tag = (root) => {
      const found = [
        ...(root.matches?.(AUTO_REVEAL) ? [root] : []),
        ...(root.querySelectorAll?.(AUTO_REVEAL) ?? []),
      ];
      const counts = new Map();
      found.forEach((el) => {
        if (el.classList.contains("reveal") || el.closest(SKIP) || el.parentElement?.closest(".reveal")) return;
        const n = counts.get(el.parentElement) ?? 0;
        counts.set(el.parentElement, n + 1);
        el.style.setProperty("--d", `${Math.min(n, 5) * 90}ms`);
        el.classList.add("reveal");
      });
    };

    const prepare = (root) => {
      tag(root);
      if (root.matches?.(".reveal:not(.in)")) io.observe(root);
      root.querySelectorAll?.(".reveal:not(.in)").forEach((el) => io.observe(el));
    };

    prepare(document);
    // new routes and re-rendered feeds add nodes later
    const mo = new MutationObserver((muts) =>
      muts.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && prepare(n)))
    );
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);

  return null;
}