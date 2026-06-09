const bcrypt = require("bcryptjs");
const User = require("../models/user_modal");
const Tenant = require("../models/tenant_modal");
const { signToken } = require("../middleware/auth");

const PORTAL_REDIRECTS = {
  banking: "/erp/banking/dashboard",
  hospital: "/erp/hospital/dashboard",
  education: "/erp/education/dashboard",
  attendance: "/erp/attendance/dashboard",
  ai: "/user/dashboard",
};

function getRedirectPath(roleName, portalCode) {
  if (portalCode && PORTAL_REDIRECTS[portalCode]) {
    return PORTAL_REDIRECTS[portalCode];
  }

  switch (roleName) {
    case "AI_USER":
      return "/user/dashboard";
    case "SUPER_ADMIN":
    case "TENANT_ADMIN":
      return "/admin/dashboard";
    case "ERP_USER":
    default:
      return "/erp/hub";
  }
}

function buildAuthUser(user, portalCode) {
  const role = user.related("role")?.toJSON?.() || null;
  const tenant = user.related("tenant")?.toJSON?.() || null;

  return {
    id: user.get("id"),
    first_name: user.get("first_name"),
    last_name: user.get("last_name"),
    email: user.get("email"),
    role_id: user.get("role_id"),
    role_name: role?.role_name || null,
    tenant_id: user.get("tenant_id"),
    tenant: tenant
      ? {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
        }
      : null,
    redirect_path: getRedirectPath(role?.role_name, portalCode),
  };
}

const login = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;
    const tenantSlug = req.body.tenant_slug?.trim() || "default";
    const portalCode = req.body.portal_code?.trim() || null;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
        success: false,
      });
    }

    let user = await User.query((qb) => {
      qb.where("users.email", email);
      qb.where("users.is_active", true);
      qb.whereNull("users.tenant_id");
    }).fetch({
      require: false,
      withRelated: ["role", "tenant"],
    });

    if (!user && tenantSlug) {
      const tenant = await Tenant.where({ slug: tenantSlug, status: "ACTIVE" }).fetch({
        require: false,
      });

      if (!tenant) {
        return res.status(401).json({
          message: "Invalid tenant",
          success: false,
        });
      }

      user = await User.query((qb) => {
        qb.where("users.email", email);
        qb.where("users.is_active", true);
        qb.where("users.tenant_id", tenant.id);
      }).fetch({
        require: false,
        withRelated: ["role", "tenant"],
      });
    }

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
        success: false,
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.get("password_hash"));

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
        success: false,
      });
    }

    await user.save({ last_login: new Date() }, { patch: true });

    const authUser = buildAuthUser(user, portalCode);
    const token = signToken({
      user_id: authUser.id,
      email: authUser.email,
      role_id: authUser.role_id,
      role_name: authUser.role_name,
      tenant_id: authUser.tenant_id,
      tenant_slug: authUser.tenant?.slug || null,
      portal_code: portalCode,
    });

    return res.status(200).json({
      message: "Login successful",
      success: true,
      token,
      user: authUser,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.where({ id: req.user.user_id, is_active: true }).fetch({
      require: false,
      withRelated: ["role", "tenant"],
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      success: true,
      user: buildAuthUser(user, req.user?.portal_code || null),
      tenant: req.tenant || null,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};

module.exports = {
  login,
  getMe,
  getRedirectPath,
};
