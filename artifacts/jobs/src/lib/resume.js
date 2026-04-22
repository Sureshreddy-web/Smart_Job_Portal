const KEY = "jobportal:resume";
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export function getResume() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

export function saveResume(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file selected."));
    if (file.size > MAX_BYTES) {
      return reject(new Error("File too large. Maximum size is 2 MB."));
    }
    const reader = new FileReader();
    reader.onload = () => {
      const payload = {
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        dataUrl: reader.result,
        uploadedAt: new Date().toISOString(),
      };
      localStorage.setItem(KEY, JSON.stringify(payload));
      resolve(payload);
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

export function removeResume() {
  localStorage.removeItem(KEY);
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
