const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

const loadController = (FakeUser) => {
   const originalLoad = Module._load;
   Module._load = function(request) {
      if(request === "../models/user") {
         return FakeUser;
      }
      return originalLoad.apply(this, arguments);
   };

   delete require.cache[require.resolve("../controllers/users.js")];
   const controller = require("../controllers/users.js");
   Module._load = originalLoad;
   return controller;
};

test("signup creates a user and logs them in", async () => {
   let registeredArgs;
   let loginArgs;

   class FakeUser {
      constructor(data) {
         Object.assign(this, data);
      }

      static async register(user, password) {
         registeredArgs = {user, password};
         return {...user, _id: "user-id"};
      }
   }

   const controller = loadController(FakeUser);
   const req = {
      body: {
         username: "test-user",
         email: "test@example.com",
         password: "password",
      },
      login(user, callback) {
         loginArgs = user;
         callback();
      },
      flash() {},
   };
   let redirected;

   await controller.signup(
      req,
      {
         flash() {},
         redirect(url) {
            redirected = url;
         },
      },
      () => {}
   );

   assert.equal(registeredArgs.user.username, "test-user");
   assert.equal(registeredArgs.password, "password");
   assert.equal(loginArgs._id, "user-id");
   assert.equal(redirected, "/listings");
});

test("signup forwards login errors", async () => {
   class FakeUser {
      constructor(data) {
         Object.assign(this, data);
      }

      static async register() {
         return {_id: "user-id"};
      }
   }

   const controller = loadController(FakeUser);
   const expectedError = new Error("login failed");
   let forwardedError;

   await controller.signup(
      {
         body: {
            username: "test-user",
            email: "test@example.com",
            password: "password",
         },
         login(user, callback) {
            callback(expectedError);
         },
         flash() {},
      },
      {
         flash() {},
         redirect() {},
      },
      (error) => {
         forwardedError = error;
      }
   );

   assert.equal(forwardedError, expectedError);
});

test("logout forwards logout errors", () => {
   const controller = loadController({});
   const expectedError = new Error("logout failed");
   let forwardedError;

   controller.logout(
      {
         logOut(callback) {
            callback(expectedError);
         },
      },
      {
         flash() {},
         redirect() {},
      },
      (error) => {
         forwardedError = error;
      }
   );

   assert.equal(forwardedError, expectedError);
});
