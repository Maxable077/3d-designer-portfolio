import { cn } from "@/lib/utils";

export function Divider({ className }: { className?: string }): React.JSX.Element {
  return <hr className={cn("border-0 border-t border-hairline", className)} />;
}
