/**
 * Backs up Maestro run folders (~/.maestro/tests/<timestamp>/) to a backup directory.
 *
 * Why: Maestro deletes run folders older than 14 days at the end of every run,
 * and the HTML reports are generated from those folders. Copying them keeps the
 * source data (commands.json, screenshots, logs) after Maestro purges them.
 *
 * Only folders missing from the backup are copied, so calling this is cheap and
 * safe to repeat. It never deletes anything and never throws.
 *
 * Env:
 *   MAESTRO_BACKUP=0          disable the backup
 *   MAESTRO_BACKUP_DIR=<dir>  where to copy (default: ~/maestro-runs-backup)
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULT_SOURCE_DIR = path.join(os.homedir(), '.maestro', 'tests');
const DEFAULT_BACKUP_DIR = path.join(os.homedir(), 'maestro-runs-backup');

function isEnabled(env = process.env) {
  return (env.MAESTRO_BACKUP || '').trim() !== '0';
}

function resolveBackupDir(env = process.env) {
  const configured = (env.MAESTRO_BACKUP_DIR || '').trim();
  if (!configured) return DEFAULT_BACKUP_DIR;
  return configured.startsWith('~')
    ? path.join(os.homedir(), configured.slice(1))
    : path.resolve(configured);
}

function listRunDirs(sourceDir) {
  if (!fs.existsSync(sourceDir)) return [];
  return fs
    .readdirSync(sourceDir)
    .filter((name) => fs.statSync(path.join(sourceDir, name)).isDirectory())
    .sort();
}

/**
 * Copies the run folders that are not in the backup yet.
 * @param {{ sourceDir?: string, backupDir?: string, label?: string }} [options]
 * @returns {{ copied: string[], total: number, backupDir: string } | null} null when disabled or on error
 */
function backupMaestroRuns(options = {}) {
  if (!isEnabled()) return null;

  const sourceDir = options.sourceDir || DEFAULT_SOURCE_DIR;
  const backupDir = options.backupDir || resolveBackupDir();
  const label = options.label ? ` (${options.label})` : '';

  try {
    const runs = listRunDirs(sourceDir);
    if (runs.length === 0) return { copied: [], total: 0, backupDir };

    fs.mkdirSync(backupDir, { recursive: true });
    const copied = [];
    for (const name of runs) {
      const target = path.join(backupDir, name);
      if (fs.existsSync(target)) continue;
      fs.cpSync(path.join(sourceDir, name), target, { recursive: true });
      copied.push(name);
    }

    const total = listRunDirs(backupDir).length;
    if (copied.length > 0) {
      console.log(
        `\n✔ Maestro backup${label}: ${copied.length} new run(s) copied to ${backupDir} (${total} in total)`
      );
      for (const name of copied) console.log(`    + ${name}`);
    } else {
      console.log(`\n✔ Maestro backup${label}: up to date in ${backupDir} (${total} run(s))`);
    }
    return { copied, total, backupDir };
  } catch (err) {
    console.warn(`\n⚠ Maestro backup${label} failed: ${err instanceof Error ? err.message : err}`);
    return null;
  }
}

module.exports = { backupMaestroRuns, resolveBackupDir };
