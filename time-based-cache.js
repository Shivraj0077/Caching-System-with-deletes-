const http = require("http");

const cache = new Map();
const TTL = 10 * 1000; // 10 seconds

const server = http.createServer((req, res) => {
  if (req.method === "POST") {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const key = data.key;
        const value = data.value;
        const ts = Date.now();
        if(!cache.has(key)) {
            cache.set(key, {value, timestamp: ts});
        }else{
            const old = cache.get(key);
            cache.set(key, { value, timestamp: old.timestamp});
        }

        cache.set(key, { value, timestamp: ts });
        console.log("Cache updated:", Object.fromEntries(cache));

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: "stored", key, value, timeStamp: ts }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("Invalid JSON");
      }
    });
  } else if (req.method === "GET") {
    // Return current cache contents
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(Object.fromEntries(cache)));
    console.log('Cache: ', Object.fromEntries(cache));
  } else {
    res.writeHead(405, { "Content-Type": "text/plain" });
    res.end("Method Not Allowed");
  }
});

// Background cleanup every 5 seconds
setInterval(() => {
    const now = Date.now();
    for (const [key, { value, timestamp }] of cache.entries()) {
      if (now - timestamp > TTL) {
        cache.delete(key);
        console.log(`Deleted expired key: ${key}`);
      }
    }
  }, 5000);

server.listen(8080, () => {
  console.log("Heyy Listening on port 8080");
});
