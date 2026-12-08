import { services } from "@/data/services";
import { isPromiseConfirmed } from "@/data/studio";
import { NEEDS_UNSURE, type BriefOption } from "@/lib/estimate-scope";
import type { BriefBuilderProps } from "@/components/pricing/BriefBuilder";

/**
 * Read on the server and passed down, so the data files (and the media manifest behind them)
 * stay out of the brief builder's client bundle.
 */
export function briefBuilderProps(): Pick<BriefBuilderProps, "needOptions" | "replyPromise"> {
  const needOptions: BriefOption[] = [
    ...services.map((service) => ({ value: service.id, label: service.name })),
    { value: NEEDS_UNSURE, label: "Not sure yet" },
  ];
  return { needOptions, replyPromise: isPromiseConfirmed("reply-time") };
}
