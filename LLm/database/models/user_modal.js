const bookshelf = require("../config/db");

module.exports = bookshelf.model("User", {
  tableName: "users",

  role() {
    return this.belongsTo(require("./roles_modal"), "role_id");
  },

  tenant() {
    return this.belongsTo(require("./tenant_modal"), "tenant_id");
  },
});
