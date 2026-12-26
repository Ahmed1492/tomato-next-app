"use client";
import { useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "@/context/StoreContext";
import { DELIVERY_FEE, getDiscount } from "@/lib/pricing";
import PageShell, { Field, Icon, IconTile, Prices, box, button, heading, wrap } from "@/components/PageUI";

const STEPS = ["Basket", "Delivery", "Payment"];
const FIELDS = [
  { name: "firstName", label: "First name", placeholder: "John", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", placeholder: "Doe", autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", placeholder: "john@example.com", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "+1 (555) 000-0000", autoComplete: "tel" },
  { name: "street", label: "Street address", placeholder: "123 Main Street", autoComplete: "street-address", className: "sm:col-span-2" },
  { name: "city", label: "City", placeholder: "New York", autoComplete: "address-level2" },
  { name: "state", label: "State", placeholder: "NY", autoComplete: "address-level1" },
  { name: "zipCode", label: "ZIP code", placeholder: "10001", autoComplete: "postal-code" },
  { name: "country", label: "Country", placeholder: "USA", autoComplete: "country-name" },
];
const PAYMENTS = [
  { id: "cod", label: "Cash on delivery", note: "Pay when your order arrives" },
  { id: "stripe", label: "Pay online", note: "Credit or debit card, by Stripe" },
];

export default function PlaceOrder() {
  const { cartItems, cartTotal, token, data, url, userData, promoCode, setPromoCode, cartReady, foodLoading } = useContext(StoreContext);
  const [placing, setPlacing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const router = useRouter();

  const [userInfo, setUserInfo] = useState({
    firstName: "", lastName: "", email: "",
    street: "", city: "", state: "",
    zipCode: "", country: "", phone: "",
  });

  useEffect(() => { setMounted(true); }, []);

  // Pre-fill from userData
  useEffect(() => {
    if (userData?.name) {
      const parts = userData.name.split(" ");
      setUserInfo((prev) => ({
        ...prev,
        firstName: parts[0] || "",
        lastName: parts.slice(1).join(" ") || "",
        email: userData.email || "",
      }));
    }
  }, [userData]);

  useEffect(() => {
    // Wait for the saved cart and menu, so a refresh doesn't bounce to /cart
    if (!mounted || !cartReady || (token && (foodLoading || !data.length))) return;
    if (!token || cartTotal() === 0) router.push("/cart");
  }, [token, mounted, cartReady, foodLoading, data]);

  const collectData = (e) => {
    const { name, value } = e.target;
    setUserInfo((prev) => ({ ...prev, [name]: value }));
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    const orderItems = data
      .filter((item) => cartItems[item._id])
      .map((item) => ({ _id: item._id, quantity: cartItems[item._id] }));

    try {
      const res = await axios.post(
        `${url}/api/order/place`,
        { address: userInfo, items: orderItems, promoCode, paymentMethod },
        { headers: { token, "ngrok-skip-browser-warning": "true" } }
      );
      if (res.data.success) {
        // A cash order is final here; a Stripe order keeps the code until it is paid
        if (paymentMethod === "cod") setPromoCode("");
        window.location.replace(res.data.session_url);
      } else {
        toast.error(res.data.message || "Failed to place order");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      toast.error(msg || "Something went wrong");
      console.log(err.message);
    } finally {
      setPlacing(false);
    }
  };

  const total = cartTotal();
  const deliveryFee = total > 0 ? DELIVERY_FEE : 0;
  const discount = getDiscount(promoCode, total);
  const cartItemsArray = data.filter((item) => cartItems[item._id] > 0);

  return (
    <PageShell title="Checkout" lead="Tell us where to deliver and how you want to pay.">
      <div className={`${wrap} pb-20 pt-12`}>
        <ol className="flex flex-wrap gap-x-10 gap-y-3 pb-8 font-semibold">
          {STEPS.map((step, i) => (
            <li key={step} aria-current={i === 1 ? "step" : undefined} className={`flex items-center gap-2.5 ${i > 1 ? "text-fresh-mute" : ""}`}>
              <span className={`flex h-9 w-9 items-center justify-center rounded-full ${i > 1 ? "bg-fresh-soft text-fresh" : "bg-fresh text-white"}`}>
                {i === 0 ? <Icon name="check" className="h-5 w-5" /> : i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <form onSubmit={placeOrder} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex flex-col gap-6">
            <section className={`${box} p-6 sm:p-7`}>
              <h2 className={heading}>Delivery address</h2>
              <div className="mt-[18px] grid gap-[18px] sm:grid-cols-2">
                {FIELDS.map(({ name, ...field }) => (
                  <Field key={name} id={`checkout-${name}`} name={name} required value={userInfo[name]} onChange={collectData} {...field} />
                ))}
              </div>
            </section>

            <section className={`${box} p-6 sm:p-7`}>
              <h2 className={heading}>Delivery</h2>
              <div className="mt-4 flex items-center gap-3.5">
                <IconTile name="truck" />
                <div className="flex-1">
                  <p className="font-semibold">Standard delivery</p>
                  <p className="text-fresh-mute">30 to 45 minutes</p>
                </div>
                <strong>${DELIVERY_FEE.toFixed(2)}</strong>
              </div>
            </section>

            <fieldset className={`${box} p-6 sm:p-7`}>
              <legend className={`${heading} float-left mb-4 w-full`}>Payment</legend>
              <div className="clear-both flex flex-col gap-3">
                {PAYMENTS.map((m) => (
                  <label
                    key={m.id}
                    className={`flex min-h-[68px] cursor-pointer items-center gap-3.5 rounded-xl border-2 px-[18px] py-2.5 ${
                      paymentMethod === m.id ? "border-fresh" : "border-fresh-line hover:border-fresh"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={m.id}
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)}
                      className="h-5 w-5 shrink-0 accent-fresh"
                    />
                    <span>
                      <span className="block font-semibold leading-snug">{m.label}</span>
                      <span className="text-fresh-mute">{m.note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <aside className="rounded-2xl bg-fresh-soft p-6 sm:p-7 lg:sticky lg:top-24">
            <h2 className={heading}>Order summary</h2>
            <ul className="max-h-72 overflow-y-auto py-2.5">
              {cartItemsArray.map((item) => (
                <li key={item._id} className="flex items-center gap-3.5 py-2.5">
                  <img src={item.image} alt="" className="h-[60px] w-[60px] rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">{item.name}</p>
                    <p className="text-fresh-mute">Quantity {cartItems[item._id]}</p>
                  </div>
                  <strong>${(item.price * cartItems[item._id]).toFixed(2)}</strong>
                </li>
              ))}
            </ul>
            <Prices subtotal={total} delivery={deliveryFee} discount={discount} code={promoCode} />
            <button type="submit" disabled={placing} className={`${button} mt-5 w-full`}>
              {placing ? "Please wait…" : paymentMethod === "cod" ? "Place order" : "Continue to payment"}
            </button>
            <p className="mt-3.5 flex items-center justify-center gap-2 text-fresh-mute">
              <Icon name="lock" className="h-[18px] w-[18px]" /> Payments are encrypted
            </p>
          </aside>
        </form>
      </div>
    </PageShell>
  );
}
