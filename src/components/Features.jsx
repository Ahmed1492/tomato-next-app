const FEATURES = [
  {
    title: "30 minutes or less",
    description: "Express delivery, so your food arrives hot.",
    path: "M12 7v5l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Fresh ingredients",
    description: "From local farms and trusted suppliers.",
    path: "M5 19C4 10 10 5 20 4c0 10-5 16-13 14M5 20c2-5 5-8 9-10",
  },
  {
    title: "Fair prices",
    description: "Daily deals and special offers.",
    path: "M4 4h8l8 8-8 8-8-8V4zm4.5 4.5h.01",
  },
  {
    title: "Live tracking",
    description: "Follow your order to your doorstep.",
    path: "M12 21s7-6 7-11a7 7 0 00-14 0c0 5 7 11 7 11zm2.5-11a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z",
  },
];

const Features = () => (
  <section className="bg-fresh-pale" aria-label="Why order from Verdish">
    <div className="mx-auto grid max-w-[1280px] gap-x-10 gap-y-8 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map((feature) => (
        <div key={feature.title} className="flex items-start gap-4">
          <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-fresh-tint text-fresh">
            <svg className="h-[26px] w-[26px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={feature.path} />
            </svg>
          </span>
          <div>
            <h3 className="mb-1 text-[19px] font-semibold leading-snug">{feature.title}</h3>
            <p className="text-fresh-mute">{feature.description}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default Features;
