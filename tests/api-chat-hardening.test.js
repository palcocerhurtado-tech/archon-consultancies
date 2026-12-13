import { test } from "node:test";
import assert from "node:assert/strict";

const { POST } = await import("../api/chat.js");

function chatRequest(body, headers = {}) {
  return new Request("https://example.test/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
}

async function withMockedGemini(response, run) {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.GEMINI_API_KEY;
  const sent = [];
  process.env.GEMINI_API_KEY = "test-key-not-real";
  globalThis.fetch = async (url, init) => {
    sent.push(JSON.parse(init.body));
    return response();
  };
  try {
    return await run(sent);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  }
}

test("chat: un error de Gemini no se reenvía al cliente", async () => {
  await withMockedGemini(
    () =>
      new Response(
        JSON.stringify({ error: { message: "API key not valid. Please pass a valid API key." } }),
        { status: 400, headers: { "content-type": "application/json" } }
      ),
    async () => {
      const res = await POST(chatRequest({ message: "hola", history: [] }));
      const text = await res.text();
      assert.equal(res.status, 502);
      assert.ok(!text.includes("API key"), "no debe filtrar el mensaje del proveedor");
      assert.ok(!text.includes("raw"), "no debe devolver salida cruda del modelo");
    }
  );
});

test("chat: un 429 de Gemini se conserva para poder avisar de cuota", async () => {
  await withMockedGemini(
    () => new Response("{}", { status: 429, headers: { "content-type": "application/json" } }),
    async () => {
      const res = await POST(chatRequest({ message: "hola", history: [] }));
      assert.equal(res.status, 429);
    }
  );
});

test("chat: una respuesta 200 sin JSON no se devuelve como éxito", async () => {
  await withMockedGemini(
    () => new Response("<html>proxy</html>", { status: 200, headers: { "content-type": "text/html" } }),
    async () => {
      const res = await POST(chatRequest({ message: "hola", history: [] }));
      assert.notEqual(res.status, 200);
    }
  );
});

test("chat: el mensaje se recorta a 2000 caracteres antes de llegar al modelo", async () => {
  const modelJson = JSON.stringify({ reply: "ok", intent: "general", leadStage: "cold", ctas: [], reportReady: false, report: {} });
  await withMockedGemini(
    () =>
      new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: modelJson }] } }] }), {
        status: 200,
        headers: { "content-type": "application/json" }
      }),
    async (sent) => {
      const res = await POST(chatRequest({ message: "x".repeat(9000), history: [] }));
      assert.equal(res.status, 200);
      const contents = sent[0].contents;
      const userTurn = contents[contents.length - 1].parts[0].text;
      assert.equal(userTurn.length, 2000);
    }
  );
});

test("chat: un cuerpo declarado por encima de 32 KB se rechaza con 413", async () => {
  await withMockedGemini(
    () => new Response("{}", { status: 500, headers: { "content-type": "application/json" } }),
    async (sent) => {
      const res = await POST(chatRequest({ message: "hola" }, { "content-length": String(200 * 1024) }));
      assert.equal(res.status, 413);
      assert.equal(sent.length, 0, "no debe llamar al modelo");
    }
  );
});
