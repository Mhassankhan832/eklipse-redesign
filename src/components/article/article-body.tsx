/**
 * Article body — sanitised WP HTML in a centred max-w-[68ch] column.
 * The pull quote (extracted once from the first blockquote) renders above
 * the body. The featured image is rendered by the article page itself,
 * full-width BELOW the body (see [slug]/page.tsx).
 */
export function ArticleBody({
  html,
  pullQuote,
}: {
  html: string;
  pullQuote: string | null;
}) {
  return (
    <div className="mx-auto max-w-[68ch]">
      {pullQuote && (
        <blockquote className="pull-quote mb-10 border-l-2 border-accent pl-5">
          “{pullQuote}”
        </blockquote>
      )}
      <div
        className="article-body"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
