"use client";
import { useContext, useEffect, useState } from "react";
import { StoreContext } from "@/context/StoreContext";
import PageShell, { wrap } from "@/components/PageUI";
import PageSkeleton from "@/components/skeletons/PageSkeleton";
import OrderHistoryPanel from "@/components/OrderHistoryPanel";

export default function MyOrders() {
  const { token } = useContext(StoreContext);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <PageSkeleton type="orders" />;

  return (
    <PageShell
      title="My orders"
      lead="Track a delivery or order your favorites again."
      signIn={!token && "Sign in to see your orders."}
    >
      <div className={`${wrap} pb-20 pt-12`}>
        <OrderHistoryPanel />
      </div>
    </PageShell>
  );
}
