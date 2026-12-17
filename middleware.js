const Listing = require("./models/listing");
const Review = require("./models/review");
const {listingSchema, reviewSchema} = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");
const Tokens = require("csrf");

const csrfTokens = new Tokens();

const setCsrfToken = (req,res)=>{
   if(!req.session.csrfSecret){
      req.session.csrfSecret = csrfTokens.secretSync();
   }
   res.locals.csrfToken = csrfTokens.create(req.session.csrfSecret);
};

const verifyCsrfToken = (req)=>{
   const submittedToken = req.body && req.body._csrf;
   return submittedToken &&
      csrfTokens.verify(req.session.csrfSecret, submittedToken);
};

module.exports.csrfProtection = (req,res,next)=>{
   setCsrfToken(req,res);
   if(["GET","HEAD","OPTIONS"].includes(req.method) ||
      req.is("multipart/form-data")){
      return next();
   }
   if(!verifyCsrfToken(req)){
      throw new ExpressError(403, "Invalid CSRF token");
   }
   next();
};

module.exports.csrfProtectionForMultipart = (req,res,next)=>{
   if(!verifyCsrfToken(req)){
      throw new ExpressError(403, "Invalid CSRF token");
   }
   next();
};


module.exports.isLoggedIn = (req,res,next)=>{
   if(!req.isAuthenticated()){
      req.session.redirectUrl = req.originalUrl;
      req.flash("error", "you must login to create listings");
      return res.redirect("/login");
   }
   next();
};

module.exports.saveRedirectUrl = (req,res,next)=>{
   if(req.session.redirectUrl){
      res.locals.redirectUrl = req.session.redirectUrl;
   }
   next();
};

module.exports.isOwner = async(req,res,next)=>{
   let {id} = req.params;
   let listing = await Listing.findById(id);
   if(!listing){
      throw new ExpressError(404, "Listing Does Not Exist");
   }
   if(!listing.owner || !listing.owner.equals(res.locals.currUser._id)){
      req.flash("error", "unauthorized attempt!");
      return res.redirect(`/listings/${id}`);
   }
   next();
};

module.exports.validateListing = (req,res,next)=>{
   let {error} = listingSchema.validate(req.body);
   if(error){
      let errMsg = error.details.map((el)=> el.message).join(",");
      throw new ExpressError(404, errMsg);
   }else{
      next();
   }
};

module.exports.validateReview = (req,res,next)=>{
   let {error} = reviewSchema.validate(req.body);
   if(error){
      let errMsg = error.details.map((el)=> el.message).join(",");
      throw new ExpressError(400, errMsg);
   } else{
      next();
   }
};


module.exports.isReviewAuthor = async(req,res,next)=>{
   let {id, reviewId} = req.params;
   let review = await Review.findById(reviewId);
   if(!review || !review.author || !review.author.equals(res.locals.currUser._id)){
      req.flash("error", "unauthorized attempt!");
      return res.redirect(`/listings/${id}`);
   }
   next();
};