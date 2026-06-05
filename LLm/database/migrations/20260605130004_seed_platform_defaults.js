/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const existingTenant = await knex("tenants").where({ slug: "default" }).first();
  if (!existingTenant) {
    await knex("tenants").insert({
      name: "Default Organization",
      slug: "default",
      status: "ACTIVE",
      plan: "standard",
    });
  }

  const tenant = await knex("tenants").where({ slug: "default" }).first();

  const erpModules = [
    {
      code: "banking",
      name: "Banking System",
      description: "Accounts, transactions, loans, branches, and customers.",
    },
    {
      code: "hospital",
      name: "Hospital System",
      description: "Patients, doctors, appointments, wards, pharmacy, and billing.",
    },
    {
      code: "education",
      name: "School / College / University",
      description: "Students, faculty, classes, courses, fees, and examinations.",
    },
    {
      code: "attendance",
      name: "Attendance System",
      description: "Mark attendance, leave management, shifts, and biometric integration.",
    },
  ];

  for (const module of erpModules) {
    const existingModule = await knex("erp_modules").where({ code: module.code }).first();
    if (!existingModule) {
      await knex("erp_modules").insert(module);
    }
  }

  const modules = await knex("erp_modules").select("id", "code");
  for (const module of modules) {
    const existingLink = await knex("tenant_modules")
      .where({ tenant_id: tenant.id, module_id: module.id })
      .first();

    if (!existingLink) {
      await knex("tenant_modules").insert({
        tenant_id: tenant.id,
        module_id: module.id,
        is_enabled: true,
      });
    }
  }

  const roles = [
    { role_name: "SUPER_ADMIN", description: "Platform-wide administrator" },
    { role_name: "TENANT_ADMIN", description: "Tenant administrator" },
    { role_name: "ERP_USER", description: "ERP module user" },
    { role_name: "AI_USER", description: "AI workspace user" },
  ];

  for (const role of roles) {
    const existingRole = await knex("roles").where({ role_name: role.role_name }).first();
    if (!existingRole) {
      await knex("roles").insert(role);
    }
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  const tenant = await knex("tenants").where({ slug: "default" }).first();
  if (tenant) {
    await knex("tenant_modules").where({ tenant_id: tenant.id }).del();
  }

  await knex("erp_modules")
    .whereIn("code", ["banking", "hospital", "education", "attendance"])
    .del();

  await knex("roles")
    .whereIn("role_name", ["SUPER_ADMIN", "TENANT_ADMIN", "ERP_USER", "AI_USER"])
    .del();

  await knex("tenants").where({ slug: "default" }).del();
};
