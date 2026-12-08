import { EnquiryFormClient } from "@/components/forms/EnquiryFormClient";
import { projects } from "@/data/projects";
import { services } from "@/data/services";
import { isPromiseConfirmed } from "@/data/studio";
import type { EnquiryNeed, EnquirySource } from "@/lib/enquiry";

export type EnquiryFormProps = {
  source: EnquirySource;
  variant?: "short" | "long";
  /** Fixed project slug (case pages). */
  study?: string;
  submitLabel?: string;
  className?: string;
};

/**
 * The enquiry form. This wrapper only reads the site data (service names,
 * study titles, the reply-time promise) and hands it to the interactive part,
 * so the project and service data files stay out of the browser bundle.
 */
export function EnquiryForm({
  source,
  variant = "short",
  study,
  submitLabel = "Send my brief",
  className,
}: EnquiryFormProps): React.JSX.Element {
  const needOptions: { value: EnquiryNeed; label: string }[] = [
    ...services.map((service) => ({ value: service.id, label: service.name })),
    { value: "unsure", label: "Not sure yet" },
  ];
  const studies = projects.map((project) => ({ slug: project.slug, title: project.title }));

  return (
    <EnquiryFormClient
      source={source}
      variant={variant}
      study={study}
      submitLabel={submitLabel}
      className={className}
      needOptions={needOptions}
      studies={studies}
      showReplyTime={isPromiseConfirmed("reply-time")}
    />
  );
}
