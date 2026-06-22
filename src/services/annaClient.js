/*
 * AuditLoop — Anna SDK Client
 *
 * Abstracts interactions with the Anna AI platform runtime.
 * If the Anna SDK is not available (running standalone in dev/test),
 * we fall back to mock data so the UI remains fully functional.
 *
 * SDK docs: https://anna.partners/developers/apps/app-ui-sdk
 * API docs: https://anna.partners/developers/apps/app-ui-host-api
 */

// --- Mock data used as fallback when Anna SDK is unavailable or a call fails ---
const MOCK_RECEIPT_ITEMS = [
  { id: 1, description: 'Coffee & Bagel', amount: 12.5, category: 'Meals', status: 'pending' },
  { id: 2, description: 'Uber to Airport', amount: 45.0, category: 'Travel', status: 'pending' },
  { id: 3, description: 'Figma Annual License', amount: 144.0, category: 'Software', status: 'pending' },
];

/**
 * Attempt to connect to the Anna Runtime.
 * Returns the `anna` object if successful, or null if not in an Anna environment.
 */
let annaRuntime = null;
let sdkLoaded = false;

async function getAnnaRuntime() {
  if (annaRuntime) return annaRuntime;
  if (sdkLoaded) return null; // already tried and failed

  // We use a try-catch with a dynamic import that Vite won't pre-transform.
  // The SDK is served by the Anna host at runtime, not bundled with our app.
  try {
    // Dynamic import wrapped in a variable to avoid Vite's static analysis
    const sdkUrl = '/static/anna-apps/_sdk/latest/index.js';

    // Use Function constructor to create a dynamic import Vite can't statically analyze
    const { AnnaAppRuntime } = await new Function(
      'url',
      'return import(url)'
    )(sdkUrl);

    annaRuntime = await AnnaAppRuntime.connect();
    return annaRuntime;
  } catch (err) {
    // SDK unavailable — we're running outside the Anna platform (dev/build)
    console.info('[anna] SDK not available, using mock data. Reason:', err.message);
    sdkLoaded = true;
    return null;
  }
}

/**
 * Upload a file to the Anna host and receive a file reference.
 * Falls back to returning the mock items directly if SDK is unavailable.
 *
 * @param {File} file - The receipt image file
 * @returns {Promise<Array>} Array of extracted expense items
 */
export async function processReceiptImage(file) {
  const anna = await getAnnaRuntime();

  // --- If Anna SDK is unavailable, return mock data after a realistic delay ---
  if (!anna) {
    console.info('[anna] Using mock data for receipt processing');
    await new Promise((r) => setTimeout(r, 2000));
    return { items: MOCK_RECEIPT_ITEMS, source: 'mock' };
  }

  try {
    // Step 1: Upload the image to the host
    // Convert file to base64 for the inline upload API
    const bytesB64 = await fileToBase64(file);

    const uploadResult = await anna.upload.inline({
      bytes_b64: bytesB64,
      mime: file.type,
      purpose: 'receipt_scan',
      filename: file.name || 'receipt.jpg',
    });

    const { file_ref } = uploadResult;

    // Step 2: Invoke the receipt extraction Executa tool
    // This tool is defined in our anna-app's executa/ directory.
    // It receives the image reference, runs OCR + LLM extraction,
    // and returns structured JSON.
    const { result } = await anna.tools.invoke({
      tool_id: 'tool-auditloop-receipt-extractor',
      method: 'extract_receipt',
      args: { image_ref: file_ref },
      timeoutMs: 30_000, // 30s should be plenty for OCR + LLM
    });

    // The tool should return an object with an `items` array
    const items = Array.isArray(result) ? result : result?.items;

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new Error('Tool returned no items or invalid format');
    }

    return { items, source: 'anna' };
  } catch (err) {
    // If the tool call fails for any reason, fall back to mock data
    console.warn('[anna] Tool call failed, falling back to mock data:', err.message);
    await new Promise((r) => setTimeout(r, 500)); // small delay for UX continuity
    return { items: MOCK_RECEIPT_ITEMS, source: 'mock_fallback' };
  }
}

/**
 * Persist the current items state via Anna's storage API.
 * Falls back silently if SDK is unavailable.
 *
 * @param {Array} items - The expense items to persist
 */
export async function saveItemsState(items) {
  const anna = await getAnnaRuntime();
  if (!anna) return;

  try {
    await anna.storage.set({
      key: 'auditloop_items',
      value: items,
    });
    await anna.storage.set({
      key: 'auditloop_updated_at',
      value: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('[anna] Failed to save state:', err.message);
  }
}

/**
 * Load persisted items state from Anna's storage API.
 * Returns null if no saved state exists or if SDK is unavailable.
 *
 * @returns {Promise<Array|null>}
 */
export async function loadItemsState() {
  const anna = await getAnnaRuntime();
  if (!anna) return null;

  try {
    const { value } = await anna.storage.get({ key: 'auditloop_items' });
    if (value && Array.isArray(value) && value.length > 0) {
      console.info('[anna] Restored items from persistent state');
      return value;
    }
    return null;
  } catch {
    // Key not found is expected on first visit
    return null;
  }
}

/**
 * Wipe the persisted state from Anna storage.
 */
export async function clearItemsState() {
  const anna = await getAnnaRuntime();
  if (!anna) return;

  try {
    await anna.storage.delete({ key: 'auditloop_items' });
    await anna.storage.delete({ key: 'auditloop_updated_at' });
  } catch (err) {
    console.warn('[anna] Failed to clear state:', err.message);
  }
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

/**
 * Convert a File object to a base64-encoded data URI string.
 * Returns just the base64 payload (without the data: prefix).
 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // reader.result looks like "data:image/jpeg;base64,/9j/4AAQ..."
      // We need only the base64 part after the comma
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}