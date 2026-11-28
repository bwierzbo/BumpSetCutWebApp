import { cn } from "@/lib/utils";

/**
 * iPhone-shaped frame. Children fill the screen area; real app captures are
 * 1206x2622, so the screen keeps that aspect ratio.
 */
export default function Phone({
  children,
  className,
  label,
  landscape = false,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
  /** Turn the phone on its side. */
  landscape?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative bg-[#18181a] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/15",
        landscape
          ? "aspect-[2622/1206] rounded-[6.2%/13.5%] p-[1.2%]"
          : "aspect-[1206/2622] rounded-[13.5%/6.2%] p-[2.6%]",
        className
      )}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <div
        className={cn(
          "relative h-full w-full overflow-hidden bg-black",
          landscape ? "rounded-[5.3%/11.5%]" : "rounded-[11.5%/5.3%]"
        )}
      >
        {children}
      </div>
    </div>
  );
}
