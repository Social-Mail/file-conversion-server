/* eslint-disable no-bitwise */

import sharp, { Sharp } from "sharp";
import { readFile, unlink } from "fs/promises";
import { tempDiskCache } from "../../../../core/tempDiskCache.js";
import { spawnPromise } from "../../../../core/spawnPromise.js";

export default async function (file: { path: string }, ...args: any[]): Promise<Sharp> {

    const size = {
        failOnError: false,
    } as any;

    try {

        const input = file.path;
        // const url = new URL(`http://${globalEnv.removeBg.rembg.host}:${globalEnv.removeBg.rembg.port}/api/remove`);

        // const body = new FormData();
        // const params = url.searchParams;

        const pa = [
            "i"
        ];

        let m = "u2net_human_seg";

        for(let i=0;i<args.length;i+=2) {
            const key = args[i];
            if(!key) {
                break;
            }
            let v = args[i+1];
            if (v.startsWith('"')) {
                v = JSON.parse(v);
            }
            switch(key) {
                case "height":
                    size.fit = "cover";
                    size.height = Number(v);
                    break;
                case "model":
                    // pa.push("m", v);
                    m = v;
                    break;
                default:
                    pa.push(key, v);
                    break;
            }
        }
        
        pa.push("-m", m);

        let buffer = await readFile(input);

        if (size.fit) {
            await unlink(input);
            await sharp(buffer)
                .resize(size)
                .toFormat("jpeg")
                .toFile(input);
        }

        await using output = tempDiskCache.createTempFile("output.png");
        pa.push(input, output.path);
        // const { base: fileName } = parse(file.path);

        // body.append("file", new File([ buffer], fileName ))

        // const r = await fetch(url, {
        //     method: "POST",
        //     body
        // });

        // const output = await r.arrayBuffer();

        await spawnPromise("/opt/venv/bin/rembg", pa, { logCommand: true, logData: true, logError: true });

        buffer = await output.readAsBuffer();
        return await sharp(buffer);
    } catch (e) {
        console.log(e.stack ?? e);
        const err = `${JSON.stringify(size)}\n${e.stack ? e.stack : e}`;
        throw new Error(err);
    }
}