"use client";
import Image from "next/image";
import { useStore } from "@/context/StoreContext";
import { categoryLabel } from "@/lib/categoryLabel";

const ExploreMenu = ({ category, setCategory }) => {
  const { menu_list } = useStore();

  return (
    <section id="explore-menu" className="mx-auto max-w-[1280px] scroll-mt-20 px-5 pt-[72px]">
      <h2 className="mb-8 text-[28px] font-bold leading-tight tracking-[-0.025em] md:text-[40px]">
        Browse by category
      </h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-8">
        {menu_list.map((item) => {
          const isActive = category === item.menu_name;
          return (
            <button
              key={item.menu_name}
              type="button"
              aria-pressed={isActive}
              onClick={() => setCategory(isActive ? "All" : item.menu_name)}
              className={`flex flex-col items-center gap-3 rounded-2xl border px-2 py-4 font-semibold transition-colors ${
                isActive
                  ? "border-fresh bg-fresh text-white"
                  : "border-fresh-line bg-white hover:border-fresh hover:bg-fresh-pale"
              }`}
            >
              <Image
                src={item.menu_image}
                alt=""
                width={88}
                height={88}
                className="h-[88px] w-[88px] rounded-full object-cover"
              />
              {categoryLabel(item.menu_name)}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default ExploreMenu;
