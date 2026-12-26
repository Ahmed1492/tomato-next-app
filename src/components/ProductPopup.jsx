"use client";
import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { StoreContext } from "@/context/StoreContext";
import { toast } from "react-toastify";
import Link from "next/link";
import { categoryLabel } from "@/lib/categoryLabel";

// Mock data enrichment — fills in details not stored in DB
const MOCK_DETAILS = {
  rating: () => (4 + Math.random()).toFixed(1),
  reviews: () => Math.floor(80 + Math.random() * 420),
  prepTime: () => `${10 + Math.floor(Math.random() * 25)} min`,
  calories: () => `${250 + Math.floor(Math.random() * 450)} kcal`,
  servings: () => `${1 + Math.floor(Math.random() * 3)} serving${Math.random() > 0.5 ? "s" : ""}`,
  spicy: () => Math.random() > 0.5,
  veg: () => Math.random() > 0.4,
  tags: (category) => {
    const map = {
      Salad: ["Fresh", "Healthy", "Low-cal"],
      Rolls: ["Crispy", "Snack", "Popular"],
      Deserts: ["Sweet", "Indulgent", "Bestseller"],
      Sandwich: ["Quick Bite", "Filling", "Classic"],
      Cake: ["Celebration", "Sweet", "Baked"],
      "Pure Veg": ["Vegan", "Healthy", "Light"],
      Pasta: ["Italian", "Comfort Food", "Filling"],
      Noodles: ["Asian", "Spicy", "Quick"],
      Burger: ["Juicy", "Bestseller", "Filling"],
    };
    return map[category] || ["Delicious", "Chef's Pick", "Popular"];
  },
  ingredients: (category) => {
    const map = {
      Salad: ["Fresh lettuce", "Cherry tomatoes", "Cucumber", "Olive oil", "Lemon dressing"],
      Rolls: ["Flour wrap", "Spiced filling", "Fresh herbs", "Chutney", "Onions"],
      Deserts: ["Sugar", "Cream", "Vanilla", "Butter", "Eggs"],
      Sandwich: ["Bread", "Cheese", "Lettuce", "Tomato", "Mayo"],
      Cake: ["Flour", "Sugar", "Eggs", "Butter", "Frosting"],
      "Pure Veg": ["Seasonal veggies", "Spices", "Herbs", "Oil", "Sauce"],
      Pasta: ["Pasta", "Tomato sauce", "Garlic", "Olive oil", "Parmesan"],
      Noodles: ["Noodles", "Soy sauce", "Vegetables", "Sesame oil", "Chili"],
      Burger: ["Bun", "Patty", "Cheese", "Lettuce", "Special sauce"],
    };
    return map[category] || ["Fresh ingredients", "House spices", "Special sauce", "Garnish"];
  },
  reviews_list: (name) => [
    { user: "Aisha K.", avatar: "🧕", rating: 5, comment: `Absolutely loved the ${name}! Will order again.`, date: "2 days ago" },
    { user: "James R.", avatar: "👨", rating: 4, comment: "Great taste, arrived hot and fresh.", date: "1 week ago" },
    { user: "Priya M.", avatar: "👩", rating: 5, comment: "Best in the menu, highly recommend!", date: "2 weeks ago" },
  ],
};

function getMock(item) {
  // Seed-like consistency per item using name length
  const seed = item.name.length;
  return {
    rating: (4 + (seed % 10) / 10).toFixed(1),
    reviews: 80 + (seed * 17) % 420,
    prepTime: `${10 + (seed * 3) % 25} min`,
    calories: `${250 + (seed * 23) % 450} kcal`,
    servings: seed % 3 === 0 ? "2 servings" : "1 serving",
    spicy: seed % 3 === 0,
    veg: seed % 2 === 0,
    tags: MOCK_DETAILS.tags(item.category),
    ingredients: MOCK_DETAILS.ingredients(item.category),
    reviews_list: MOCK_DETAILS.reviews_list(item.name),
  };
}

export default function ProductPopup({ item, onClose }) {
  const { cartItems, addToCart, removeFromCart, isFavorite, addToFavorites, removeFromFavorites, token } = useContext(StoreContext);
  const [activeTab, setActiveTab] = useState("details");
  const mock = getMock(item);
  const fav = isFavorite(item._id);

  const toggleFavorite = () => {
    if (!token) { toast.info("Please sign in to save favorites"); return; }
    if (fav) { removeFromFavorites(item._id); toast.success("Removed from favorites"); }
    else { addToFavorites(item._id); toast.success("Added to favorites"); }
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const inCart = cartItems[item._id] > 0;

  const facts = [
    { label: "Prep time", value: mock.prepTime },
    { label: "Calories", value: mock.calories },
    { label: "Servings", value: mock.servings },
    { label: "Rating", value: `${mock.rating} out of 5` },
  ];
  const roundButton = "flex h-[46px] w-[46px] items-center justify-center rounded-full transition-colors";

  // Rendered on the page body so no card or section can clip it
  return createPortal(
    <div
      className="fresh fixed inset-0 z-[100] flex overflow-y-auto bg-fresh-ink/70 p-4 text-fresh-ink"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="dish-title" className="m-auto flex w-full max-w-[920px] flex-col overflow-hidden rounded-[20px] bg-white md:flex-row">
        <img src={item.image} alt="" className="h-60 w-full object-cover md:h-auto md:w-[44%]" />

        <div className="flex min-w-0 flex-1 flex-col p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-fresh-mute">{categoryLabel(item.category)}</p>
              <h2 id="dish-title" className="text-[30px] font-bold leading-tight tracking-[-0.03em]">{item.name}</h2>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={toggleFavorite}
                aria-pressed={fav}
                aria-label={fav ? "Remove from favorites" : "Save to favorites"}
                className={`${roundButton} ${fav ? "bg-fresh text-white" : "bg-fresh-soft text-fresh hover:bg-fresh-tint"}`}
              >
                <svg className="h-[22px] w-[22px]" fill={fav ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
              <button type="button" onClick={onClose} aria-label="Close" className={`${roundButton} bg-fresh-soft text-fresh hover:bg-fresh-tint`}>
                <svg className="h-[22px] w-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>

          <p className="mb-5 mt-2 text-[26px] font-bold">${item.price}</p>

          <div role="group" aria-label="Dish information" className="flex flex-wrap gap-2">
            {["details", "ingredients", "reviews"].map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`min-h-[46px] rounded-full border px-4 font-semibold capitalize transition-colors ${
                  activeTab === tab ? "border-fresh bg-fresh text-white" : "border-fresh-line hover:border-fresh"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="min-h-[190px] py-5">
            {activeTab === "details" && (
              <>
                <p className="mb-4">{item.description}</p>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5">
                  {facts.map((fact) => (
                    <div key={fact.label}>
                      <dt className="text-[15px] text-fresh-mute">{fact.label}</dt>
                      <dd className="font-semibold">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            {activeTab === "ingredients" && (
              <>
                <p className="mb-3">{mock.ingredients.join(", ")}.</p>
                <p className="text-fresh-mute">Ingredients may vary slightly. Please tell us about any allergies.</p>
              </>
            )}
            {activeTab === "reviews" && (
              <>
                <p className="mb-3"><strong>{mock.rating} out of 5</strong> from {mock.reviews} reviews</p>
                <ul className="flex flex-col gap-3">
                  {mock.reviews_list.map((review) => (
                    <li key={review.user}>
                      <p className="text-[15px] text-fresh-mute">{review.user}, {review.date}</p>
                      <p>{review.comment}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-3">
            {inCart ? (
              <>
                <div className="flex min-h-[54px] items-center rounded-xl bg-fresh-soft px-1">
                  <button type="button" aria-label="One less" onClick={() => removeFromCart(item._id)} className="h-11 w-11 text-xl text-fresh">−</button>
                  <span className="min-w-[20px] text-center font-semibold">{cartItems[item._id]}</span>
                  <button type="button" aria-label="One more" onClick={() => addToCart(item._id)} className="h-11 w-11 text-xl text-fresh">+</button>
                </div>
                <Link href="/cart" className="flex min-h-[54px] flex-1 items-center justify-center rounded-full bg-fresh px-6 font-semibold text-white transition-colors hover:bg-fresh-dark">
                  View basket, ${(item.price * cartItems[item._id]).toFixed(2)}
                </Link>
              </>
            ) : (
              <button type="button" onClick={() => addToCart(item._id)} className="min-h-[54px] flex-1 rounded-full bg-fresh px-6 font-semibold text-white transition-colors hover:bg-fresh-dark">
                Add to basket
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
