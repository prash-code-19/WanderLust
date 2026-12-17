const test = require("node:test");
const assert = require("node:assert/strict");
const Listing = require("../models/listing.js");
const controller = require("../controllers/reviews.js");

test("review creation rejects a missing listing with a 404", async () => {
   const originalFindById = Listing.findById;
   Listing.findById = async () => null;

   try {
      await assert.rejects(
         controller.createReview(
            {
               params: { id: "missing" },
               body: { review: { rating: 5, comment: "Test" } },
               user: { _id: "user" },
               flash() {},
            },
            { redirect() {} }
         ),
         (error) => error.statusCode === 404
      );
   } finally {
      Listing.findById = originalFindById;
   }
});

test("review creation assigns the author and saves the review", async () => {
   const originalFindById = Listing.findById;
   const originalSave = require("../models/review.js").prototype.save;
   const savedListing = {
      _id: "listing-id",
      reviews: [],
      async save() {
         this.saved = true;
      },
   };
   let savedReview;

   Listing.findById = async () => savedListing;
   require("../models/review.js").prototype.save = async function() {
      savedReview = this;
   };

   try {
      let redirected;
      await controller.createReview(
         {
            params: {id: "listing-id"},
            body: {
               review: {
                  rating: 5,
                  comment: "Great",
               },
            },
            user: {_id: "507f1f77bcf86cd799439011"},
            flash() {},
         },
         {
            redirect(url) {
               redirected = url;
            },
         }
      );

      assert.equal(savedReview.author.toString(), "507f1f77bcf86cd799439011");
      assert.equal(savedListing.reviews[0], savedReview);
      assert.equal(savedListing.saved, true);
      assert.equal(redirected, "/listings/listing-id");
   } finally {
      Listing.findById = originalFindById;
      require("../models/review.js").prototype.save = originalSave;
   }
});

test("review deletion removes the review from the listing", async () => {
   const originalFindByIdAndUpdate = Listing.findByIdAndUpdate;
   const Review = require("../models/review.js");
   const originalFindByIdAndDelete = Review.findByIdAndDelete;
   let listingUpdateArgs;
   let deletedReviewId;

   Listing.findByIdAndUpdate = async (...args) => {
      listingUpdateArgs = args;
   };
   Review.findByIdAndDelete = async (id) => {
      deletedReviewId = id;
   };

   try {
      let redirected;
      await controller.destroyReview(
         {
            params: {
               id: "listing-id",
               reviewId: "review-id",
            },
            flash() {},
         },
         {
            redirect(url) {
               redirected = url;
            },
         }
      );

      assert.equal(listingUpdateArgs[0], "listing-id");
      assert.deepEqual(listingUpdateArgs[1], {
         $pull: {reviews: "review-id"},
      });
      assert.equal(deletedReviewId, "review-id");
      assert.equal(redirected, "/listings/listing-id");
   } finally {
      Listing.findByIdAndUpdate = originalFindByIdAndUpdate;
      Review.findByIdAndDelete = originalFindByIdAndDelete;
   }
});
