import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { app } from "./app";

test("POST /api/v1/enquiries returns a structured 400 for invalid input", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "$where",
        subject: "Contact enquiry",
        fields: { name: "Traveller" },
      }),
    });
    assert.equal(response.status, 400);
    const body = await response.json() as { ok: boolean; error: { code: string } };
    assert.equal(body.ok, false);
    assert.equal(body.error.code, "VALIDATION_ERROR");
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("protects admin catalog routes and validates public search filters", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const adminResponse = await fetch(`http://127.0.0.1:${address.port}/api/v1/admin/catalog/flights`);
    const searchResponse = await fetch(`http://127.0.0.1:${address.port}/api/v1/flights/search?unknown=value`);

    assert.equal(adminResponse.status, 401);
    assert.equal(searchResponse.status, 400);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("requires an account to list personal booking requests", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/booking-requests/mine`);
    assert.equal(response.status, 401);
    const body = await response.json() as { ok: boolean; error: { code: string } };
    assert.equal(body.ok, false);
    assert.equal(body.error.code, "AUTHENTICATION_REQUIRED");
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
