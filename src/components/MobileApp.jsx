const MobileApp = () => (
  <section id="app-download" className="mx-auto max-w-[1280px] scroll-mt-20 px-5 py-[72px]">
    <div className="flex flex-col gap-7 rounded-3xl bg-fresh p-7 text-white md:p-14 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 className="text-[28px] font-bold leading-tight tracking-[-0.025em] md:text-[40px]">
          Get 20% off your first app order
        </h2>
        <p className="mt-2.5">Order faster, track live and see app-only offers.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {["App Store", "Google Play"].map((store) => (
          <button
            key={store}
            type="button"
            className="min-h-[54px] rounded-full bg-white px-7 font-semibold text-fresh-dark transition-colors hover:bg-fresh-soft"
          >
            {store}
          </button>
        ))}
      </div>
    </div>
  </section>
);

export default MobileApp;
