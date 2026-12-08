import { CONTROL_CLASS } from "@/components/forms/styles";
import { cn } from "@/lib/utils";

export type TextAreaProps = React.ComponentProps<"textarea"> & { invalid?: boolean };

const MIN_ROWS = 6;

export function TextArea({ invalid, className, rows, ...props }: TextAreaProps) {
  return (
    <textarea
      rows={Math.max(MIN_ROWS, rows ?? MIN_ROWS)}
      {...props}
      aria-invalid={invalid ? true : props["aria-invalid"]}
      className={cn(CONTROL_CLASS, "resize-y py-3", className)}
    />
  );
}
