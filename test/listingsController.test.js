const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

const loadListingsController = (FakeListing, features) => {
   const originalLoad = Module._load;
   Module._load = function(request) {
      if(request === "../models/listing") {
         return FakeListing;
      }
      if(request === "@mapbox/mapbox-sdk/services/geocoding") {
         return () => ({
            forwardGeocode() {
               return {
                  send: async () => ({
                     body: {features},
                  }),
               };
            },
         });
      }
      return originalLoad.apply(this, arguments);
   };

   delete require.cache[require.resolve("../controllers/listings.js")];
   const controller = require("../controllers/listings.js");
   Module._load = originalLoad;
   return controller;
};

test("listing update geocodes a new location", async () => {
   const originalLoad = Module._load;
   let updateArgs;
   let savedListing;

   class FakeListing {
      static async findById() {
         return { _id: "listing-id" };
      }

      static async findByIdAndUpdate(...args) {
         updateArgs = args;
         savedListing = { image: {} };
         return savedListing;
      }
   }

   Module._load = function(request) {
      if(request === "../models/listing") {
         return FakeListing;
      }
      if(request === "@mapbox/mapbox-sdk/services/geocoding") {
         return () => ({
            forwardGeocode() {
               return {
                  send: async () => ({
                     body: {
                        features: [{
                           geometry: {
                              type: "Point",
                              coordinates: [10, 20],
                           },
                        }],
                     },
                  }),
               };
            },
         });
      }
      return originalLoad.apply(this, arguments);
   };

   try {
      const controller = require("../controllers/listings.js");
      await controller.updateListing(
         {
            params: { id: "listing-id" },
            body: { listing: { location: "New Location" } },
            flash() {},
         },
         { redirect() {} }
      );

      assert.deepEqual(updateArgs[1].geometry, {
         type: "Point",
         coordinates: [10, 20],
      });
   } finally {
      Module._load = originalLoad;
      delete require.cache[require.resolve("../controllers/listings.js")];
   }
});

test("listing update rejects a location with no geocoding result", async () => {
   const originalLoad = Module._load;

   class FakeListing {
      static async findById() {
         return { _id: "listing-id" };
      }
   }

   Module._load = function(request) {
      if(request === "../models/listing") {
         return FakeListing;
      }
      if(request === "@mapbox/mapbox-sdk/services/geocoding") {
         return () => ({
            forwardGeocode() {
               return {
                  send: async () => ({ body: { features: [] } }),
               };
            },
         });
      }
      return originalLoad.apply(this, arguments);
   };

   try {
      const controller = require("../controllers/listings.js");
      await assert.rejects(
         controller.updateListing(
            {
               params: { id: "listing-id" },
               body: { listing: { location: "Unknown" } },
               flash() {},
            },
            { redirect() {} }
         ),
         (error) => error.statusCode === 400
      );
   } finally {
      Module._load = originalLoad;
      delete require.cache[require.resolve("../controllers/listings.js")];
   }
});

test("listing creation uses the default image without an upload", async () => {
   let savedListing;

   class FakeListing {
      constructor(data) {
         Object.assign(this, data);
      }

      async save() {
         savedListing = this;
      }
   }

   const controller = loadListingsController(FakeListing, [{
      geometry: {type: "Point", coordinates: [10, 20]},
   }]);
   let redirected;

   await controller.createListing(
      {
         body: {
            listing: {
               title: "Test",
               location: "Test",
            },
         },
         user: {_id: "user-id"},
         flash() {},
      },
      {
         redirect(url) {
            redirected = url;
         },
      }
   );

   assert.equal(savedListing.owner, "user-id");
   assert.equal(savedListing.image.filename, "listingimage");
   assert.equal(savedListing.geometry.coordinates[0], 10);
   assert.equal(redirected, "/listings");
});

test("listing creation preserves an uploaded image", async () => {
   let savedListing;

   class FakeListing {
      constructor(data) {
         Object.assign(this, data);
      }

      async save() {
         savedListing = this;
      }
   }

   const controller = loadListingsController(FakeListing, [{
      geometry: {type: "Point", coordinates: [10, 20]},
   }]);

   await controller.createListing(
      {
         body: {
            listing: {
               title: "Test",
               location: "Test",
            },
         },
         user: {_id: "user-id"},
         file: {
            secure_url: "uploaded-url",
            public_id: "uploaded-id",
         },
         flash() {},
      },
      {redirect() {}}
   );

   assert.deepEqual(savedListing.image, {
      url: "uploaded-url",
      filename: "uploaded-id",
   });
});

test("listing update rejects a missing listing with a 404", async () => {
   class FakeListing {
      static async findById() {
         return null;
      }
   }

   const controller = loadListingsController(FakeListing, []);

   await assert.rejects(
      controller.updateListing(
         {
            params: {id: "missing"},
            body: {listing: {location: "Test"}},
            flash() {},
         },
         {redirect() {}}
      ),
      (error) => error.statusCode === 404
   );
});
