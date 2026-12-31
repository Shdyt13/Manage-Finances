export { db, DB_NAME, DB_VERSION, APP_VERSION } from './db';
export { ensureDatabaseInitialized } from './migrations';
export { transactionRepository, type TransactionQueryFilter } from './repositories/transaction.repository';
export { settingsRepository, DEFAULT_PERSISTED_SETTINGS } from './repositories/settings.repository';
export {
  securityRepository,
  DEFAULT_AUTO_LOCK,
  type StoredPinConfig,
  type StoredLockoutState,
  type StoredAutoLockConfig,
} from './repositories/security.repository';
export { backupRepository } from './repositories/backup.repository';
export type { PersistedSettings, BackupHistoryRecord } from './schema';
