"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const Header = () => {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <section className="bg-fresh-soft pt-[88px]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-5 pt-8 lg:flex-row lg:items-end lg:gap-16">
        <div className="flex flex-1 flex-col gap-6 lg:self-center lg:pb-14">
          <h1 className="text-balance text-[38px] font-bold leading-[1.08] tracking-[-0.035em] md:text-[52px] xl:text-[64px]">
            Fresh food, delivered to your door
          </h1>
          <p className="max-w-[480px] text-lg text-fresh-mute md:text-[19px]">
            Restaurant-quality meals from our kitchen, with you in 30 minutes or less.
          </p>
          <form
            role="search"
            onSubmit={handleSearch}
            className="flex w-full max-w-[520px] items-center gap-3 rounded-full border border-fresh-line bg-white p-[7px] pl-5"
          >
            <svg className="h-[22px] w-[22px] shrink-0 text-fresh-mute" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20 20l-4-4m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search dishes"
              placeholder="Search dishes"
              className="h-[46px] min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-fresh-mute"
            />
            <button type="submit" className="min-h-[46px] rounded-full bg-fresh px-5 font-semibold text-white transition-colors hover:bg-fresh-dark">
              Search
            </button>
          </form>
        </div>

        <div className="flex flex-1 justify-center">
          <Image
            src="/hero_plate.webp"
            alt="Herbed salmon with broccoli and quinoa on a white plate"
            width={738}
            height={606}
            priority
            sizes="(min-width: 1024px) 600px, 100vw"
            className="h-auto w-full max-w-[600px]"
          />
        </div>
      </div>
    </section>
  );
};

export default Header;
