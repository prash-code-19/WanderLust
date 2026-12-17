if(process.env.NODE_ENV != "production"){
   require('dotenv').config();
}


// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL;

const path = require("path");
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const ExpressError = require("./utils/ExpressError.js");
const serializeForInlineScript = require("./utils/safeJson.js");
const methodOverride = require("method-override");
const session = require("express-session");
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash");
const {csrfProtection} = require("./middleware.js");

// authentication
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


// EJS Mate
const mate = require("ejs-mate");
app.engine("ejs", mate);


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname, "/public")));
app.use(methodOverride("_method"));


const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


const store = MongoStore.create({
   mongoUrl: dbUrl,
   crypto: {
      secret: process.env.SECRET_KEY,
   },
   touchAfter: 24*3600,
});

store.on("error", (err)=>{
   console.error("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
   store,
   secret : process.env.SECRET_KEY,
   resave : false,
   saveUninitialized : false,
   cookie:{
      maxAge : 7*24*60*60*1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
   },
};

// // root (home page)
// app.get("/",(req,res)=>{
//    res.send("I am groot");
// });


app.use(session(sessionOptions));
app.use(flash());


// initialize passport - a middleware that initializes passport
app.use(passport.initialize());

// A web app needs the ability to identify users as they browse from page to page
// This series of requests and ressponses, each associated with a same user
// is known as a Session
app.use(passport.session());

// every  user will be authenticated based on this Local Stragtegy
passport.use(new LocalStrategy(User.authenticate()));

// serializeUser() -> Generates a function that is used by Passport to serialize them in the session
// basically user won't have to sign-in again and again in the same session
passport.serializeUser(User.serializeUser());

// deserializeUser() -> deserialize the user
// if session has ended, now we want user to sign in again
passport.deserializeUser(User.deserializeUser());



app.use((req,res,next)=>{
   res.locals.success = req.flash("success");
   res.locals.error = req.flash("error");
   res.locals.currUser =req.user;
   res.locals.serializeForInlineScript = serializeForInlineScript;
   next();
});

app.use(csrfProtection);


app.use("/listings" , listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);




app.all("/*splat",(req,res,next)=>{
   next(new ExpressError(404,"Page Not Found!"));
});

app.use((err,req,res,next)=>{
   let {statusCode=500, message="Something went wrong"} = err;
   res.status(statusCode).render("error.ejs", {message});
   // res.status(statusCode).send(message);
});

async function startServer() {
   try {
      await mongoose.connect(dbUrl);
      app.listen(8080, ()=>{
         console.log("app is listening to port 8080...");
      });
   } catch(err) {
      console.error("Failed to connect to the database", err);
      process.exit(1);
   }
}

startServer();