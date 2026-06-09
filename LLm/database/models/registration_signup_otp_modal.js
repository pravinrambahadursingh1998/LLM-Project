const bookshelf = require("../config/db");

module.exports = bookshelf.model("RegistrationSignupOtp", {
  tableName: "registration_signup_otps",
});
