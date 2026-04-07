import puter from "@heyputer/puter.js";
import {
  createHostingSlug,
  fetchBlobFromUrl, getHostedUrl,
  getImageExtension,
  HOSTING_CONFIG_KEY,
  imageUrlToPngBlob,
  isHostedUrl
} from "./utils";

// Get an existing hosting config or create a new one
export const getOrCreateHostingConfig = async (): Promise<HostingConfig | null> => {
  try {
    // Try to get existing config from storage
    const config = (await puter.kv.get(HOSTING_CONFIG_KEY)) as HostingConfig | null;

    if (config?.subdomain) {
      return { subdomain: config.subdomain };
    }

    // Create a new subdomain
    const subdomain = createHostingSlug();
    const created = await puter.hosting.create(subdomain, "");

    const newConfig = { subdomain: created.subdomain };

    // Save config for future use
    await puter.kv.set(HOSTING_CONFIG_KEY, newConfig);

    return newConfig;
  } catch (error) {
    console.error("Hosting setup failed:", error);
    return null;
  }
};

export const uploadImageToHosting = async ({
                                             hosting,
                                             url,
                                             projectId,
                                             label,
                                           }: StoreHostedImageParams): Promise<HostedAsset | null> => {
  // Validate input
  if (!hosting?.subdomain || !url) return null;

  // Skip if already hosted
  if (isHostedUrl(url)) return { url };

  try {
    // Get image as Blob (special case for rendered images → force PNG)
    const resolved =
      label === "rendered"
        ? await imageUrlToPngBlob(url).then((blob) =>
          blob ? { blob, contentType: "image/png" } : null,
        )
        : await fetchBlobFromUrl(url);

    if (!resolved) return null;

    const { blob, contentType } = resolved;

    // Determine file extension
    const ext = getImageExtension(contentType || blob.type || "", url);

    // Build file path
    const dir = `projects/${projectId}`;
    const fileName = `${label}.${ext}`;
    const filePath = `${dir}/${fileName}`;

    // Create file object for upload
    const file = new File([blob], fileName, { type: contentType });

    // Ensure directory exists + upload file
    await puter.fs.mkdir(dir, { createMissingParents: true });
    await puter.fs.write(filePath, file);

    // Generate public URL
    const hostedUrl = getHostedUrl(hosting, filePath);

    return hostedUrl ? { url: hostedUrl } : null;
  } catch (error) {
    console.warn("Image upload failed:", error);
    return null;
  }
};