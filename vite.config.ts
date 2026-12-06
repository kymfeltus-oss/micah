import { cpSync, existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";
import { defineConfig, type Plugin } from "vite";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";

const projectRoot = process.cwd();
const outputDirectory = resolve(projectRoot, "www");

const webpOptions = { quality: 92, effort: 5, smartSubsample: true } as const;
const jpegOptions = { quality: 92, mozjpeg: true, progressive: true } as const;

async function optimizeCopiedRasterAssets(
  sourceDirectory: string,
  outputDirectory: string,
): Promise<void> {
  for (const entry of await readdir(sourceDirectory, { withFileTypes: true })) {
    const sourcePath = resolve(sourceDirectory, entry.name);
    const outputPath = resolve(outputDirectory, entry.name);

    if (entry.isDirectory()) {
      await optimizeCopiedRasterAssets(sourcePath, outputPath);
      continue;
    }

    if (!entry.isFile() || !/\.(jpe?g|webp)$/i.test(entry.name)) {
      continue;
    }

    const original = await readFile(outputPath);
    const image = sharp(original);
    const metadata = await image.metadata();

    if ((metadata.pages ?? 1) > 1 || (metadata.orientation && metadata.orientation !== 1)) {
      continue;
    }

    const extension = entry.name.split(".").pop()?.toLowerCase();
    const optimized =
      extension === "webp"
        ? await image.webp(webpOptions).toBuffer()
        : await image.jpeg(jpegOptions).toBuffer();

    if (optimized.byteLength < original.byteLength) {
      await writeFile(outputPath, optimized);
    }
  }
}

function copyLegacyStaticFiles(): Plugin {
  const pathsToCopy = [
    "assets",
    "embeds",
    "styles.css",
    "tokens.css",
    "manifest.webmanifest",
    "robots.txt",
    "sitemap.xml",
    "icon-192x192.png",
    "icon-512x512.png",
    "apple-touch-icon.png",
  ];

  return {
    name: "copy-legacy-static-files",
    apply: "build",
    async closeBundle() {
      for (const relativePath of pathsToCopy) {
        const source = resolve(projectRoot, relativePath);
        if (existsSync(source)) {
          cpSync(source, resolve(outputDirectory, relativePath), { recursive: true });
        }
      }

      const sourceAssets = resolve(projectRoot, "assets");
      if (existsSync(sourceAssets)) {
        await optimizeCopiedRasterAssets(sourceAssets, resolve(outputDirectory, "assets"));
      }
    },
  };
}

export default defineConfig({
  base: "./",
  publicDir: false,
  appType: "spa",
  plugins: [
    ViteImageOptimizer({
      test: /\.(jpe?g|webp)$/i,
      includePublic: false,
      jpeg: jpegOptions,
      jpg: jpegOptions,
      webp: webpOptions,
      logStats: true,
    }),
    copyLegacyStaticFiles(),
  ],
  resolve: {
    alias: {
      "@": resolve(projectRoot, "src"),
    },
  },
  build: {
    outDir: "www",
    emptyOutDir: true,
    assetsDir: "assets/build",
  },
});
