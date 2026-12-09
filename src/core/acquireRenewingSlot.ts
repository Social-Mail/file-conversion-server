import { availableParallelism } from "node:os";

import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { maxParallelism } from "./maxParallelism.js";

const DEFAULT_LOCK_DIR = os.tmpdir();
const DEFAULT_TTL_MS = 30_000;
const DEFAULT_RENEW_MS = 3_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function sanitizeName(name) {
  if (!name || typeof name !== 'string') {
    throw new Error('Lock name must be a non-empty string');
  }
  return name.replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function isLockExpired(lockPath, ttlMs) {
  try {
    const stat = await fs.stat(lockPath);
    return Date.now() - stat.mtimeMs > ttlMs;
  } catch {
    return false;
  }
}

export default async function acquireRenewingSlot(name, maxSlots = maxParallelism, options = {} as any) {
  const safeName = sanitizeName(name);
  const effectiveMaxSlots = Math.min(maxSlots, availableParallelism());

  const {
    lockDir = DEFAULT_LOCK_DIR,
    ttlMs = DEFAULT_TTL_MS,
    renewIntervalMs = DEFAULT_RENEW_MS,
    acquireTimeoutMs = Infinity,
  } = options;

  const deadline = Date.now() + acquireTimeoutMs;

  while (true) {
    for (let i = 0; i < effectiveMaxSlots; i++) {
      const lockPath = path.join(lockDir, `${safeName}-slot-${i}.lock`);
      try {
        const fileHandle = await fs.open(lockPath, 'wx');
        const token = crypto.randomUUID();
        const payload = JSON.stringify({ name: safeName, slot: i, pid: process.pid, token });

        await fileHandle.writeFile(payload);
        await fileHandle.close();

        let released = false;

        const timer = setInterval(async () => {
          try {
            const raw = await fs.readFile(lockPath, 'utf8');
            const data = JSON.parse(raw);
            if (data.token === token) {
              const now = new Date();
              await fs.utimes(lockPath, now, now);
            } else {
              clearInterval(timer);
            }
          } catch {
            clearInterval(timer);
          }
        }, renewIntervalMs);

        timer.unref();

        const release = async () => {
          if (released) return;
          released = true;
          clearInterval(timer);

          const raw = await fs.readFile(lockPath, 'utf8');
          const data = JSON.parse(raw);
          if (data.token === token) {
            await fs.unlink(lockPath);
          }
        };

        return {
          name: safeName,
          slot: i,
          maxSlots: effectiveMaxSlots,
          [Symbol.dispose]() {
            release().catch((err) => {
              if (err.code !== 'ENOENT') {
                console.error(`[lock:${safeName}:${i}] Failed to release lock:`, err);
              }
            });
          },
        };
      } catch (err) {
        if (err.code !== 'EEXIST') throw err;

        if (await isLockExpired(lockPath, ttlMs)) {
          await fs.unlink(lockPath).catch(() => {});
          i--;
        }
      }
    }

    if (Date.now() >= deadline) {
      const err = new Error(
        `Timed out acquiring slot for "${safeName}" (maxSlots: ${effectiveMaxSlots})`
      );
      (err as any).code = 'ELOCKTIMEOUT';
      throw err;
    }

    const jitter = Math.floor(Math.random() * 100);
    await sleep(100 + jitter);
  }
}
