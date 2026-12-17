const test = require("node:test");
const assert = require("node:assert/strict");
const middleware = require("../middleware.js");

test("CSRF protection creates and verifies a session token", () => {
   const req = {
      method: "GET",
      session: {},
      is() {
         return false;
      },
   };
   const res = { locals: {} };
   let nextCalled = false;

   middleware.csrfProtection(req, res, () => {
      nextCalled = true;
   });

   assert.equal(nextCalled, true);
   assert.equal(typeof res.locals.csrfToken, "string");

   req.method = "POST";
   req.body = { _csrf: res.locals.csrfToken };
   middleware.csrfProtection(req, res, () => {
      nextCalled = true;
   });

   assert.equal(nextCalled, true);
});

test("CSRF protection rejects an invalid token", () => {
   const req = {
      method: "POST",
      session: {},
      body: { _csrf: "invalid" },
      is() {
         return false;
      },
   };
   const res = { locals: {} };

   assert.throws(
      () => middleware.csrfProtection(req, res, () => {}),
      (error) => error.statusCode === 403
   );
});

test("multipart CSRF protection verifies the submitted token", () => {
   const req = {
      method: "POST",
      session: {},
      body: {},
      is() {
         return "multipart/form-data";
      },
   };
   const res = { locals: {} };

   middleware.csrfProtection(req, res, () => {});
   req.body._csrf = res.locals.csrfToken;
   middleware.csrfProtectionForMultipart(req, res, () => {});

   req.body._csrf = "invalid";
   assert.throws(
      () => middleware.csrfProtectionForMultipart(req, res, () => {}),
      (error) => error.statusCode === 403
   );
});

test("isOwner rejects a missing listing with a 404", async () => {
   const Listing = require("../models/listing.js");
   const originalFindById = Listing.findById;
   Listing.findById = async () => null;

   try {
      await assert.rejects(
         middleware.isOwner(
            { params: { id: "missing" } },
            { locals: { currUser: { _id: "user" } } },
            () => {}
         ),
         (error) => error.statusCode === 404
      );
   } finally {
      Listing.findById = originalFindById;
   }
});

test("isLoggedIn stores the original URL and redirects unauthenticated users", () => {
   const req = {
      originalUrl: "/listings/new",
      session: {},
      isAuthenticated() {
         return false;
      },
      flash() {},
   };
   let redirected;

   middleware.isLoggedIn(req, {
      redirect(url) {
         redirected = url;
      },
   }, () => {});

   assert.equal(req.session.redirectUrl, "/listings/new");
   assert.equal(redirected, "/login");
});

test("validateReview rejects missing review fields", () => {
   assert.throws(
      () => middleware.validateReview(
         {body: {_csrf: "token", review: {rating: 5}}},
         {},
         () => {}
      ),
      (error) => error.statusCode === 400
   );
});

test("isReviewAuthor rejects a missing review with a 404-style redirect", async () => {
   const Review = require("../models/review.js");
   const originalFindById = Review.findById;
   Review.findById = async () => null;
   let redirected;

   try {
      await middleware.isReviewAuthor(
         {
            params: {id: "listing-id", reviewId: "missing"},
            flash() {},
         },
         {
            locals: {currUser: {_id: "user-id"}},
            redirect(url) {
               redirected = url;
            },
         },
         () => {}
      );

      assert.equal(redirected, "/listings/listing-id");
   } finally {
      Review.findById = originalFindById;
   }
});
