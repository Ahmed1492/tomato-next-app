"use client";
import { useContext, useState } from "react";
import { StoreContext } from "@/context/StoreContext";
import ProductPopup from "./ProductPopup";
import { toast } from "react-toastify";
import { categoryLabel } from "@/lib/categoryLabel";

const Food_Item = ({ item }) => {
  const { cartItems, addToCart, removeFromCart, isFavorite, addToFavorites, removeFromFavorites, token } = useContext(StoreContext);
  const [showPopup, setShowPopup] = useState(false);

  const fav = isFavorite(item._id);

  const toggleFavorite = (e) => {
    e.stopPropagation();
    if (!token) { toast.info("Please sign in to save favorites"); return; }
    if (fav) {
      removeFromFavorites(item._id);
      toast.success("Removed from favorites");
    } else {
      addToFavorites(item._id);
      toast.success("Added to favorites");
    }
  };

  const qty = cartItems[item._id] || 0;

  return (
    <>
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-fresh-line bg-white transition-colors hover:border-fresh">
        <div className="relative">
          <img
            src={item.image}
            alt=""
            onClick={() => setShowPopup(true)}
            className="block aspect-[4/3] w-full cursor-pointer object-cover"
          />
          <button
            type="button"
            onClick={toggleFavorite}
            aria-pressed={fav}
            aria-label={fav ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
            className={`absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
              fav ? "bg-fresh text-white" : "bg-white text-fresh hover:bg-fresh-tint"
            }`}
          >
            <svg className="h-5 w-5" fill={fav ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        <div className="flex flex-1 flex-col px-5 pb-5 pt-[18px]">
          <p className="text-[15px] text-fresh-mute">{categoryLabel(item.category)}</p>
          <h3 className="mb-3.5 text-[19px] font-semibold leading-snug">
            <button type="button" onClick={() => setShowPopup(true)} className="text-left hover:text-fresh">
              {item.name}
            </button>
          </h3>
          <div className="mt-auto flex items-center justify-between gap-3">
            <span className="text-xl font-bold">${item.price}</span>
            {qty > 0 ? (
              <div className="flex items-center rounded-full bg-fresh text-white">
                <button type="button" onClick={() => removeFromCart(item._id)} aria-label={`One less ${item.name}`} className="h-11 w-11 rounded-full text-xl hover:bg-fresh-dark">
                  −
                </button>
                <span className="min-w-[18px] text-center font-semibold">{qty}</span>
                <button type="button" onClick={() => addToCart(item._id)} aria-label={`One more ${item.name}`} className="h-11 w-11 rounded-full text-xl hover:bg-fresh-dark">
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(item._id)}
                aria-label={`Add ${item.name} to basket`}
                className="min-h-[44px] rounded-full bg-fresh-tint px-[18px] font-semibold text-fresh-dark transition-colors hover:bg-fresh hover:text-white"
              >
                Add
              </button>
            )}
          </div>
        </div>
      </article>

      {showPopup && <ProductPopup item={item} onClose={() => setShowPopup(false)} />}
    </>
  );
};

export default Food_Item;
