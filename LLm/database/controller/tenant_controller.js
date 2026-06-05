const Tenant = require("../models/tenant_modal");
const TenantModule = require("../models/tenant_module_modal");

const getCurrentTenant = async (req, res) => {
  try {
    if (!req.tenant) {
      return res.status(400).json({
        message: "No tenant context available",
        success: false,
      });
    }

    const tenantModules = await TenantModule.query((qb) => {
      qb.where("tenant_id", req.tenant.id);
      qb.where("is_enabled", true);
    }).fetchAll({
      withRelated: ["module"],
    });

    const modules = tenantModules.toJSON().map((entry) => ({
      id: entry.module?.id,
      code: entry.module?.code,
      name: entry.module?.name,
      is_enabled: entry.is_enabled,
    }));

    return res.status(200).json({
      message: "Tenant fetched successfully",
      success: true,
      tenant: req.tenant,
      modules,
    });
  } catch (error) {
    console.error("Get tenant error:", error);
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};

const listTenants = async (req, res) => {
  try {
    if (req.user.role_name !== "SUPER_ADMIN") {
      return res.status(403).json({
        message: "Only super admins can list tenants",
        success: false,
      });
    }

    const tenants = await Tenant.fetchAll();

    return res.status(200).json({
      message: "Tenants fetched successfully",
      success: true,
      tenants: tenants.toJSON(),
    });
  } catch (error) {
    console.error("List tenants error:", error);
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};

module.exports = {
  getCurrentTenant,
  listTenants,
};
