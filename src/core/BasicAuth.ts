import { ServiceProvider } from "@entity-access/entity-access/dist/di/di.js";
import { SessionUser } from "@entity-access/server-pages/dist/core/SessionUser.js";
import Page from "@entity-access/server-pages/dist/Page.js";
import { prepareSymbol } from "@entity-access/server-pages/dist/decorators/Prepare.js";
import { StatusResult } from "@entity-access/server-pages/dist/Content.js";
import globalEnv from "../globalEnv.js";

const setValue = (page, name, value) => {
    const v = { value, writable: true, enumerable: true };
    Object.defineProperty(page, name, v);
    Object.defineProperty(page.request, name, v);
};

function BasicAuth() {

    if(!globalEnv.auth.basic?.username) {
        return () => {};
    }

    const { username, password } = globalEnv.auth.basic;

    const target = Page.prototype;

    const prepare = (target[prepareSymbol] ??= []);

    prepare.push(async (page: Page) => {
        const sessionUser = ServiceProvider.resolve(page, SessionUser);
        await sessionUser.authorize();
        const { authorization } = page.headers

        if(/^basic/i.test(authorization)) {
            // Extract and decode the Base64 "username:password" string
            const base64Credentials = authorization.slice(6);
            const decoded = Buffer.from(base64Credentials, 'base64').toString('utf8');
            
            // Split on the first colon (passwords can contain colons)
            const colonIndex = decoded.indexOf(':');
            if (colonIndex === -1) return false;

            const providedUser = decoded.slice(0, colonIndex);
            const providedPass = decoded.slice(colonIndex + 1);

            if(providedUser  === username && providedPass === password) {
                setValue(page, "sessionUser", sessionUser);
                return;
            }
        }

        return new StatusResult(401, {
            "www-authenticate": `Basic realm="Protected Area"`
        });
    });
}

BasicAuth();