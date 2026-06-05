const bookshelf = require("../config/db");

module.exports = bookshelf.model("ErpModule", {
  tableName: "erp_modules",

  tenants() {
    return this.belongsToMany(
      require("./tenant_modal"),
      "tenant_modules",
      "module_id",
      "tenant_id"
    );
  },
});
