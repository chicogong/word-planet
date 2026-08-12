import assert from "node:assert/strict";
import test from "node:test";

import { getAimakeHubOrigin, isTrustedHubEvent } from "../src/lib/aimake-hub-client.ts";

test("Hub origin is an exact environment-specific allowlist", () => {
  assert.equal(getAimakeHubOrigin("production"), "https://hub.aimake.cc");
  assert.equal(getAimakeHubOrigin("development"), "http://localhost:3007");
  assert.notEqual(getAimakeHubOrigin("production"), "https://hub.aimake.cc.evil.example");
});

test("Hub replies require the exact origin and iframe window", () => {
  const hubWindow = {} as Window;
  const siblingWindow = {} as Window;
  const origin = "https://hub.aimake.cc";

  assert.equal(isTrustedHubEvent({ origin, source: hubWindow }, origin, hubWindow), true);
  assert.equal(
    isTrustedHubEvent({ origin: "https://hub.aimake.cc.evil.example", source: hubWindow }, origin, hubWindow),
    false,
  );
  assert.equal(isTrustedHubEvent({ origin, source: siblingWindow }, origin, hubWindow), false);
  assert.equal(isTrustedHubEvent({ origin, source: null }, origin, hubWindow), false);
});
