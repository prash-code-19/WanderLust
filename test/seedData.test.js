const test = require("node:test");
const assert = require("node:assert/strict");
const Listing = require("../models/listing.js");
const seedData = require("../init/data.js").data;

test("all seed listings have valid GeoJSON point geometry", async () => {
   assert.equal(seedData.length > 0, true);

   await Promise.all(
      seedData.map(async (listing) => {
         assert.equal(listing.geometry.type, "Point");
         assert.equal(listing.geometry.coordinates.length, 2);

         const document = new Listing(listing);
         await document.validate();
      })
   );
});
