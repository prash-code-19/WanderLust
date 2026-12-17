if(process.env.NODE_ENV != "production"){
   require("dotenv").config();
}

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const initDB = async()=>{
   await mongoose.connect(process.env.ATLASDB_URL);
   const owner = await User.findOne({});
   if(!owner){
      throw new Error("No user found. Create a user before initializing listings.");
   }
   await Listing.deleteMany({});
   initData.data = initData.data.map((obj)=>({...obj, owner: owner._id}));
   await Listing.insertMany(initData.data);
   console.log("data was initialized");
};

initDB()
   .then(()=>mongoose.disconnect())
   .catch(async(err)=>{
      console.error(err);
      await mongoose.disconnect();
      process.exitCode = 1;
   });