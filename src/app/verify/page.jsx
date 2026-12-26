"use client";
import { useContext, useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StoreContext } from "@/context/StoreContext";
import axios from "axios";
import Link from "next/link";
import PageShell, { Icon, box, button, quietButton } from "@/components/PageUI";

function VerifyContent() {
  const { url, setCartItems, setPromoCode } = useContext(StoreContext);
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("loading"); // loading | success | failed

  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await axios.post(
          `${url}/api/order/verify`,
          { orderId, success },
          { headers: { token: localStorage.getItem("food_flow_token") || "", "ngrok-skip-browser-warning": "true" } }
        );
        if (res.data.success) {
          setCartItems({});
          setPromoCode("");
          setStatus("success");
        } else {
          setStatus("failed");
        }
      } catch {
        setStatus("failed");
      }
    };
    if (orderId) verify();
  }, [orderId, success]);

  if (status === "loading") return <Confirming />;

  const ok = status === "success";
  return (
    <PageShell>
      <div className="flex flex-1 items-center bg-fresh-soft px-5 pb-[72px] pt-[136px]">
        <div className={`${box} mx-auto w-full max-w-[640px] p-7 text-center sm:p-14`}>
          <span className={`inline-flex h-[88px] w-[88px] items-center justify-center rounded-full ${ok ? "bg-fresh text-white" : "bg-fresh-tint text-fresh"}`}>
            <Icon name={ok ? "check" : "close"} className="h-11 w-11" />
          </span>
          <h1 className="mb-2 mt-6 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] md:text-[44px]">
            {ok ? "Order confirmed" : "Order not completed"}
          </h1>
          {ok ? (
            <>
              <p className="text-fresh-mute">
                Thank you. Your order number is <strong className="text-fresh-ink">#{orderId.slice(-8).toUpperCase()}</strong>.
              </p>
              <ol className="my-8 rounded-2xl bg-fresh-soft px-6 py-2 text-left">
                {[["check", "Order received"], ["clock", "Your food is being prepared"], ["truck", "Delivery is on the way soon"]].map(([icon, text]) => (
                  <li key={icon} className="flex items-center gap-3.5 py-3.5 font-semibold">
                    <Icon name={icon} className="h-[26px] w-[26px] text-fresh" /> {text}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="mb-8 text-fresh-mute">Something went wrong with your order. Your basket has not been cleared.</p>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <Link href={ok ? "/my-orders" : "/cart"} className={button}>{ok ? "Track order" : "Back to basket"}</Link>
            <Link href="/" className={quietButton}>Back to home</Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

const Confirming = () => (
  <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white">
    <div className="h-16 w-16 animate-spin rounded-full border-4 border-fresh-line border-t-fresh" />
    <p className="text-lg font-medium text-fresh-mute">Confirming your order…</p>
  </div>
);

export default function Verify() {
  return (
    <Suspense fallback={<Confirming />}>
      <VerifyContent />
    </Suspense>
  );
}
