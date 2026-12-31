import Dexie, { type Table } from 'dexie';
import {
  DB_STORES_V1,
  type BackupHistoryRecord,
  type MetadataRecord,
  type SecurityRecord,
  type SettingRecord,
  type TransactionRecord,
} from './schema';

export const DB_NAME = 'manage_finances_db';
export const DB_VERSION = 1;
export const APP_VERSION = '1.0.0';

export class ManageFinancesDB extends Dexie {
  transactions!: Table<TransactionRecord, string>;
  settings!: Table<SettingRecord, string>;
  security!: Table<SecurityRecord, string>;
  backup_history!: Table<BackupHistoryRecord, string>;
  metadata!: Table<MetadataRecord, string>;

  constructor() {
    super(DB_NAME);
    this.version(DB_VERSION).stores(DB_STORES_V1);
  }
}

export const db = new ManageFinancesDB();
