/**
 * Stub penyedia OpenAI-compatible untuk menguji panel BYOK dan Route Handler.
 * GET  /v1/models            -> daftar model
 * POST /v1/chat/completions  -> SSE untuk stream:true, JSON untuk stream:false
 * Key yang diterima: "sk-test-123".
 */
import { createServer } from "node:http";

const PORT = 4599;
const KEY = "sk-test-123";

function json(res, code, body) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const auth = req.headers.authorization ?? "";
  if (auth !== `Bearer ${KEY}`) {
    return json(res, 401, { error: { message: "invalid api key" } });
  }

  if (req.method === "GET" && req.url === "/v1/models") {
    return json(res, 200, {
      object: "list",
      data: [{ id: "mock-chat-1" }, { id: "custom-model-xyz" }],
    });
  }

  if (req.method === "POST" && req.url === "/v1/chat/completions") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = JSON.parse(raw || "{}");
    if (body.stream) {
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      });
      for (const piece of ["Halo", " dari", " stub", "."]) {
        res.write(
          `data: ${JSON.stringify({ choices: [{ delta: { content: piece } }] })}\n\n`,
        );
      }
      res.write("data: [DONE]\n\n");
      return res.end();
    }
    return json(res, 200, {
      choices: [{ message: { role: "assistant", content: "pong" } }],
    });
  }

  return json(res, 404, { error: { message: "not found" } });
});

server.listen(PORT, () => {
  console.log(`stub provider on http://127.0.0.1:${PORT}/v1`);
});
