const bookshelf = require("../config/db");

module.exports = bookshelf.model("TenantModule", {
  tableName: "tenant_modules",

  tenant() {
    return this.belongsTo(require("./tenant_modal"), "tenant_id");
  },

  module() {
    return this.belongsTo(require("./erp_module_modal"), "module_id");
  },
});
