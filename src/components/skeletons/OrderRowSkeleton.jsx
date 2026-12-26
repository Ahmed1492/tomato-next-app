export default function OrderRowSkeleton() {
  return (
    <div className="rounded-2xl border border-fresh-line bg-white p-5 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="skeleton h-5 w-40 rounded-xl" />
          <div className="skeleton h-4 w-28 rounded-xl" />
        </div>
        <div className="skeleton h-9 w-28 rounded-full" />
      </div>
      <div className="flex items-center gap-2 pt-4">
        <div className="skeleton h-[60px] w-[60px] rounded-xl" />
        <div className="skeleton h-[60px] w-[60px] rounded-xl" />
        <div className="skeleton ml-auto h-11 w-28 rounded-full" />
      </div>
    </div>
  );
}
