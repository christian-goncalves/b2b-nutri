import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import path from "node:path";
import { fileURLToPath } from "node:url";

const withMDX = createMDX({ extension: /\.mdx?$/, options: { format: "mdx" } });
const appRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  async redirects() {
    return [
      { source: "/biblioteca/micronutrientes", destination: "/biblioteca/nutrientes-e-metabolismo", permanent: true },
      { source: "/biblioteca/suplementacao", destination: "/biblioteca/suplementacao-nutricional", permanent: true },
      { source: "/biblioteca/pratica-clinica", destination: "/biblioteca/pratica-e-raciocinio-clinico", permanent: true },
    ];
  },
  turbopack: {
    root: path.resolve(appRoot, ".."),
  },
};

export default withMDX(nextConfig);
