function scopeToTenant(Model, req) {
  if (!req.tenant?.id) {
    return Model;
  }

  return Model.where({ tenant_id: req.tenant.id });
}

function canAccessTenant(req, tenantId) {
  if (!req.user) {
    return false;
  }

  if (req.user.role_name === "SUPER_ADMIN") {
    return true;
  }

  return req.user.tenant_id === tenantId;
}

module.exports = {
  scopeToTenant,
  canAccessTenant,
};
