import {
  addHeadingIds,
  extractHeadings,
  extractPullQuote,
  sanitizeContent,
  splitIntoSteps,
  type Post,
} from "@/lib/content";
import Scrolly from "./scrolly";

// Article body renderer (Server Component).
// - Sanitises WP HTML, rewrites in-body images to local files.
// - Pull quotes come ONLY from real <blockquote>s in the content.
// - Long-form pieces (>= 3 h2 sections) render as scrollytelling
//   (sticky visual + steps); shorter pieces render as a plain body.
// - The TOC rail lives in the page, not here: when there are no
//   headings the body stays centred at 60–68ch and is never squeezed.
export default function ArticleBody({ post }: { post: Post }) {
  const { quote, html } = extractPullQuote(post.content);
  const clean = sanitizeContent(html);
  const headings = extractHeadings(clean);
  const h2Count = headings.filter((h) => h.level === 2).length;
  const h3Count = headings.filter((h) => h.level === 3).length;
  // The WP export uses h3 for section headings; use the dominant level.
  const stepLevel: 2 | 3 = h2Count >= 3 ? 2 : 3;
  const stepCount = stepLevel === 2 ? h2Count : h3Count;
  const useScrolly = stepCount >= 3;

  return (
    <>
      {useScrolly ? (
        <Scrolly post={post} steps={splitIntoSteps(clean, stepLevel)} level={stepLevel} />
      ) : (
        <div className="mx-auto max-w-[68ch]">
          <div
            className="article-body"
            dangerouslySetInnerHTML={{ __html: addHeadingIds(clean) }}
          />
        </div>
      )}
      {quote && (
        <figure className="mx-auto mt-16 max-w-[68ch] border-y-2 border-oxblood py-8">
          <blockquote className="font-display text-2xl leading-snug font-bold sm:text-3xl">
            «&nbsp;{quote}&nbsp;»
          </blockquote>
        </figure>
      )}
    </>
  );
}
