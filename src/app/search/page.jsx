"use client";
import { useState, useEffect, useContext } from "react";
import { useSearchParams } from "next/navigation";
import { StoreContext } from "@/context/StoreContext";
import { categoryLabel } from "@/lib/categoryLabel";
import PageShell, { Field, Pages, box, inputClass, wrap } from "@/components/PageUI";
import Food_Item from "@/components/Food_Item";
import SkeletonCard from "@/components/SkeletonCard";

const ITEMS_PER_PAGE = 8;
const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  "price-low": (a, b) => a.price - b.price,
  "price-high": (a, b) => b.price - a.price,
};
const gridClass = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export default function SearchPage() {
  const { data, foodLoading } = useContext(StoreContext);
  const query = useSearchParams().get("q") || "";
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState(query);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceLimit, setPriceLimit] = useState(null); // null = no limit
  const [sortBy, setSortBy] = useState("name");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => { setMounted(true); }, []);

  // A new search from the navbar changes the address, not this component
  useEffect(() => {
    if (query) {
      setSearchQuery(query);
      setCurrentPage(1);
    }
  }, [query]);

  const categories = [...new Set(data.map((item) => item.category.trim()))];
  const maxPrice = Math.max(1, ...data.map((item) => Math.ceil(item.price)));
  const text = searchQuery.trim().toLowerCase();

  const results = data
    .filter((item) =>
      [item.name, item.description, item.category, categoryLabel(item.category)].some((s) => (s || "").toLowerCase().includes(text)) &&
      (selectedCategory === "All" || item.category.trim() === selectedCategory) &&
      (priceLimit === null || item.price <= priceLimit)
    )
    .sort(SORTS[sortBy]);

  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = results.slice(start, start + ITEMS_PER_PAGE);
  const loading = data.length === 0 && (foodLoading || !mounted);

  // Every filter change starts again at page 1
  const filter = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };

  const clear = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setPriceLimit(null);
    setSortBy("name");
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    document.getElementById("search-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <PageShell title="Menu" lead="Search every dish, or narrow it down by category and price.">
      <div className={`${wrap} pb-20 pt-12`}>
        <div className={`${box} grid items-end gap-5 p-6 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.2fr_1.2fr]`}>
          <Field
            label="Search" id="menu-search" type="search" placeholder="Dish or category"
            value={searchQuery} onChange={(e) => filter(setSearchQuery)(e.target.value)}
          />
          <Field label="Category" id="menu-category">
            <select id="menu-category" value={selectedCategory} onChange={(e) => filter(setSelectedCategory)(e.target.value)} className={inputClass}>
              <option value="All">All</option>
              {categories.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
            </select>
          </Field>
          <Field label="Sort by" id="menu-sort">
            <select id="menu-sort" value={sortBy} onChange={(e) => filter(setSortBy)(e.target.value)} className={inputClass}>
              <option value="name">Name, A to Z</option>
              <option value="price-low">Price, low to high</option>
              <option value="price-high">Price, high to low</option>
            </select>
          </Field>
          <Field label={`Price up to $${priceLimit ?? maxPrice}`} id="menu-price">
            <input
              id="menu-price" type="range" min="1" max={maxPrice} value={priceLimit ?? maxPrice}
              onChange={(e) => {
                const value = Number(e.target.value);
                filter(setPriceLimit)(value >= maxPrice ? null : value);
              }}
              className="block h-[50px] w-full accent-fresh"
            />
          </Field>
        </div>

        <div id="search-results" className="scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4 pt-6">
            <p aria-live="polite" className="text-fresh-mute">
              {loading
                ? "Loading dishes…"
                : results.length
                ? `Showing ${start + 1} to ${start + pageItems.length} of ${results.length} dishes`
                : data.length
                ? "No dishes found. Try another word or clear the filters."
                : "The menu could not be loaded. Please try again in a moment."}
            </p>
            <button type="button" onClick={clear} className="min-h-[44px] font-semibold text-fresh underline">Clear filters</button>
          </div>
          <div className={gridClass}>
            {loading
              ? Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)
              : pageItems.map((item) => <Food_Item key={item._id} item={item} />)}
          </div>
          <Pages page={currentPage} total={Math.ceil(results.length / ITEMS_PER_PAGE)} onPage={goToPage} label="Menu pages" />
        </div>
      </div>
    </PageShell>
  );
}
