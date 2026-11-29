declare module "*.md" {
  import type { MDXContent } from "mdx/types";

  const content: MDXContent;
  export const editorial: import("@/data/content-taxonomy").ContentClassification;
  export default content;
}
