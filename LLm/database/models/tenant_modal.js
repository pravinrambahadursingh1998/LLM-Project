const bookshelf = require("../config/db");

module.exports = bookshelf.model("Tenant", {
  tableName: "tenants",

  modules() {
    return this.belongsToMany(
      require("./erp_module_modal"),
      "tenant_modules",
      "tenant_id",
      "module_id"
    );
  },

  users() {
    return this.hasMany(require("./user_modal"), "tenant_id");
  },
});
