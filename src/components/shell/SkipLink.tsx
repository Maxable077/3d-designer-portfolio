/** First focusable element of every page: jumps past the header to the content. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only type-button focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--z-skip) focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-5 focus:text-paper"
    >
      Skip to content
    </a>
  );
}
