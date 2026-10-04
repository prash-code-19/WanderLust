const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new Schema({
   email:{
      type: String,
      required : true,
   },
});


userSchema.plugin(passportLocalMongoose);
 // this plugin automatically 
 // adds username, password , hashing and salting, 
 // No need to explicitly add them

module.exports = mongoose.model('User', userSchema);