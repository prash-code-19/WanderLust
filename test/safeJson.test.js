const test = require("node:test");
const assert = require("node:assert/strict");
const serializeForInlineScript = require("../utils/safeJson.js");

test("escapes characters that can break out of an inline script", () => {
   const value = {
      location: "</script><script>alert(1)</script>&\u2028\u2029",
   };

   const serialized = serializeForInlineScript(value);

   assert.equal(serialized.includes("</script>"), false);
   assert.equal(serialized.includes("&"), false);
   assert.equal(serialized.includes("\\u003c"), true);
   assert.equal(serialized.includes("\\u0026"), true);
   assert.deepEqual(JSON.parse(serialized), value);
});

test("preserves ordinary JSON values", () => {
   const value = {
      title: "Cozy Cottage",
      price: 1500,
      active: true,
   };

   assert.deepEqual(JSON.parse(serializeForInlineScript(value)), value);
});
