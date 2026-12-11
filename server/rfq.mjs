// Files stay in the restricted lead database until the operator scans and releases them.
export const rfqLimit = 2 * 1024 * 1024;
export const rfqEnabled = () => process.env.ENABLE_PRIVATE_RFQ === "true";
export function validateRfq(file) {
  if (!rfqEnabled() || !file || typeof file !== "object") throw Error("Private RFQ upload is unavailable.");
  const { name, base64 } = file;
  if (typeof name !== "string" || !/^[^/\\\x00-\x1f\x7f]{1,150}\.pdf$/i.test(name) ||
      typeof base64 !== "string" || base64.length > 4 * Math.ceil(rfqLimit / 3)) throw Error("Choose a PDF of up to 2 MB.");
  const bytes = Buffer.from(base64, "base64");
  if (!bytes.length || bytes.length > rfqLimit || bytes.toString("base64") !== base64 ||
      !bytes.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
      !bytes.subarray(-1024).includes("%%EOF")) throw Error("Choose a valid PDF of up to 2 MB.");
  return { name, base64 };
}
