import type { OutgoingHttpHeaders } from "node:http";
import { fileURLToPath, URL } from "node:url";
import { gzipSync } from "node:zlib";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, type Plugin } from "vite";

const COMPRESSIBLE =
  /^(text\/|application\/(javascript|json|xml|wasm)|image\/svg\+xml)/i;
const BINARY_FILE =
  /\.(webp|png|jpe?g|gif|ico|woff2?|ttf|otf|mp4|webm|pdf|zip)$/i;

function lowerCaseKeys(headers: OutgoingHttpHeaders): OutgoingHttpHeaders {
  const result: OutgoingHttpHeaders = {};
  for (const [key, value] of Object.entries(headers)) {
    result[key.toLowerCase()] = value;
  }
  return result;
}

function toBuffer(chunk: unknown, encoding?: unknown): Buffer | null {
  if (typeof chunk === "string") {
    return Buffer.from(
      chunk,
      typeof encoding === "string" ? (encoding as BufferEncoding) : "utf8",
    );
  }
  if (Buffer.isBuffer(chunk)) return chunk;
  if (chunk instanceof Uint8Array) return Buffer.from(chunk);
  return null;
}

/**
 * Gzips text responses from the dev server (HTML, CSS, JS, JSON, SVG)
 * when the request accepts gzip, so Network shows Content-Encoding: gzip.
 */
function gzipDevPlugin(): Plugin {
  return {
    name: "gzip-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const accept = String(req.headers["accept-encoding"] ?? "");
        const path = (req.url ?? "").split("?")[0];
        if (
          req.method === "HEAD" ||
          !/\bgzip\b/.test(accept) ||
          BINARY_FILE.test(path)
        ) {
          next();
          return;
        }

        const chunks: Buffer[] = [];
        const end = res.end.bind(res);
        const writeHead = res.writeHead.bind(res);
        let capturedStatus: number | null = null;
        let capturedMessage: string | undefined;
        let capturedHeaders: OutgoingHttpHeaders = {};

        res.writeHead = ((
          code: number,
          messageOrHeaders?: string | OutgoingHttpHeaders,
          maybeHeaders?: OutgoingHttpHeaders,
        ) => {
          capturedStatus = code;
          if (typeof messageOrHeaders === "string") {
            capturedMessage = messageOrHeaders;
            capturedHeaders = lowerCaseKeys(maybeHeaders ?? {});
          } else if (messageOrHeaders) {
            capturedHeaders = lowerCaseKeys(messageOrHeaders);
          }
          return res;
        }) as typeof res.writeHead;

        res.write = ((
          chunk: unknown,
          encoding?: unknown,
          callback?: unknown,
        ) => {
          const buffer = toBuffer(chunk, encoding);
          if (buffer) chunks.push(buffer);
          if (typeof encoding === "function") {
            (encoding as () => void)();
          } else if (typeof callback === "function") {
            callback();
          }
          return true;
        }) as typeof res.write;

        res.end = ((
          chunk?: unknown,
          encoding?: unknown,
          callback?: unknown,
        ) => {
          let done: (() => void) | undefined;
          if (typeof chunk === "function") {
            done = chunk as () => void;
            chunk = undefined;
          } else if (typeof encoding === "function") {
            done = encoding as () => void;
            encoding = undefined;
          } else if (typeof callback === "function") {
            done = callback as () => void;
          }

          const tail = toBuffer(chunk, encoding);
          if (tail) chunks.push(tail);
          let body = Buffer.concat(chunks);
          const headers: OutgoingHttpHeaders = {
            ...res.getHeaders(),
            ...capturedHeaders,
          };
          const contentType = String(headers["content-type"] ?? "");
          const alreadyEncoded = headers["content-encoding"] !== undefined;

          if (
            COMPRESSIBLE.test(contentType) &&
            !alreadyEncoded &&
            body.length > 0
          ) {
            body = gzipSync(body, { level: 6 });
            headers["content-encoding"] = "gzip";
            headers["content-length"] = String(body.length);
            const vary = String(headers.vary ?? "");
            if (!/\baccept-encoding\b/i.test(vary)) {
              headers.vary = vary
                ? `${vary}, Accept-Encoding`
                : "Accept-Encoding";
            }
          }

          if (res.headersSent) {
            if (done) end(body, done);
            else end(body);
            return res;
          }

          const status = capturedStatus ?? res.statusCode;
          if (capturedMessage !== undefined) {
            writeHead(status, capturedMessage, headers);
          } else {
            writeHead(status, headers);
          }
          if (done) end(body, done);
          else end(body);
          return res;
        }) as typeof res.end;

        next();
      });
    },
  };
}

/**
 * Removes comments and collapses whitespace in index.html.
 * Script, style, pre and textarea blocks stay untouched.
 */
function minifyHtml(html: string): string {
  const blocks: string[] = [];
  const masked = html.replace(
    /<(script|style|pre|textarea)\b[\s\S]*?<\/\1>/gi,
    (block) => {
      blocks.push(block);
      return `@@HTML_BLOCK_${blocks.length - 1}@@`;
    },
  );

  return masked
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .replace(/>\s+</g, "><")
    .replace(
      /@@HTML_BLOCK_(\d+)@@/g,
      (_, index: string) => blocks[Number(index)],
    )
    .trim();
}

function htmlMinifyPlugin(): Plugin {
  return {
    name: "html-minify",
    transformIndexHtml: {
      order: "post",
      handler: (html) => minifyHtml(html),
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  devtools: { enabled: false },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    gzipDevPlugin(),
    htmlMinifyPlugin(),
  ],
  build: {
    minify: "oxc",
    cssMinify: true,
  },
});
