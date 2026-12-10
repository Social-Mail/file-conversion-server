import path, { join, parse } from "path";
import BaseDiskCache from "@entity-access/server-pages/dist/cache/BaseDiskCache.js";
import FileSize from "./FileSize.js";
import { randomUUID } from "crypto";
import ensureDir from "./FileApi.js";
import { LocalFile } from "@entity-access/server-pages/dist/core/LocalFile.js";
import globalEnv from "../globalEnv.js";
import { Readable } from "stream";

const tmpdir = path.join("/fcs/cache", "t");

export const tempDiskCache = new BaseDiskCache({
    root: tmpdir,
    keepTTLSeconds: 4 * 60 * 60,
    minSize: FileSize.parse("20gb"),
    maxAge: 1
});

export const downloadFileToTemp = async (url: string) => {
    const u = new URL(url);
    console.log(JSON.stringify({
        downloading: url
    }));
    const { base } = parse(u.pathname);
    const input = tempDiskCache.createTempFile(base);
    const rs = await fetch(u);
    await input.writeAll(Readable.fromWeb(rs.body as any));
    return input;
}

const _dataFolder = new BaseDiskCache({
    root: globalEnv.jobsFolder,
    keepTTLSeconds: 4 * 60 * 60,
    minSize: FileSize.parse("20gb"),
    maxAge: 1
});

export class JobFolder {

    static create(prefix) {
        return JobFolder.from(prefix + "-" + randomUUID());
    }

    static from(id: string) {
        // @ts-expect-error private
        const folder = _dataFolder.root + "/" + id;
        ensureDir(folder);
        return new JobFolder(id, folder);
    }

    constructor(public id: string, private readonly folder: string) {
    }

    get(path: string) {
        const fp = join(this.folder, path);
        const { base } = parse(fp);
        return  new LocalFile(fp, base, void 0, () => void 0);
    }

}

