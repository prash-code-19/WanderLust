const test = require("node:test");
const assert = require("node:assert/strict");
const {listingSchema, reviewSchema} = require("../schema.js");

test("listing validation accepts a CSRF token", () => {
   const {error} = listingSchema.validate({
      _csrf: "token",
      listing: {
         title: "Test",
         description: "Test",
         location: "Test",
         country: "Test",
         price: 100,
      },
   });

   assert.equal(error, undefined);
});

test("review validation accepts a CSRF token", () => {
   const {error} = reviewSchema.validate({
      _csrf: "token",
      review: {
         rating: 5,
         comment: "Test",
      },
   });

   assert.equal(error, undefined);
});

test("listing validation rejects missing required fields", () => {
   const {error} = listingSchema.validate({
      _csrf: "token",
      listing: {
         title: "Test",
      },
   });

   assert.equal(error !== undefined, true);
});

test("review validation rejects ratings outside the 1-5 range", () => {
   const {error} = reviewSchema.validate({
      _csrf: "token",
      review: {
         rating: 6,
         comment: "Test",
      },
   });

   assert.equal(error !== undefined, true);
});
