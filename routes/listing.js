const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");
const {listingSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {
   isLoggedIn,
   isOwner,
   validateListing,
   csrfProtectionForMultipart,
} = require("../middleware.js");

const listingController = require("../controllers/listings.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({
   storage,
   limits: {
      fileSize: 5 * 1024 * 1024,
   },
});

router
   .route("/")
   .get(wrapAsync(listingController.index)) // index route
   .post(
      isLoggedIn,
      upload.single("listing[image]"),
      csrfProtectionForMultipart,
      validateListing,
      
      wrapAsync(listingController.createListing) // create route
   );

// New Route - when click on Create New Listing
router.get("/new", isLoggedIn, listingController.renderNewForm);



router
   .route("/:id") 
   .get(wrapAsync(listingController.showListing)) //show Route
   .put( 
      isLoggedIn, 
      isOwner,
      upload.single("listing[image]"),
      csrfProtectionForMultipart,
      validateListing, 
      wrapAsync(listingController.updateListing) // update Route
   )
   .delete(isLoggedIn, 
      isOwner, 
      wrapAsync(listingController.destroyListing) // Delete Route
   );


// update : edit & update route
// edit route
router.get("/:id/edit", 
   isLoggedIn, 
   isOwner,  
   wrapAsync(listingController.renderEditForm)
);

module.exports = router;