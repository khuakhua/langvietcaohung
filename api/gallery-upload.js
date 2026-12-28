export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }
  const { folder = "assets/gallery", items = [] } = req.body || {};
  return res.status(200).json({
    status: "ok",
    folder,
    received: Array.isArray(items) ? items.length : 0,
    note: "Static/localStorage staging active; connect S3/Blob/Drive webhook for permanent multi-device storage."
  });
}
