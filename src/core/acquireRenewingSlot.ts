import FileLock from "@entity-access/server-pages/dist/core/FileLock.js";

import { maxParallelism } from "./maxParallelism.js";
import { availableParallelism } from "node:os";

export default function acquireRenewingSlot(name, s = maxParallelism) {
    return FileLock.lockSlot(name, Math.min(s, availableParallelism()));
}