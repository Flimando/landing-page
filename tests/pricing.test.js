const test = require("node:test");
const assert = require("node:assert/strict");
const pricing = require("../pricing.js");

test("monthly package totals in cents, including optional priority support", () => {
  for (const [plan, cents] of Object.entries({
    Starter: 960,
    Standard: 2020,
    Premium: 4040,
  })) {
    const config = pricing.packages[plan];
    assert.equal(pricing.total(config), cents);
    assert.equal(pricing.total({ ...config, priority: true }), cents + 500);
  }
});

test("game presets match the starting configurations", () => {
  for (const [cents, games] of [
    [960, ["teamspeak", "coding"]],
    [
      1720,
      [
        "counter-strike-2",
        "palworld",
        "redm",
        "rust-autowipe",
        "sons-of-the-forest",
      ],
    ],
    [1920, ["gta-server"]],
    [2020, ["minecraft", "satisfactory", "asseto-corsa", "the-forest"]],
  ])
    for (const id of games)
      assert.equal(pricing.total(pricing.initial(id)), cents, id);
});

test("only resources and support determine the quote across pages", () => {
  const config = { cores: 6, ram: 12, ssd: 60, priority: true };
  for (const path of ["produkte.html", "kontakt.html"]) {
    const url = new URL(
      pricing.link("coding", config, path),
      "https://example.org/",
    );
    url.searchParams.set("price", "1");
    const result = pricing.read("coding", url.searchParams);
    assert.deepEqual(result, config);
    assert.equal(pricing.total(result), 3380);
  }
});

test("incomplete or invalid configurations fall back to the product default", () => {
  for (const changed of [
    { cores: 0 },
    { cores: 129 },
    { ram: -1 },
    { ram: 1.5 },
    { ram: 1025 },
    { ssd: 5 },
    { ssd: 10010 },
    { ssd: "NaN" },
  ]) {
    const config = { cores: 3, ram: 6, ssd: 60, ...changed };
    assert.deepEqual(
      pricing.read("minecraft", new URLSearchParams(config)),
      pricing.initial("minecraft"),
    );
  }
  assert.deepEqual(
    pricing.read("coding", new URLSearchParams()),
    pricing.initial("coding"),
  );
});
