import { defineConfig, type Plugin } from "vite";
import * as sass from "sass";
import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * .postcss 확장자에 SCSS 문법 적용
 */
function postcssScss(): Plugin {
    return {
        name: "postcss-scss",

        enforce: "pre",

        async transform(code, id) {
            // .postcss 파일만 처리
            const filename = id.split("?")[0];

            if (!filename.endsWith(".postcss")) {
                return null;
            }

            // SCSS 컴파일
            const result = await sass.compileStringAsync(code, {
                syntax: "scss",

                url: pathToFileURL(filename),

                loadPaths: [dirname(filename)],

                style: "expanded",

                // .postcss 파일을 SCSS 모듈로 불러오기
                importers: [
                    {
                        canonicalize(url, context) {
                            if (!url.endsWith(".postcss")) {
                                return null;
                            }

                            const base = context.containingUrl ?? pathToFileURL(filename);

                            return new URL(url, base);
                        },

                        async load(url) {
                            return {
                                contents: await readFile(url, "utf-8"),
                                syntax: "scss",
                            };
                        },
                    },
                ],
            });

            // SCSS 의존 파일 변경 감지
            for (const url of result.loadedUrls) {
                if (url.protocol === "file:") {
                    this.addWatchFile(decodeURIComponent(url.pathname).replace(/^\/([A-Za-z]:)/, "$1"));
                }
            }

            return {
                code: result.css,
                map: null,
            };
        },
    };
}

/**
 * 빌드된 CSS를 HTML의 style 태그 내부에 삽입
 */
function inlineCss(): Plugin {
    return {
        name: "inline-css",

        apply: "build",

        enforce: "post",

        generateBundle: {
            order: "post",

            handler(_, bundle) {
                const cssFiles = Object.entries(bundle).filter(
                    ([filename, asset]) => filename.endsWith(".css") && asset.type === "asset"
                );

                if (!cssFiles.length) {
                    return;
                }

                // CSS 코드 통합
                const css = cssFiles
                    .map(([, asset]) => (asset.type === "asset" ? String(asset.source) : ""))
                    .join("\n");

                // HTML 파일 처리
                for (const asset of Object.values(bundle)) {
                    if (asset.type !== "asset" || !asset.fileName.endsWith(".html")) {
                        continue;
                    }

                    let html = String(asset.source);

                    // 기존 CSS link 태그 제거
                    html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi, "");

                    // head 내부에 CSS 삽입
                    html = html.replace("</head>", () => `<style>${css}</style>\n</head>`);

                    asset.source = html;
                }

                // 별도의 CSS 파일 제거
                for (const [filename] of cssFiles) {
                    delete bundle[filename];
                }
            },
        },
    };
}

/**
 * Vite 설정
 */
export default defineConfig({
    plugins: [postcssScss(), inlineCss()],

    server: {
        host: "127.0.0.1",

        port: 5173,

        strictPort: true,
    },

    build: {
        outDir: "dist",

        // CSS 단일 파일로 통합
        cssCodeSplit: false,

        // CSS 압축
        cssMinify: true,

        // JavaScript 압축
        minify: true,

        // 원본 소스맵 생성 방지
        sourcemap: false,
    },
});
