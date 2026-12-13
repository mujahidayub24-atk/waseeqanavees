import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let resolvedDirCache: { dir: string; mode: 'custom_env' | 'workspace_data' | 'tmpdir' } | null = null;

export function resolvePortalDataDir(): {
  dir: string;
  mode: 'custom_env' | 'workspace_data' | 'tmpdir';
} {
  if (resolvedDirCache) return resolvedDirCache;

  const envDir = (process.env.PORTAL_DATA_DIR || '').trim();
  if (envDir) {
    try {
      fs.mkdirSync(envDir, { recursive: true });
      fs.accessSync(envDir, fs.constants.W_OK);
      resolvedDirCache = { dir: envDir, mode: 'custom_env' };
      return resolvedDirCache;
    } catch {
      // Fall through to workspace .data directory
    }
  }

  const workspaceDataDir = path.join(process.cwd(), '.data');
  try {
    fs.mkdirSync(workspaceDataDir, { recursive: true });
    fs.accessSync(workspaceDataDir, fs.constants.W_OK);
    resolvedDirCache = { dir: workspaceDataDir, mode: 'workspace_data' };
    return resolvedDirCache;
  } catch {
    // Container filesystem may be read-only outside /tmp
  }

  const tmpDir = path.join(os.tmpdir(), 'deedwriter-portal-data');
  try {
    fs.mkdirSync(tmpDir, { recursive: true });
  } catch {
    // ignore if os.tmpdir() root must be used directly
  }
  resolvedDirCache = { dir: fs.existsSync(tmpDir) ? tmpDir : os.tmpdir(), mode: 'tmpdir' };
  return resolvedDirCache;
}

export function resolvePortalDataPath(filename: string): string {
  const safeName = path.basename(filename);
  const { dir } = resolvePortalDataDir();
  return path.join(dir, safeName);
}
