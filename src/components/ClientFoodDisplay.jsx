"use client";
import { useContext, useEffect, useState } from "react";
import { StoreContext } from "@/context/StoreContext";
import Food_Item from "./Food_Item";
import SkeletonCard from "./SkeletonCard";
import { categoryLabel } from "@/lib/categoryLabel";

const ClientFoodDisplay = ({ foods, category, onClear }) => {
  const { data, setData, foodLoading } = useContext(StoreContext);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8); // Show 8 items per page

  // Use server-side data if available, otherwise use context data
  const displayData = foods && foods.length > 0 ? foods : data;

  // Update context with server data
  useEffect(() => {
    if (foods && foods.length > 0 && data.length === 0) {
      setData(foods);
    }
  }, [foods, data.length, setData]);

  // Filter data by category
  const filteredData = displayData.filter(item => 
    category === "All" || category === item.category?.trim()
  );

  // Calculate pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredData.slice(startIndex, endIndex);

  // Reset to first page when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [category]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // Smooth scroll to top of food display
      document.getElementById('food-display')?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const pageButton = "h-11 min-w-[44px] rounded-full border px-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const idle = "border-fresh-line bg-white hover:border-fresh";
  const gridClass = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  const maxVisiblePages = 5;
  const lastStart = Math.max(1, totalPages - maxVisiblePages + 1);
  const startPage = Math.min(lastStart, Math.max(1, currentPage - Math.floor(maxVisiblePages / 2)));
  const pageNumbers = Array.from(
    { length: Math.min(maxVisiblePages, totalPages) },
    (_, i) => startPage + i
  );

  return (
    <section id="food-display" className="mx-auto max-w-[1280px] scroll-mt-20 px-5 pb-[88px] pt-[72px]">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-[28px] font-bold leading-tight tracking-[-0.025em] md:text-[40px]">
          {category === "All" ? "Popular dishes" : categoryLabel(category)}
        </h2>
        {category !== "All" && (
          <button type="button" onClick={onClear} className="min-h-[44px] font-semibold text-fresh underline">
            Show all dishes
          </button>
        )}
      </div>

      {foodLoading && displayData.length === 0 ? (
        <div className={gridClass}>
          {[...Array(8)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredData.length === 0 ? (
        <p className="text-fresh-mute">
          {category === "All"
            ? "The menu could not be loaded. Please try again in a moment."
            : "No dishes in this category yet."}
        </p>
      ) : (
        <div className={gridClass}>
          {currentItems.map((item, index) => (
            <Food_Item key={item._id || index} item={item} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Dish pages" className="mt-10 flex flex-col items-center gap-3">
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" aria-label="Previous page" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className={`${pageButton} ${idle}`}>
              ‹
            </button>
            {pageNumbers.map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`Page ${n}`}
                aria-current={n === currentPage ? "page" : undefined}
                onClick={() => handlePageChange(n)}
                className={`${pageButton} ${n === currentPage ? "border-fresh bg-fresh text-white" : idle}`}
              >
                {n}
              </button>
            ))}
            <button type="button" aria-label="Next page" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className={`${pageButton} ${idle}`}>
              ›
            </button>
          </div>
          <p className="text-[15px] text-fresh-mute">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredData.length)} of {filteredData.length} dishes
          </p>
        </nav>
      )}
    </section>
  );
};

export default ClientFoodDisplay;
