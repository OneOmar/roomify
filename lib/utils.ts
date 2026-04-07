// ==============================
// Constants
// ==============================

// Storage key for hosting config
export const HOSTING_CONFIG_KEY = "roomify_hosting_config";

// Default domain suffix
export const HOSTING_DOMAIN_SUFFIX = ".puter.site";

// ==============================
// Helpers
// ==============================

// Generate unique hosting slug (roomify-xxxxx)
export const createHostingSlug = () =>
  `roomify-${crypto.randomUUID().slice(0, 12)}`;

// Check if a string is a hosted URL
export const isHostedUrl = (value: unknown): value is string =>
  typeof value === "string" && value.includes(HOSTING_DOMAIN_SUFFIX);

// Ensure subdomain has proper suffix
const normalizeHost = (subdomain: string) =>
  subdomain.endsWith(HOSTING_DOMAIN_SUFFIX)
    ? subdomain
    : `${subdomain}${HOSTING_DOMAIN_SUFFIX}`;

// Build full hosted URL
export const getHostedUrl = (
  hosting: { subdomain: string },
  filePath: string,
): string | null => {
  if (!hosting?.subdomain) return null;
  return `https://${normalizeHost(hosting.subdomain)}/${filePath}`;
};

// ==============================
// Image utils
// ==============================

// Extract file extension from content-type or URL
export const getImageExtension = (contentType: string, url: string): string => {
  const type = contentType.toLowerCase();

  // Try from MIME type
  const match = type.match(/image\/(png|jpe?g|webp|gif|svg\+xml|svg)/);
  if (match?.[1]) {
    const ext = match[1].replace("svg+xml", "svg");
    return ext === "jpeg" ? "jpg" : ext;
  }

  // Try from data URL
  const dataMatch = url.match(/^data:image\/([a-z0-9+.-]+);/i);
  if (dataMatch?.[1]) {
    return dataMatch[1].toLowerCase().replace("jpeg", "jpg");
  }

  // Try from file extension
  const extMatch = url.match(/\.([a-z0-9]+)(?:$|[?#])/i);
  return extMatch?.[1]?.toLowerCase() || "png";
};

// Convert base64 data URL → Blob
export const dataUrlToBlob = (
  dataUrl: string,
): { blob: Blob; contentType: string } | null => {
  try {
    const match = dataUrl.match(/^data:([^;]+)?(;base64)?,([\s\S]*)$/i);
    if (!match) return null;

    const [, contentType = "", base64Flag, data = ""] = match;

    const raw = base64Flag
      ? atob(data.replace(/\s/g, ""))
      : decodeURIComponent(data);

    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      bytes[i] = raw.charCodeAt(i);
    }

    return { blob: new Blob([bytes], { type: contentType }), contentType };
  } catch {
    return null;
  }
};

// Fetch image from URL → Blob
export const fetchBlobFromUrl = async (
  url: string,
): Promise<{ blob: Blob; contentType: string } | null> => {
  // Handle base64 directly
  if (url.startsWith("data:")) return dataUrlToBlob(url);

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();

    return {
      blob: await res.blob(),
      contentType: res.headers.get("content-type") || "",
    };
  } catch {
    return null;
  }
};

// Convert image URL → PNG Blob (via canvas)
export const imageUrlToPngBlob = async (url: string): Promise<Blob | null> => {
  if (typeof window === "undefined") return null;

  try {
    const img = new Image();
    img.crossOrigin = "anonymous";

    // Wait for image load
    const loaded = await new Promise<HTMLImageElement>((resolve, reject) => {
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

    const width = loaded.naturalWidth || loaded.width;
    const height = loaded.naturalHeight || loaded.height;
    if (!width || !height) return null;

    // Draw image on canvas
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(loaded, 0, 0, width, height);

    // Export as PNG
    return new Promise((resolve) =>
      canvas.toBlob((blob) => resolve(blob), "image/png"),
    );
  } catch {
    return null;
  }
};