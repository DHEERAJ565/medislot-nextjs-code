import fs from 'fs';
import path from 'path';

export function getReportsDir() {
  const reportsDir = path.join(process.cwd(), 'uploads', 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  return reportsDir;
}

export function resolveReportFilePath(fileName) {
  const primaryPath = path.join(getReportsDir(), fileName);
  if (fs.existsSync(primaryPath)) {
    return primaryPath;
  }

  const legacyPath = path.join(process.cwd(), 'server', 'uploads', 'reports', fileName);
  if (fs.existsSync(legacyPath)) {
    return legacyPath;
  }

  return primaryPath;
}

export function buildSafeReportFilename(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  const cleanBase = path
    .basename(originalName || 'report.pdf', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_');
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `report-${cleanBase}-${uniqueSuffix}${ext}`;
}
