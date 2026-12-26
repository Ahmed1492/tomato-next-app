"use client";
import Image from "next/image";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import PageShell, { IconTile, bigHeading, wrap } from "@/components/PageUI";

const VALUES = [
  { icon: "star", title: "Quality first", text: "We work only with restaurants that meet our standards for quality and safety." },
  { icon: "clock", title: "Fast delivery", text: "Our delivery network gets your food to you hot and fresh." },
  { icon: "leaf", title: "Sustainability", text: "Eco-friendly packaging and local, sustainable food sources." },
  { icon: "people", title: "Community", text: "We support local restaurants and create local jobs." },
];

const TEAM = [
  { name: "Sarah Johnson", role: "CEO and founder" },
  { name: "Michael Chen", role: "Head chef" },
  { name: "Emily Rodriguez", role: "Operations manager" },
  { name: "David Kim", role: "Tech lead" },
];

const MILESTONES = [
  { year: "2020", text: "Verdish is founded" },
  { year: "2021", text: "First 1,000 orders" },
  { year: "2022", text: "50 restaurant partners" },
  { year: "2023", text: "10,000 customers" },
  { year: "2024", text: "Mobile app launch" },
];

const pillOnGreen = "inline-flex min-h-[54px] items-center rounded-full px-7 font-semibold transition-colors focus-visible:!outline-white";

export default function AboutPage() {
  return (
    <PageShell title="About Verdish" lead="Our story, our values and the team behind your favorite meals.">
      <section className={`${wrap} grid items-center gap-x-16 gap-y-10 py-[72px] lg:grid-cols-2`}>
        <div>
          <h2 className={bigHeading}>How we began</h2>
          <p className="mt-[18px]">
            Verdish started in 2020 with a simple mission: to make great food accessible to everyone, anywhere, anytime.
            A small team of food enthusiasts has grown into a platform that connects customers with the restaurants they love.
          </p>
          <p className="mt-3.5">Food brings people together. That is why we care about the whole experience, not only the delivery.</p>
        </div>
        <div className="relative h-[280px] sm:h-[360px]">
          <Image src="/food_24.png" alt="Rice and zucchini in a green bowl" fill sizes="(min-width: 1024px) 600px, 100vw" className="rounded-2xl object-cover" />
        </div>
      </section>

      <section className="bg-fresh-soft py-[72px]">
        <div className={wrap}>
          <h2 className={`${bigHeading} pb-8`}>What we care about</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl bg-white p-6">
                <IconTile name={v.icon} />
                <h3 className="mb-1.5 mt-4 text-xl font-semibold leading-snug">{v.title}</h3>
                <p className="text-fresh-mute">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} py-[72px]`}>
        <h2 className={`${bigHeading} pb-8`}>Meet our team</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((member) => (
            <div key={member.name} className="flex items-center gap-4">
              <Avatar name={member.name} size="lg" />
              <div>
                <h3 className="text-[19px] font-semibold leading-snug">{member.name}</h3>
                <p className="text-fresh-mute">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={`${wrap} pb-[72px]`}>
        <h2 className={`${bigHeading} pb-8`}>Our journey</h2>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {MILESTONES.map((m) => (
            <li key={m.year} className="border-t-[3px] border-fresh pt-3.5">
              <p className="text-[26px] font-bold text-fresh">{m.year}</p>
              {m.text}
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-fresh py-14 text-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-12 gap-y-6`}>
          <h2 className={bigHeading}>Ready to try Verdish?</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/search" className={`${pillOnGreen} bg-white text-fresh hover:bg-fresh-tint`}>Order now</Link>
            <Link href="/#app-download" className={`${pillOnGreen} border border-white hover:bg-fresh-dark`}>Get the app</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
