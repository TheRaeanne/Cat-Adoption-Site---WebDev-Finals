// ===== Image helpers =====
// Image paths live in src/images.js. Files go in public/images/.
// <Img> shows the fallback (placeholder) whenever the file is missing.
import { Children, useEffect, useRef, useState } from "react";
import { IMG, catPhoto, themed } from "../images.js";
import { useApp } from "../AppContext.jsx";

//for draggable carousels
export function DragMarquee({ children, speed = 40, className = "" }) {
  const wrap = useRef(null);
  const track = useRef(null);
  const s = useRef({ x: 0, drag: false, hover: false, startX: 0, startPos: 0, moved: 0, captured: false });
  const count = Children.count(children);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    let last = performance.now();
    const loop = (now) => {
      const st = s.current;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const el = track.current;
      const half = el.children[count]?.offsetLeft ?? 0; // where the 2nd copy starts
      if (!st.drag && !st.hover && !reduce) st.x -= speed * dt;
      if (half) st.x = -(((-st.x % half) + half) % half); // seamless wrap
      el.style.transform = `translate3d(${st.x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [count, speed]);

  const down = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    Object.assign(s.current, { drag: true, startX: e.clientX, startPos: s.current.x, moved: 0, captured: false });
  };
  const move = (e) => {
    const st = s.current;
    if (!st.drag) return;
    const dx = e.clientX - st.startX;
    st.moved = Math.max(st.moved, Math.abs(dx));
    if (!st.captured && st.moved > 6) {
      wrap.current.setPointerCapture(e.pointerId);
      wrap.current.classList.add("is-drag");
      st.captured = true;
    }
    if (st.captured) st.x = st.startPos + dx;
  };
  const up = () => {
    s.current.drag = false;
    wrap.current?.classList.remove("is-drag");
  };

  return (
    <div
      ref={wrap}
      className={`drag-marquee ${className}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") s.current.hover = true; }}
      onPointerLeave={() => { s.current.hover = false; }}
      onClickCapture={(e) => { if (s.current.moved > 6) { e.preventDefault(); e.stopPropagation(); } }}
      onDragStart={(e) => e.preventDefault()}
    >
      <div ref={track} className="drag-marquee__track">{children}{children}</div>
    </div>
  );
}

export function Img({ src, alt = "", className = "", fallback = null }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  if (!src || bad) return fallback;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setBad(true)}
    />
  );
}

const CatSvg = ({ fill = "#6B5B63" }) => (
  <svg
    viewBox="0 0 120 110"
    role="img"
    aria-label="Cat artwork placeholder"
    className="art-svg"
  >
    <path
      d="M20 40 L24 8 L52 28 Q60 26 68 28 L96 8 L100 40 Q112 62 98 84 Q84 102 60 102 Q36 102 22 84 Q8 62 20 40Z"
      fill={fill}
      stroke="#2b2326"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M28 18 L40 28 L30 36Z M92 18 L80 28 L90 36Z" fill="#F7B6BD" />
    <circle cx="46" cy="58" r="4" fill="#2b2326" />
    <circle cx="74" cy="58" r="4" fill="#2b2326" />
    <ellipse cx="60" cy="72" rx="8" ry="10" fill="#F7B6BD" />
  </svg>
);

export function Mascot({ className = "", src }) {
  const { theme } = useApp();
  return (
    <div className={`art ${className}`}>
      <Img src={themed(src, theme)} className="art-img" fallback={<CatSvg />} />
    </div>
  );
}

export function Logo({ light = false }) {
  const { theme } = useApp();
  return (
    <span className={`logo ${light ? "logo--light" : ""}`}>
      <span className="logo__mark">
        <Img
          src={themed(IMG.logo, theme)}
          alt=""
          fallback={
            <svg viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="18" fill="#fff" stroke="#B0292F" strokeWidth="3" />
              <path d="M10 14 L12 6 L18 11 M30 14 L28 6 L22 11" stroke="#B0292F" strokeWidth="3" fill="none" />
              <circle cx="15" cy="21" r="2" fill="#B0292F" />
              <circle cx="25" cy="21" r="2" fill="#B0292F" />
            </svg>
          }
        />
      </span>
      <span className="logo__text">
        Pawsitively <i>Yours</i>
      </span>
    </span>
  );
}

// Cat photo tile. IMAGE: public/images/cats/<cat-id>.png (see images.js)
export function CatPhoto({ cat, className = "", n = 1, children }) {
  return (
    <div className={`photo ${className}`} style={{ background: cat.bg }}>
      <Img
        src={catPhoto(cat.id, n)}
        alt={cat.name}
        fallback={<CatSvg fill="#fff" />}
      />
      {children}
    </div>
  );
}

export const Paw = ({ color = "currentColor", size = 18, stroke }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    stroke={stroke}
    strokeWidth={stroke ? 1.2 : 0}
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <ellipse cx="6" cy="10" rx="2.3" ry="3" />
    <ellipse cx="10.5" cy="5.5" rx="2.3" ry="3" />
    <ellipse cx="15.5" cy="5.5" rx="2.3" ry="3" />
    <ellipse cx="19.5" cy="10" rx="2.3" ry="3" />
    <path d="M12.5 11c3.5 0 6 3.5 6 6 0 2-1.8 3-3.4 3-1.2 0-1.8-.6-2.6-.6s-1.4.6-2.6.6C8.3 20 6.5 19 6.5 17c0-2.5 2.5-6 6-6z" />
  </svg>
);

// Three pink paws between the "How This Works" steps
export const PawCluster = () => {
  const { theme } = useApp();
  return (
    <div className="paw-cluster" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i}>
          <Img
            src={themed(IMG.mascot.success, theme)}
            alt=""
            className="art-img"
            fallback={<Paw size={40} color="var(--paw-pink)" stroke="var(--paw-stroke)" />}
          />
        </span>
      ))}
    </div>
  );
};

export const Icon = ({ name, size = 20 }) => {
  const p = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  const paths = {
    facebook: (
      <path
        d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"
        fill="currentColor"
        stroke="none"
      />
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" {...p} />
        <path d="M4 7l8 6 8-6" {...p} />
      </>
    ),
    phone: (
      <path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
        {...p}
      />
    ),
    insta: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" {...p} />
        <circle cx="12" cy="12" r="4" {...p} />
        <circle cx="17.3" cy="6.7" r="1" fill="currentColor" />
      </>
    ),
    moon: (
      <path
        d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"
        fill="currentColor"
        stroke="none"
      />
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none" />
        <path
          d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"
          {...p}
        />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" {...p} />,
    bookmark: (
      <path d="M6 3h12v18l-6-4-6 4z" fill="currentColor" stroke="none" />
    ),
    bookmarkO: <path d="M6 3h12v18l-6-4-6 4z" {...p} />,
    plus: <path d="M12 5v14M5 12h14" {...p} />,
    close: <path d="M6 6l12 12M18 6L6 18" {...p} />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" {...p} />
        <path d="M20 20l-4-4" {...p} />
      </>
    ),
    chevron: <path d="M6 9l6 6 6-6" {...p} />,
    left: <path d="M15 5l-7 7 7 7" {...p} />,
    right: <path d="M9 5l7 7-7 7" {...p} />,
    up: <path d="M6 15l6-6 6 6" {...p} />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" {...p} />,
     link: (
      <>
        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" {...p} />
        <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" {...p} />
      </>
    ),
    external: <path d="M7 17L17 7M9 7h8v8" {...p} />,
    sliders: (
      <>
        <path d="M4 7h8M16 7h4M4 12h3M11 12h9M4 17h10M18 17h2" {...p} />
        <circle cx="14" cy="7" r="2" {...p} />
        <circle cx="9" cy="12" r="2" {...p} />
        <circle cx="16" cy="17" r="2" {...p} />
      </>
    ),
    mic: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" {...p} />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" {...p} />
      </>
    ),
    edit: <path d="M4 20h4L19 9l-4-4L4 16v4z" {...p} />,
    lock: <><rect x="5" y="11" width="14" height="10" rx="2" {...p} /><path d="M8 11V8a4 4 0 0 1 8 0v3" {...p} /></>,
    eye: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" {...p} /><circle cx="12" cy="12" r="3" {...p} /></>,
    eyeOff: <path d="M3 10c4 6 14 6 18 0M6 13.5L4.5 16M12 15v3M18 13.5l1.5 2.5" {...p} />,
    trash: <path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" {...p} />,
    pin: (
      <>
        <path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" {...p} />
        <circle cx="12" cy="10" r="2.5" {...p} />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" {...p} />
        <path d="M4 21c1-5 15-5 16 0" {...p} />
      </>
    ),
    cake: (
      <>
        <rect x="4" y="12" width="16" height="8" rx="2" {...p} />
        <path d="M4 16c3 2 5-2 8 0s5-2 8 0M12 12V8M12 4.5v1" {...p} />
      </>
    ),
    venus: (
      <>
        <circle cx="12" cy="9" r="5" {...p} />
        <path d="M12 14v8M8.5 18h7" {...p} />
      </>
    ),
    mars: (
      <>
        <circle cx="10" cy="14" r="5" {...p} />
        <path d="M14 10l6-6M14.5 4H20v5.5" {...p} />
      </>
    ),
    syringe: (
      <path
        d="M15 3l6 6M13 5l6 6M11 7l6 6-7 7-6-6zM8 16l-5 5M10 12l2 2"
        {...p}
      />
    ),
    neuter: (
      <>
        <circle cx="12" cy="15" r="5" {...p} />
        <path d="M12 10V3" {...p} />
      </>
    ),
    home: (
      <>
        <path d="M4 11l8-7 8 7v9H4z" {...p} />
        <path
          d="M12 17c-2-1.4-3-2.3-3-3.4a1.6 1.6 0 0 1 3-.7 1.6 1.6 0 0 1 3 .7c0 1.1-1 2-3 3.4z"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),
    bookmarkHeart: (
      <>
        <path d="M5 2h14v20l-7-5-7 5z" fill="currentColor" stroke="none" />
        <path
          d="M12 12.5c-2.4-1.6-3.4-2.7-3.4-4a1.9 1.9 0 0 1 3.4-1.2 1.9 1.9 0 0 1 3.4 1.2c0 1.3-1 2.4-3.4 4z"
          fill="#fff"
          stroke="none"
        />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
};
