import { backup } from 'mongodb-backup';
import cron from 'node-cron';
import path from 'path';
import { logger } from './logger';
import { config } from '../config';

export class BackupService {
    private backupDir: string;

    constructor() {
        this.backupDir = path.join(__dirname, '../../../backups');
    }

    async createBackup() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(this.backupDir, `backup-${timestamp}`);

        return new Promise((resolve, reject) => {
            backup({
                uri: config.db.uri,
                root: backupPath,
                callback: (err: Error) => {
                    if (err) {
                        logger.error('Backup failed:', err);
                        reject(err);
                    } else {
                        logger.info(`Backup created at ${backupPath}`);
                        resolve(backupPath);
                    }
                }
            });
        });
    }

    scheduleBackups() {
        // Run backup daily at 2 AM
        cron.schedule('0 2 * * *', async () => {
            try {
                await this.createBackup();
            } catch (error) {
                logger.error('Scheduled backup failed:', error);
            }
        });
    }
}
