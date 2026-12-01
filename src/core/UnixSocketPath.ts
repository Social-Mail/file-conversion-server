import { existsSync, unlinkSync } from "node:fs";
import globalEnv from "../globalEnv.js";

export const UnixSocketPath = {

    deleteIfExists (path: any) {
        if(!path) {
            return;
        }
        if(/^\d+$/i.test(path)) {
            return;
        }
        if(existsSync(path)) {
            unlinkSync(path);
        }
    },

    clearSockets() {
        try {

            const port = globalEnv.port;
            if(typeof port === "number") {
                return;
            }

            if (existsSync(port)) {
                unlinkSync(port);
            }

        } catch (error) {
            console.error(error);            
        }
    }

}