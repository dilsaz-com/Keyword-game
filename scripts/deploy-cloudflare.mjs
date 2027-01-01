#!/usr/bin/env node
// Deploys static files directly, without a Worker script or paid bindings.
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const deployment = {
  accountId: "d58f96341c4615ae8e65aa4517bec2b8",
  zoneId: "f909f762626f6dfadd6f2cd3cf2fdaf5",
  workerName: "keyword-adventure",
  hostname: "keyword.rnxyardim.com",
  compatibilityDate: "2026-12-17",
  assetsConfig: {
    html_handling: "auto-trailing-slash",
    not_found_handling: "single-page-application",
    run_worker_first: false,
  },
};

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

export async function collectAssets(directory) {
  const root = resolve(directory);
  const manifest = {};
  const files = {};
  const config = { ...deployment.assetsConfig };
  async function walk(folder) {
    for (const entry of (await readdir(folder, { withFileTypes: true })).sort(
      (a, b) => a.name.localeCompare(b.name),
    )) {
      const full = join(folder, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) {
        const data = await readFile(full);
        const path = "/" + relative(root, full).replaceAll("\\", "/");
        if (path === "/_headers" || path === "/_redirects") {
          config[path.slice(1)] = data.toString("utf8");
          continue;
        }
        if (data.length > 25 * 1024 * 1024)
          throw new Error(`${full} exceeds Cloudflare's 25 MiB asset limit`);
        const extension = extname(full);
        const base64 = data.toString("base64");
        const hash = createHash("sha256")
          .update(base64 + extension.slice(1))
          .digest("hex")
          .slice(0, 32);
        manifest[path] = { hash, size: data.length };
        files[hash] = {
          path,
          base64,
          mime: mimeTypes[extension] || "application/octet-stream",
        };
      }
    }
  }
  await walk(root);
  if (!manifest["/index.html"])
    throw new Error("Build output must include index.html");
  if (Object.keys(manifest).length > 20000)
    throw new Error("Build exceeds the Free plan asset count");
  return { manifest, files, config };
}

export async function ensureDomainRouteExclusion(request) {
  const path = `/zones/${deployment.zoneId}/workers/routes`;
  const pattern = `${deployment.hostname}/*`;
  const routes = (await request({ method: "GET", path })).result;
  if (!Array.isArray(routes)) throw new Error("Invalid Worker route response");
  const exact = routes.find((route) => route.pattern === pattern);
  if (exact) {
    if (exact.script != null)
      throw new Error(
        `Refusing to replace existing route ${pattern} -> ${exact.script}`,
      );
    return { pattern, created: false };
  }
  const hasWildcard = routes.some((route) => {
    if (route.script == null) return false;
    const host = route.pattern.replace(/^https?:\/\//, "").split("/")[0];
    if (!host.includes("*")) return false;
    const expression = host
      .split("*")
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join(".*");
    return new RegExp(`^${expression}$`, "i").test(deployment.hostname);
  });
  if (!hasWildcard) return { pattern, created: false, needed: false };
  // An exclusion lets the custom-domain origin serve static assets rather than
  // sending this hostname through an unrelated zone-wide wildcard Worker.
  await request({ method: "POST", path, body: { pattern, script: null } });
  return { pattern, created: true };
}

export async function deployAssets(
  bundle,
  request,
  { attachDomain = false } = {},
) {
  const base = `/accounts/${deployment.accountId}/workers`;
  const session = (
    await request({
      method: "POST",
      path: `${base}/scripts/${deployment.workerName}/assets-upload-session`,
      body: { manifest: bundle.manifest },
    })
  ).result;
  if (!session?.jwt || !Array.isArray(session.buckets))
    throw new Error("Invalid asset upload session");
  let completionJwt = session.buckets.length === 0 ? session.jwt : undefined;
  for (const bucket of session.buckets) {
    const form = new FormData();
    for (const hash of bucket) {
      const file = bundle.files[hash];
      if (!file) throw new Error(`Unknown requested asset hash ${hash}`);
      form.append(hash, new Blob([file.base64], { type: file.mime }), hash);
    }
    const response = await request({
      method: "POST",
      path: `${base}/assets/upload`,
      query: { base64: true },
      headers: { Authorization: `Bearer ${session.jwt}` },
      body: form,
    });
    if (response.result?.jwt) completionJwt = response.result.jwt;
  }
  if (!completionJwt)
    throw new Error("Asset upload did not return a completion token");
  const metadata = {
    assets: { jwt: completionJwt, config: bundle.config },
    compatibility_date: deployment.compatibilityDate,
  };
  const form = new FormData();
  form.append(
    "metadata",
    new Blob([JSON.stringify(metadata)], { type: "application/json" }),
  );
  const uploaded = await request({
    method: "PUT",
    path: `${base}/scripts/${deployment.workerName}`,
    body: form,
  });
  if (attachDomain) {
    await request({
      method: "PUT",
      path: `${base}/domains`,
      body: {
        hostname: deployment.hostname,
        service: deployment.workerName,
        zone_id: deployment.zoneId,
        enabled: true,
        previews_enabled: false,
      },
    });
    await ensureDomainRouteExclusion(request);
  }
  return {
    worker: deployment.workerName,
    hostname: deployment.hostname,
    assetCount: Object.keys(bundle.manifest).length,
    deploymentId: uploaded.result?.deployment_id,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const bundle = await collectAssets(join(root, "dist"));
  if (args.includes("--bundle")) return console.log(JSON.stringify(bundle));
  if (args.includes("--manifest"))
    return console.log(JSON.stringify(bundle.manifest));
  if (!args.includes("--deploy"))
    throw new Error(
      "Usage: node scripts/deploy-cloudflare.mjs --manifest | --bundle | --deploy [--attach-domain]",
    );
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token)
    throw new Error(
      "Set CLOUDFLARE_API_TOKEN with Workers Scripts Write and Workers Routes Write permissions, or use the connected Cloudflare plugin",
    );
  const request = async ({ method, path, query, headers = {}, body }) => {
    const url = new URL("https://api.cloudflare.com/client/v4" + path);
    for (const [key, value] of Object.entries(query || {}))
      url.searchParams.set(key, value);
    const form = body instanceof FormData;
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(!form && body ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body ? (form ? body : JSON.stringify(body)) : undefined,
    });
    const result = await response.json();
    if (!response.ok || !result.success)
      throw new Error(`${method} ${path}: ${JSON.stringify(result.errors)}`);
    return result;
  };
  console.log(
    JSON.stringify(
      await deployAssets(bundle, request, {
        attachDomain: args.includes("--attach-domain"),
      }),
    ),
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
