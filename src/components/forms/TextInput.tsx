import { CONTROL_CLASS } from "@/components/forms/styles";
import { cn } from "@/lib/utils";

export type TextInputProps = React.ComponentProps<"input"> & { invalid?: boolean };

export function TextInput({ invalid, className, type = "text", ...props }: TextInputProps) {
  return (
    <input
      type={type}
      {...props}
      aria-invalid={invalid ? true : props["aria-invalid"]}
      className={cn(CONTROL_CLASS, "h-12", className)}
    />
  );
}
