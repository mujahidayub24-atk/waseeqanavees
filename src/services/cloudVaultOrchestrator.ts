import { auth } from '../firebase';
import type { User } from '../types';
import { FirebaseSync } from './firebaseSync';
import { PersistentVault } from './persistentVault';
import { isAdminAccount, StorageService } from './storage';

export async function runFullCloudBackupNow(localUser: User): Promise<{
  ok: boolean;
  syncedDocs: number;
  syncedClients: number;
  syncedShards: number;
  syncedAt: string;
  error?: string;
}> {
  const isAdmin = isAdminAccount(localUser);
  const documents = isAdmin
    ? StorageService.getAllDocumentsForAdmin()
    : StorageService.getVendorDocuments(localUser.id);
  const clients = isAdmin
    ? StorageService.getRawAllClients()
    : StorageService.getClientsForUser(localUser, { includeArchived: true });
  const shards = StorageService.exportWorkspaceShardsForCloud(localUser);

  const portalConfigs = isAdmin
    ? [
        { configKey: 'settings' as const, data: StorageService.getSettings() },
        { configKey: 'packages' as const, data: StorageService.getPackages() },
        { configKey: 'categories' as const, data: StorageService.getCategories() },
        { configKey: 'subcategories' as const, data: StorageService.getSubcategories() },
        { configKey: 'templates' as const, data: StorageService.getRawStoredLegalTemplates() },
        { configKey: 'prebuilt_forms' as const, data: StorageService.getPreBuiltForms() },
        { configKey: 'banners' as const, data: StorageService.getBanners() },
        { configKey: 'links' as const, data: StorageService.getImportantLinks() },
      ]
    : undefined;

  const res = await FirebaseSync.syncAllLocalToCloud({
    localUser,
    isAdmin,
    documents,
    clients,
    shards,
    portalConfigs,
  });

  if (res.ok) {
    StorageService.saveDataProtectionPrefs({
      last_cloud_sync_at: res.syncedAt,
      last_cloud_sync_by: auth.currentUser?.email || localUser.email,
      last_cloud_sync_counts: {
        documents: res.syncedDocs,
        clients: res.syncedClients,
        shards: res.syncedShards,
      },
    });
    await PersistentVault.mirrorAllFromLocalStorage().catch(() => {});
  }

  return res;
}

export async function restoreAndMergeFromCloudNow(localUser: User): Promise<{
  ok: boolean;
  mergedSections: number;
  mergedRecords: number;
  error?: string;
}> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) {
    return {
      ok: false,
      mergedSections: 0,
      mergedRecords: 0,
      error: 'GOOGLE_AUTH_REQUIRED',
    };
  }
  const isAdmin = isAdminAccount(localUser);
  try {
    const publicConfigs = await FirebaseSync.fetchPublicPortalConfig();
    publicConfigs.forEach(({ configKey, payload }) => {
      StorageService.mergeCloudPortalConfig(configKey, payload);
    });

    const shards = await FirebaseSync.pullWorkspaceVaults(isAdmin);
    const mergeRes = StorageService.mergeWorkspaceShardsFromCloud(shards, localUser);
    await PersistentVault.mirrorAllFromLocalStorage().catch(() => {});

    return {
      ok: true,
      mergedSections: mergeRes.mergedSections + publicConfigs.length,
      mergedRecords: mergeRes.mergedRecords,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      mergedSections: 0,
      mergedRecords: 0,
      error: err instanceof Error ? err.message : 'Failed to pull cloud vault.',
    };
  }
}

export function scheduleBackgroundAutoVaultSync(getCurrentUser: () => User | null): void {
  const prefs = StorageService.getDataProtectionPrefs();
  if (!prefs.auto_cloud_sync_enabled) return;
  const user = getCurrentUser();
  if (!user) return;
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;

  FirebaseSync.scheduleAutoVaultSync(async () => {
    if (!auth.currentUser || !auth.currentUser.emailVerified) return;
    const latestUser = getCurrentUser();
    if (!latestUser) return;
    const latestPrefs = StorageService.getDataProtectionPrefs();
    if (!latestPrefs.auto_cloud_sync_enabled) return;
    const isAdmin = isAdminAccount(latestUser);
    const shards = StorageService.exportWorkspaceShardsForCloud(latestUser);
    await FirebaseSync.syncWorkspaceVaults(shards, latestUser.full_name).catch(() => {});
    StorageService.saveDataProtectionPrefs({
      last_cloud_sync_at: new Date().toISOString(),
      last_cloud_sync_by: auth.currentUser?.email || latestUser.email,
      last_cloud_sync_counts: {
        documents: isAdmin
          ? StorageService.getAllDocumentsForAdmin().length
          : StorageService.getVendorDocuments(latestUser.id).length,
        clients: isAdmin
          ? StorageService.getRawAllClients().length
          : StorageService.getClientsForUser(latestUser, { includeArchived: true }).length,
        shards: shards.length,
      },
    });
  }, 3000);
}
