import SkeletonCard from "@/components/SkeletonCard";
import Logo from "@/components/Logo";
import OrderRowSkeleton from "./OrderRowSkeleton";

// Placeholder shown while a page loads. It follows the real layout, so nothing jumps.
const Bone = ({ className = "" }) => <div className={`skeleton rounded-xl ${className}`} />;
const wrap = "mx-auto w-full max-w-[1280px] px-5";
const times = (n, render) => Array.from({ length: n }, (_, i) => render(i));

const Cards = () => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{times(8, (i) => <SkeletonCard key={i} />)}</div>
);
const Rows = ({ count }) => <div className="flex flex-col gap-4">{times(count, (i) => <OrderRowSkeleton key={i} />)}</div>;

const content = {
  home: <Cards />,
  search: (
    <>
      <Bone className="mb-10 h-32 rounded-2xl" />
      <Cards />
    </>
  ),
  cart: (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Rows count={3} />
      <Bone className="h-96 rounded-2xl" />
    </div>
  ),
  orders: (
    <>
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{times(4, (i) => <Bone key={i} className="h-24 rounded-2xl" />)}</div>
      <Rows count={3} />
    </>
  ),
  profile: (
    <div className="grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
      <Bone className="h-80 rounded-2xl" />
      <div className="flex flex-col gap-10">
        <Bone className="h-64 rounded-2xl" />
        <Rows count={2} />
      </div>
    </div>
  ),
};

const generic = (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{times(4, (i) => <Bone key={i} className="h-44 rounded-2xl" />)}</div>
);

export default function PageSkeleton({ type = "home" }) {
  return (
    <div role="status" aria-label="Loading" className="min-h-screen bg-white">
      <div className="bg-fresh-soft pb-14">
        <div className={`${wrap} flex h-[78px] items-center justify-between`}>
          <Logo />
          <div className="h-[46px] w-[46px] rounded-full bg-fresh-tint" />
        </div>
        <div className={`${wrap} pt-[42px]`}>
          <div className="h-[38px] w-64 max-w-full rounded-xl bg-fresh-line md:h-[55px]" />
          <div className="mt-2.5 h-7 w-96 max-w-full rounded-xl bg-fresh-line" />
        </div>
      </div>
      <div className={`${wrap} pt-12`}>{content[type] || generic}</div>
    </div>
  );
}
