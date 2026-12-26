"use client";
import { useContext, useEffect, useState } from "react";
import { StoreContext } from "@/context/StoreContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-toastify";
import { Pages, box, button, heading, pill, smallButton, smallQuietButton } from "@/components/PageUI";
import OrderRowSkeleton from "@/components/skeletons/OrderRowSkeleton";

// ── helpers ──────────────────────────────────────────────────────
// `value` is the status name saved in the database
const FILTERS = [
  { value: "All", label: "All" },
  { value: "Food Processing", label: "Processing" },
  { value: "Out for Delivery", label: "Out for delivery" },
  { value: "Delivered", label: "Delivered" },
  { value: "Cancelled", label: "Cancelled" },
];
const STEPS = ["Order placed", "Processing", "Out for delivery", "Delivered"];
const STEP_OF = { "food processing": 1, "out for delivery": 2, delivered: 3 };

const statusLabel = (status = "") =>
  FILTERS.find((f) => f.value.toLowerCase() === status.toLowerCase())?.label || status;

const fmt = (d) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
const fmtTime = (d) => new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

// ── Order card ───────────────────────────────────────────────────
function OrderCard({ order, onReorder }) {
  const [open, setOpen] = useState(false);
  const status = order.status.toLowerCase();
  const step = STEP_OF[status] ?? 0;
  const active = status !== "delivered" && status !== "cancelled";
  const { address = {} } = order;

  return (
    <article className={`${box} p-5 sm:px-6`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h3 className="text-[19px] font-bold leading-snug">Order #{order._id.slice(-8).toUpperCase()}</h3>
          <p className="text-fresh-mute">{fmt(order.createdAt)}, {fmtTime(order.createdAt)}</p>
        </div>
        <span className={`rounded-full px-3.5 py-1.5 font-semibold ${active ? "bg-fresh text-white" : status === "cancelled" ? "border border-fresh-line text-fresh-mute" : "bg-fresh-tint text-fresh-dark"}`}>
          {statusLabel(order.status)}
        </span>
        <div className="ml-auto text-right">
          <p className="text-xl font-bold">${order.amount.toFixed(2)}</p>
          <p className="text-fresh-mute">{order.payment ? "Paid" : order.paymentMethod === "cod" ? "Pay on delivery" : "Unpaid"}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3.5 pt-4">
        <div className="flex flex-wrap gap-2">
          {order.items.slice(0, 4).map((item, i) => (
            <img key={i} src={item.image} alt="" className="h-[60px] w-[60px] rounded-xl object-cover" />
          ))}
          {order.items.length > 4 && (
            <span className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-xl bg-fresh-soft font-semibold">+{order.items.length - 4}</span>
          )}
        </div>
        <p className="min-w-[180px] flex-1 text-fresh-mute">{order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={smallQuietButton}>{open ? "Hide" : "Details"}</button>
          <button type="button" onClick={() => onReorder(order.items)} className={smallButton}>Reorder</button>
        </div>
      </div>

      {open && (
        <div className="mt-5 border-t border-fresh-line pt-5">
          {status === "cancelled" ? (
            <p className="font-semibold">This order was cancelled.</p>
          ) : (
            <ol className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-4">
              {STEPS.map((name, i) => (
                <li key={name} className={`border-t-4 pt-2.5 font-semibold leading-snug ${i <= step ? "border-fresh" : "border-fresh-line text-fresh-mute"}`}>{name}</li>
              ))}
            </ol>
          )}
          <div className="grid gap-6 pt-6 md:grid-cols-[1fr_2fr]">
            <div>
              <h4 className="mb-1.5 font-semibold">Delivery address</h4>
              <address className="not-italic text-fresh-mute">
                {address.firstName} {address.lastName}<br />
                {address.street}<br />
                {address.city}, {address.state} {address.zipCode}<br />
                {address.country}
                {address.phone && <><br />{address.phone}</>}
              </address>
            </div>
            <div>
              <h4 className="mb-1.5 font-semibold">Dishes</h4>
              <ul>
                {order.items.map((item, i) => (
                  <li key={i} className="flex justify-between gap-4 py-1">
                    <span>{item.name} <span className="text-fresh-mute">×{item.quantity}</span></span>
                    <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex justify-between gap-4 border-t border-fresh-line pt-2 font-bold">
                <span>Total, with delivery and discount</span>
                <span>${order.amount.toFixed(2)}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

// ── Main panel ───────────────────────────────────────────────────
export default function OrderHistoryPanel({ compact = false }) {
  const { url, token, data, addToCart } = useContext(StoreContext);
  const router = useRouter();
  const [orders, setOrders]   = useState([]);
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter]   = useState("All");
  const LIMIT = compact ? 3 : 5;

  const fetchOrders = async (p = 1, f = filter) => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/api/order/history?page=${p}&limit=${LIMIT}&status=${f === "All" ? "" : f}`,
        { headers: { token } }
      );
      if (res.data.success) {
        setOrders(res.data.orders);
        setStats(res.data.stats);
        setTotalPages(res.data.pagination.totalPages);
        setPage(p);
      }
    } catch { toast.error("Failed to load orders"); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (token) fetchOrders(1, filter); }, [token, filter]);

  const handleReorder = async (items) => {
    for (const item of items) {
      const foodItem = data.find(f => f._id === item._id || f.name === item.name);
      if (foodItem) await addToCart(foodItem._id, item.quantity || 1);
    }
    toast.success("Items added to your basket");
    router.push("/cart");
  };

  if (!token) return null;

  const totals = stats && [
    ["Total orders", stats.totalOrders],
    ["Total spent", `$${stats.totalSpent.toFixed(2)}`],
    ["Delivered", stats.delivered],
    ["In progress", stats.pending],
  ];

  return (
    <div>
      {totals && !compact && (
        <dl className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {totals.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-fresh-soft px-6 py-5">
              <dt className="text-fresh-mute">{label}</dt>
              <dd className="text-[26px] font-bold leading-snug sm:text-[30px]">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {stats?.favoriteItem && !compact && (
        <p className="mb-6">You order <strong>{stats.favoriteItem}</strong> most often.</p>
      )}

      {!compact && (
        <div className="flex flex-wrap items-center gap-2 pb-5">
          <div role="group" aria-label="Filter orders by status" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button key={f.value} type="button" onClick={() => setFilter(f.value)} aria-pressed={filter === f.value} className={pill(filter === f.value)}>
                {f.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => fetchOrders(page, filter)} className="min-h-[46px] px-2 font-semibold text-fresh underline sm:ml-auto">Refresh</button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: compact ? 2 : 3 }, (_, i) => <OrderRowSkeleton key={i} />)}
        </div>
      ) : orders.length === 0 ? (
        <div className={`${box} px-6 py-14 text-center`}>
          <h3 className={heading}>No orders here</h3>
          <p className="mb-7 mt-2 text-fresh-mute">{filter !== "All" ? "You have no orders with this status." : "You have not placed an order yet."}</p>
          <Link href="/search" className={button}>See the menu</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => <OrderCard key={order._id} order={order} onReorder={handleReorder} />)}
        </div>
      )}

      {!compact && <Pages page={page} total={totalPages} onPage={(p) => fetchOrders(p)} label="Order pages" />}
    </div>
  );
}
