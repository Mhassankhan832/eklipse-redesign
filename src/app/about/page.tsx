import { staticMetadata, StaticPageView } from "../_static";

export const metadata = staticMetadata("about");

export default function Page() {
  return <StaticPageView slug="about" />;
}
