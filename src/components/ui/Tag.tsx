import { cn } from "@/lib/utils";

export type TagProps = { children: React.ReactNode; className?: string };

export function Tag({ children, className }: TagProps): React.JSX.Element {
  return (
    <span
      className={cn(
        "type-label inline-flex h-6.5 items-center rounded-full border border-fg/30 px-2.5 whitespace-nowrap text-fg",
        className,
      )}
    >
      {children}
    </span>
  );
}
