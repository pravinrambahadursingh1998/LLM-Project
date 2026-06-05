const bookshelf = require("../config/db");

module.exports = bookshelf.model("Registration", {
  tableName: "registration_requests",
});