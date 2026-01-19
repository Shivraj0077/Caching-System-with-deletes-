const { createServer } = require("http");
const { sleep } = require("sleep");

const cache = new Map();

createServer((req, res) => {
    if (!cache.has("alreadyRunned")) {
        sleep(1);
        cache.set("alreadyRunned", true);
    }
    console.log("Cache entries:");
    for (const [key, value] of cache.entries()) {
        console.log(`${key} => ${value}`);
    }

    res.writeHead(200, { "Content-Type": "text/plain" })
    res.end("Hello World");
}).listen(8080);

console.log('Listening on port 8080');