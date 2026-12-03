import Content from "@entity-access/server-pages/dist/Content.js";
import Page from "@entity-access/server-pages/dist/Page.js";
import HtmlDocument from "@entity-access/server-pages/dist/html/HtmlDocument.js";
import WebAtomsLogo from "@entity-access/server-pages/dist/html/WebAtomsLogo.js";
import XNode from "@entity-access/server-pages/dist/html/XNode.js";

export default class extends Page {

    run() {
        return Content.html(<HtmlDocument>
            <head>
                <meta charset="utf-8"/>
                <meta name="viewport" content="width=device-width, shrink-to-fit=YES, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
            </head>
            <body>
                <WebAtomsLogo/>
                <details>
                    <summary>Convert</summary>
                    <section>
                        <form action="/convert/avif(200)/output.avif" method="get" target="_blank">
                            <fieldset>
                                <legend>Avif</legend>
                                <input name="sourceUrl" value="https://github.com/Social-Mail/file-conversion-server/raw/refs/heads/main/test/samples/sample.webm"/>
                            </fieldset>
                            <button type="submit">Go</button>
                        </form>
                        <form action="/convert/face-circle/face-circle.png" method="get" target="_blank">
                            <fieldset>
                                <legend>Face-Circle</legend>
                                <input name="sourceUrl" value="https://github.com/Social-Mail/file-conversion-server/raw/refs/heads/main/test/samples/sample.jpg"/>
                            </fieldset>
                            <button type="submit">Go</button>
                        </form>
                        <form action="/convert/remove-bg/face-circle.png" method="get" target="_blank">
                            <fieldset>
                                <legend>Remove BG</legend>
                                <input name="sourceUrl" value="https://github.com/Social-Mail/file-conversion-server/raw/refs/heads/main/test/samples/sample.jpg"/>
                            </fieldset>
                            <button type="submit">Go</button>
                        </form>                        <form action="/convert/pdf/output.pdf" method="get" target="_blank">
                            <fieldset>
                                <legend>PDF</legend>
                                <input name="sourceUrl" value="https://github.com/Social-Mail/file-conversion-server/raw/refs/heads/main/test/samples/sample.xls"/>
                            </fieldset>
                            <button type="submit">Go</button>
                        </form>
                    </section>
                </details>

                <details>
                    <summary>Job</summary>
                    <section>
                        <form action="/jobs/start/avif(250)/output.avif" method="put" target="_blank">
                            <fieldset>
                                <legend>Url</legend>
                                <input name="sourceUrl" value="https://"/>
                            </fieldset>
                            <button type="submit">Go</button>
                        </form>
                    </section>
                </details>
            </body>
        </HtmlDocument>);
    }
}