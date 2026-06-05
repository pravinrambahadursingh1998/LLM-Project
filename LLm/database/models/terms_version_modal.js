const bookshelf = require("../config/db");

module.exports = bookshelf.model("TermsVersion", {
  tableName: "terms_versions",
});
