const bookshelf = require("../config/db");

module.exports = bookshelf.model("PasswordResetOtp", {
  tableName: "password_reset_otps",
});
