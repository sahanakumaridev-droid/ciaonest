/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === "development";

/**
 * Build a Next.js remote image pattern from an uploads/API origin URL.
 * @param {string} origin
 * @param {string} [pathname]
 */
function remotePatternFromOrigin(origin, pathname = "/uploads/**") {
  const url = new URL(origin);
  const pattern = {
    protocol: url.protocol.replace(":", ""),
    hostname: url.hostname,
    pathname,
  };
  if (url.port) pattern.port = url.port;
  return pattern;
}

/** @param {import('next').RemotePattern[]} patterns */
function addPattern(patterns, pattern) {
  const exists = patterns.some(
    (p) =>
      p.protocol === pattern.protocol
      && p.hostname === pattern.hostname
      && (p.port ?? "") === (pattern.port ?? "")
      && p.pathname === pattern.pathname,
  );
  if (!exists) patterns.push(pattern);
}

const uploadsOrigin =
  process.env.NEXT_PUBLIC_UPLOADS_BASE_URL
  ?? process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/api\/v1\/?$/, "")
  ?? (isDev ? "http://localhost:5000" : "https://api.ciaonest.com");

const remotePatterns = [
  {
    protocol: "https",
    hostname: "images.unsplash.com",
    pathname: "/**",
  },
];

if (uploadsOrigin) {
  try {
    addPattern(remotePatterns, remotePatternFromOrigin(uploadsOrigin));
  } catch {
    // ignore invalid env URL
  }
}

// Production API uploads (property images, reference media, etc.)
addPattern(remotePatterns, {
  protocol: "https",
  hostname: "api.ciaonest.com",
  pathname: "/uploads/**",
});

if (isDev) {
  addPattern(remotePatterns, {
    protocol: "http",
    hostname: "localhost",
    port: "5000",
    pathname: "/uploads/**",
  });
  addPattern(remotePatterns, {
    protocol: "http",
    hostname: "127.0.0.1",
    port: "5000",
    pathname: "/uploads/**",
  });
}

const nextConfig = {
  experimental: {
    externalDir: true,
  },
  images: {
    // Next.js 16 blocks optimizer fetches to loopback/private IPs (SSRF). Required for
    // local API uploads (http://localhost:5000/uploads/...) during development.
    dangerouslyAllowLocalIP: isDev,
    remotePatterns,
  },
};

export default nextConfig;
