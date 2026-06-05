const Tenant = require("../models/tenant_modal");

async function resolveTenant(req, res, next) {
  try {
    const slug =
      req.headers["x-tenant-slug"] ||
      req.body?.tenant_slug ||
      req.query?.tenant_slug ||
      req.user?.tenant_slug;

    if (slug) {
      const tenant = await Tenant.where({ slug, status: "ACTIVE" }).fetch({
        require: false,
      });

      if (!tenant) {
        return res.status(403).json({
          message: "Invalid or inactive tenant",
          success: false,
        });
      }

      req.tenant = tenant.toJSON();
      return next();
    }

    if (req.user?.tenant_id) {
      const tenant = await Tenant.where({ id: req.user.tenant_id }).fetch({
        require: false,
      });

      if (tenant) {
        req.tenant = tenant.toJSON();
      }
    }

    next();
  } catch (error) {
    console.error("Tenant resolution error:", error);
    return res.status(500).json({
      message: "Failed to resolve tenant",
      success: false,
    });
  }
}

module.exports = {
  resolveTenant,
};
