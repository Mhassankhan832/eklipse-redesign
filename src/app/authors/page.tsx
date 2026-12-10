import { staticMetadata, StaticPageView } from "../_static";

export const metadata = staticMetadata("authors");

export default function Page() {
  return <StaticPageView slug="authors" />;
}
