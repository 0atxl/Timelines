import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  serverExternalPackages: ["pdf-parse"],
  // PDF.js loads its worker and native canvas at runtime, outside static tracing.
  outputFileTracingIncludes: {
    "/api/generate": [
      "./node_modules/@napi-rs/canvas/**/*",
      "./node_modules/@napi-rs/canvas-linux-*-gnu/**/*",
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
    ],
  },
  poweredByHeader: false,
};
export default config;
