"use client";
import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import LoginPop from "./LoginPop";

// Shared Fresh green building blocks, so every page looks the same.
export const wrap = "mx-auto w-full max-w-[1280px] px-5";
export const box = "rounded-2xl border border-fresh-line bg-white";
export const heading = "text-2xl font-bold leading-tight tracking-[-0.02em]";
export const bigHeading = "text-[28px] font-bold leading-tight tracking-[-0.025em] md:text-[40px]";
export const inputClass =
  "h-[50px] w-full min-w-0 rounded-xl border border-fresh-line bg-white px-4 text-base text-fresh-ink outline-none placeholder:text-fresh-mute focus:border-fresh";
const buttonBase =
  "inline-flex items-center justify-center rounded-full text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const button = `${buttonBase} min-h-[54px] bg-fresh px-7 text-white hover:bg-fresh-dark`;
export const quietButton = `${buttonBase} min-h-[54px] border border-fresh-line bg-white px-7 text-fresh hover:bg-fresh-pale`;
export const smallButton = `${buttonBase} min-h-[46px] bg-fresh px-[18px] text-white hover:bg-fresh-dark`;
export const smallQuietButton = `${buttonBase} min-h-[46px] border border-fresh-line bg-white px-[18px] text-fresh hover:bg-fresh-pale`;
export const pill = (active) =>
  `${buttonBase} min-h-[46px] min-w-[46px] border px-[18px] ${
    active ? "border-fresh bg-fresh text-white" : "border-fresh-line bg-white hover:border-fresh"
  }`;

const ICONS = {
  bag: "M5 8h14l1 12H4L5 8zm4 0V7a3 3 0 016 0v1",
  check: "M5 13l4 4L19 7",
  clock: "M12 7v5l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z",
  close: "M6 6l12 12M18 6L6 18",
  leaf: "M5 19c0-9 5-14 15-14 0 10-5 15-13 14m-2 1c1-5 4-8 8-10",
  lock: "M8 11V8a4 4 0 018 0v3M6 11h12v9H6z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  people: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3 3 0 100-6 3 3 0 000 6zM21 19v-1a4 4 0 00-3-3.9M15.5 4.2a3 3 0 010 5.6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1C11 20 4 13 4 5a1 1 0 011-1z",
  pin: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zm0-8.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  star: "M12 4l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.6-5 2.6.9-5.6-4-4 5.6-.8z",
  truck: "M3 6h11v10H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4z",
  user: "M16 8a4 4 0 11-8 0 4 4 0 018 0zM5 20a7 7 0 0114 0",
};

export const Icon = ({ name, className = "h-6 w-6" }) => (
  <svg className={`shrink-0 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={ICONS[name]} />
  </svg>
);

export const IconTile = ({ name }) => (
  <span className="inline-flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-fresh-tint text-fresh">
    <Icon name={name} />
  </span>
);

export const Field = ({ label, id, className = "", children, ...props }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
    {children || <input id={id} className={inputClass} {...props} />}
  </div>
);

export const Stepper = ({ name, quantity, onLess, onMore }) => (
  <div className="flex items-center rounded-full bg-fresh-soft">
    <button type="button" onClick={onLess} aria-label={`One less ${name}`} className="h-11 w-11 rounded-full text-xl text-fresh hover:bg-fresh-tint">−</button>
    <span className="min-w-[18px] text-center font-semibold">{quantity}</span>
    <button type="button" onClick={onMore} aria-label={`One more ${name}`} className="h-11 w-11 rounded-full text-xl text-fresh hover:bg-fresh-tint">+</button>
  </div>
);

export const Pages = ({ page, total, onPage, label }) => {
  if (total <= 1) return null;
  const start = Math.max(1, Math.min(page - 2, total - 4));
  const numbers = Array.from({ length: Math.min(5, total) }, (_, i) => start + i);
  return (
    <nav aria-label={label} className="flex flex-wrap justify-center gap-2 pt-10">
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)} className={pill(false)}>‹</button>
      {numbers.map((n) => (
        <button key={n} type="button" aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)} className={pill(n === page)}>
          {n}
        </button>
      ))}
      <button type="button" aria-label="Next page" disabled={page === total} onClick={() => onPage(page + 1)} className={pill(false)}>›</button>
    </nav>
  );
};

export const PriceRow = ({ label, value }) => (
  <div className="flex justify-between gap-4 py-2">
    <span>{label}</span>
    <span className="font-semibold">{value}</span>
  </div>
);

export const Prices = ({ subtotal, delivery, discount, code }) => (
  <>
    <PriceRow label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
    <PriceRow label="Delivery" value={`$${delivery.toFixed(2)}`} />
    {discount > 0 && <PriceRow label={`Discount (${code.toUpperCase()})`} value={`−$${discount.toFixed(2)}`} />}
    <div className="mt-2 flex justify-between gap-4 border-t border-fresh-line pt-4 text-[22px] font-bold">
      <span>Total</span>
      <span>${(subtotal + delivery - discount).toFixed(2)}</span>
    </div>
  </>
);

// Navbar, title band, content and footer. With `signIn`, a sign-in message replaces the content.
export default function PageShell({ title, lead, signIn, children }) {
  const [isLogin, setIsLogin] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white text-fresh-ink">
      <Navbar setIsLogin={setIsLogin} />
      {isLogin && <LoginPop setIsLogin={setIsLogin} />}

      <main className="flex flex-1 flex-col">
        {title && (
          <div className="bg-fresh-soft pb-14 pt-[120px]">
            <div className={wrap}>
              <h1 className="text-balance text-[34px] font-bold leading-[1.1] tracking-[-0.03em] md:text-[50px]">{title}</h1>
              <p className="mt-2.5 text-lg text-fresh-mute md:text-[19px]">{lead}</p>
            </div>
          </div>
        )}
        {signIn ? (
          <div className={`${wrap} py-16`}>
            <div className={`${box} mx-auto max-w-[520px] p-8 text-center sm:p-12`}>
              <IconTile name="user" />
              <h2 className={`${heading} mt-5`}>Please sign in</h2>
              <p className="mb-7 mt-2 text-fresh-mute">{signIn}</p>
              <button type="button" onClick={() => setIsLogin(true)} className={`${button} w-full`}>Sign in</button>
            </div>
          </div>
        ) : (
          children
        )}
      </main>

      <Footer />
    </div>
  );
}
