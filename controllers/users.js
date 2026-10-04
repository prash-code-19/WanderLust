const User = require("../models/user");

module.exports.renderSignupForm = async (req,res)=>{
   res.render("users/signup.ejs");
};

module.exports.signup = async(req,res)=>{
   try{
      let{username, email, password} = req.body;
      const newUser = new User({email, username});

      const registeredUser = await User.register(newUser, password);
      console.log(registeredUser);
      req.login(registeredUser, (err)=>{
         if(err){
            return next(err);
         }
         req.flash("success", "welcome to WanderLust");
         res.redirect("/listings");
      });
   }catch(er){
      req.flash("error", er.message);
      res.redirect("/signup");
   }
};


module.exports.renderLoginForm = (req,res)=>{
   res.render("users/login.ejs");
};

module.exports.login = async(req,res)=>{
   req.flash("success" , "Logged In! Welcome to WanderLust!");
   let redirectUrl = res.locals.redirectUrl || "/listings";
   res.redirect(redirectUrl);
};

module.exports.logout = (req,res)=>{
   req.logOut((err)=>{
      if(err){
         newt(err);
      }
      req.flash("success", "you are Logged out!");
      res.redirect("/listings");
   });
};