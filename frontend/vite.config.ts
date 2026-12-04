import { defineConfig, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";
import * as sass from "sass";
import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

function postcssScss(isBuild: boolean): Plugin {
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

                // 개발 환경: CSS 원본 가독성 유지
                // 운영 환경: CSS 압축
                style: isBuild ? "compressed" : "expanded",

                // 개발 환경에서만 소스맵 생성
                sourceMap: !isBuild,

                // 개발 환경에서만 원본 소스 포함
                sourceMapIncludeSources: !isBuild,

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
                    this.addWatchFile(fileURLToPath(url));
                }
            }

            // Sass 소스맵을 Vite 호환 형식으로 변환
            const sourceMap =
                !isBuild && result.sourceMap
                    ? {
                          ...result.sourceMap,
                          version: Number(result.sourceMap.version),
                      }
                    : null;

            // 변환 결과 반환
            return {
                code: result.css,
                map: sourceMap,
            };
        },
    };
}

/**
 * 운영 빌드 시 CSS를 HTML의 style 태그 내부에 삽입
 */
function inlineCss(): Plugin {
    return {
        name: "inline-css",

        // 운영 빌드에서만 실행
        apply: "build",
        enforce: "post",
        generateBundle: {
            order: "post",
            handler(_, bundle) {
                // 빌드된 CSS 파일 검색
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

                    // head 내부에 압축된 CSS 삽입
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
 * Vite 환경별 설정
 */
export default defineConfig(({ command }) => {
    const isBuild = command === "build";

    return {
        plugins: [tailwindcss(), postcssScss(isBuild), inlineCss()],
        resolve: {
            alias: {
                "@": fileURLToPath(new URL(".", import.meta.url)),
            },
        },
        css: {
            devSourcemap: !isBuild,
        },
        server: {
            host: "127.0.0.1",
            port: 5173,
            strictPort: true,
            proxy: {
                "/api": {
                    target: "http://127.0.0.1:8000",
                    changeOrigin: true,
                    ws: true,
                    rewrite: (path) => path.replace(/^\/api(?=\/|$)/, ""),
                },
            },
        },
        build: {
            outDir: "dist",
            cssCodeSplit: false,
            cssMinify: true,
            minify: true,
            sourcemap: false,
            rolldownOptions: {
                onwarn(warning, warn) {
                    if (warning.code === "MODULE_LEVEL_DIRECTIVE") {
                        return;
                    }

                    warn(warning);
                },
            },
        },
    };
});
