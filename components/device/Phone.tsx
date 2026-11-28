import { cn } from "@/lib/utils";

/**
 * iPhone-shaped frame. Children fill the screen area; real app captures are
 * 1206x2622, so the screen keeps that aspect ratio.
 */
export default function Phone({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[1206/2622] rounded-[13.5%/6.2%] bg-[#18181a] p-[2.6%] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/15",
        className
      )}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[11.5%/5.3%] bg-black">
        {children}
      </div>
    </div>
  );
}
