import {
  addHeadingIds,
  extractPullQuote,
  sanitizeContent,
  type Post,
} from "@/lib/content";
import { imageFor } from "@/lib/post-utils";

// v3 article body renderer (Server Component) — readability first.
// - Sanitises WP HTML, rewrites in-body images to local files.
// - Pull quotes come ONLY from real <blockquote>s in the content.
// - NO scrollytelling, NO sticky anything: one centred column, max ~68ch.
//   (v2's scrolly.tsx was deleted per the owner's readable-article order.)
export default function ArticleBody({ post }: { post: Post }) {
  const { quote, html } = extractPullQuote(post.content);
  let clean = sanitizeContent(html);
  // In-body cover figure: WP HTML embeds the live-site featured-image URL
  // (source_url / full_url). Point it at the active image map so it renders
  // in local mode too; in remote mode imageFor returns the same live URL,
  // so this is a no-op there.
  const featured = post.featuredImage;
  if (featured) {
    const target = imageFor(post.slug, true);
    if (featured.full_url) clean = clean.split(featured.full_url).join(target);
    if (featured.source_url && featured.source_url !== featured.full_url) {
      clean = clean.split(featured.source_url).join(target);
    }
  }

  return (
    <>
      <div className="mx-auto max-w-[68ch]">
        <div
          className="article-body"
          dangerouslySetInnerHTML={{ __html: addHeadingIds(clean) }}
        />
      </div>
      {quote && (
        <figure className="mx-auto mt-16 max-w-[68ch] border-y-2 border-accent py-8">
          <blockquote className="font-display text-2xl leading-snug font-bold text-ink sm:text-3xl">
            «&nbsp;{quote}&nbsp;»
          </blockquote>
        </figure>
      )}
    </>
  );
}
