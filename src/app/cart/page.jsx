"use client";
import { useContext, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StoreContext } from "@/context/StoreContext";
import { toast } from "react-toastify";
import { DELIVERY_FEE, getDiscount, isValidPromo } from "@/lib/pricing";
import PageShell, { Icon, Prices, Stepper, box, button, heading, inputClass, quietButton, smallButton, wrap } from "@/components/PageUI";
import PageSkeleton from "@/components/skeletons/PageSkeleton";

export default function Cart() {
  const { cartItems, removeFromCart, cartTotal, data, token, addToCart, promoCode: appliedPromo, setPromoCode: setAppliedPromo } = useContext(StoreContext);
  const [mounted, setMounted] = useState(false);
  const [promoCode, setPromoCode] = useState(appliedPromo);
  const router = useRouter();

  const total = cartTotal();
  const deliveryFee = total > 0 ? DELIVERY_FEE : 0;
  const discount = getDiscount(appliedPromo, total);
  const cartItemsArray = data.filter((item) => cartItems[item._id] > 0);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { setPromoCode(appliedPromo); }, [appliedPromo]);

  const applyPromoCode = (e) => {
    e.preventDefault();
    if (!isValidPromo(promoCode)) return toast.error("Invalid promo code");
    setAppliedPromo(promoCode.trim());
    toast.success("Promo code applied!");
  };

  if (!mounted) return <PageSkeleton type="cart" />;

  return (
    <PageShell
      title="Your basket"
      lead="Check your dishes, then go to checkout."
      signIn={!token && "Sign in to see your basket and place an order."}
    >
      <div className={`${wrap} pb-20 pt-12`}>
        {cartItemsArray.length === 0 ? (
          <div className={`${box} px-6 py-16 text-center`}>
            <h2 className={heading}>Your basket is empty</h2>
            <p className="mb-7 mt-2 text-fresh-mute">Open the menu to add a dish.</p>
            <Link href="/search" className={button}>See the menu</Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <ul className={`${box} divide-y divide-fresh-line px-5 sm:px-6`}>
                {cartItemsArray.map((item) => (
                  <li key={item._id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
                    <img src={item.image} alt="" className="h-[88px] w-[88px] rounded-xl object-cover" />
                    <div className="min-w-[140px] flex-1">
                      <h2 className="text-[19px] font-semibold leading-snug">{item.name}</h2>
                      <p className="mt-0.5 text-fresh-mute">${item.price} each</p>
                    </div>
                    <Stepper
                      name={item.name}
                      quantity={cartItems[item._id]}
                      onLess={() => removeFromCart(item._id)}
                      onMore={() => addToCart(item._id)}
                    />
                    <strong className="ml-auto min-w-[76px] text-right text-[19px]">
                      ${(item.price * cartItems[item._id]).toFixed(2)}
                    </strong>
                  </li>
                ))}
              </ul>
              <Link href="/search" className={`${quietButton} mt-6`}>Add more dishes</Link>
            </div>

            <aside className="rounded-2xl bg-fresh-soft p-6 sm:p-7 lg:sticky lg:top-24">
              <h2 className={heading}>Order summary</h2>
              <form onSubmit={applyPromoCode} className="mb-4 mt-4">
                <label htmlFor="promo" className="mb-1.5 block font-semibold">Promo code</label>
                <div className="flex gap-2">
                  <input id="promo" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="Enter code" className={inputClass} />
                  <button type="submit" className={smallButton}>Apply</button>
                </div>
                <p className="mt-1.5 text-fresh-mute">{discount > 0 ? "Code applied." : "Try SAVE10 or FREE5"}</p>
              </form>
              <Prices subtotal={total} delivery={deliveryFee} discount={discount} code={appliedPromo} />
              <button type="button" onClick={() => router.push("/order")} className={`${button} mt-5 w-full`}>Go to checkout</button>
              <p className="mt-3.5 flex items-center justify-center gap-2 text-fresh-mute">
                <Icon name="lock" className="h-[18px] w-[18px]" /> Secure checkout
              </p>
            </aside>
          </div>
        )}
      </div>
    </PageShell>
  );
}
