const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const ExpressError = require("../utils/ExpressError.js");
const mapToken = process.env.MAP_KEY;
const geocodingClient = mbxGeocoding({accessToken: mapToken});
const DEFAULT_IMAGE = {
   url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60",
   filename: "listingimage",
};

const geocodeLocation = async(location)=>{
   const response = await geocodingClient
      .forwardGeocode({
         query: location,
         limit: 1,
      })
      .send();
   const features = response.body && response.body.features;
   const feature = features && features[0];
   if(!feature){
      throw new ExpressError(400, "Location Not Found");
   }
   return feature.geometry;
};

module.exports.index = async(req, res)=>{
   const allListings = await Listing.find({});
   res.render("listings/index.ejs", {allListings});
};

module.exports.renderNewForm = (req,res)=>{
   res.render("listings/new.ejs");
};

module.exports.showListing = async(req,res)=>{
   let {id} = req.params;
   const listing = await Listing.findById(id).populate({path:"reviews", populate:{path:"author"},}).populate("owner");
   if(!listing){
      req.flash("error", "Listing Does Not Exist");
      res.redirect("/listings");
   }else{
      res.render("listings/show.ejs",{ listing });
   }
};

module.exports.createListing = async(req,res,next)=>{
   let listing = req.body.listing;
   const newListing = new Listing(listing);
   newListing.owner = req.user._id;
   newListing.image = req.file
      ? {url: req.file.secure_url, filename: req.file.public_id}
      : DEFAULT_IMAGE;

   newListing.geometry = await geocodeLocation(listing.location);

   await newListing.save();


   req.flash("success","New Listing Created");
   res.redirect("/listings");
};

module.exports.renderEditForm = async(req,res)=>{
   let {id} = req.params;
   const listing = await Listing.findById(id);
   if(!listing){
      req.flash("error", "Listing Does Not Exist");
      res.redirect("/listings");
   }else{
      let orgImgUrl = listing.image.url;
      orgImgUrl= orgImgUrl.replace("/upload", "/upload/w_250");
      res.render("listings/edit.ejs", {listing , orgImgUrl});
   }
};

module.exports.updateListing = async(req,res)=>{
   let {id} = req.params;
   const existingListing = await Listing.findById(id);
   if(!existingListing){
      throw new ExpressError(404, "Listing Does Not Exist");
   }
   const geometry = await geocodeLocation(req.body.listing.location);
   let listing = await Listing.findByIdAndUpdate(
      id,
      {...req.body.listing, geometry},
      {new: true, runValidators: true}
   );

   if(!listing){
      throw new ExpressError(404, "Listing Does Not Exist");
   }

   if(req.file){
      listing.image = {
         url: req.file.secure_url,
         filename: req.file.public_id,
      };
      await listing.save();
   }
   req.flash("success","Listing Updated");
   res.redirect(`/listings/${id}`);
};


module.exports.destroyListing = async(req,res)=>{
   let {id} = req.params;
   let deletedListing = await Listing.findByIdAndDelete(id);
   console.log(deletedListing);
   req.flash("success","Listing Deleted!");
   res.redirect("/listings");

};