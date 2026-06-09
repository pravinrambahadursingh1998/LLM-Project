const bcrypt = require("bcryptjs");

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const moduleTenants = [
    { name: "Banking Organization", slug: "banking", plan: "banking" },
    { name: "Hospital Organization", slug: "hospital", plan: "hospital" },
    { name: "Education Institution", slug: "education", plan: "education" },
    { name: "Attendance Organization", slug: "attendance", plan: "attendance" },
    { name: "AI Workspace", slug: "ai", plan: "ai" },
  ];

  for (const tenant of moduleTenants) {
    const existing = await knex("tenants").where({ slug: tenant.slug }).first();
    if (!existing) {
      await knex("tenants").insert({ ...tenant, status: "ACTIVE" });
    }
  }

  const tenants = await knex("tenants")
    .whereIn("slug", moduleTenants.map((t) => t.slug))
    .select("id", "slug");

  const modules = await knex("erp_modules").select("id", "code");
  const moduleMap = Object.fromEntries(modules.map((m) => [m.code, m.id]));
  const roles = await knex("roles").select("id", "role_name");
  const roleMap = Object.fromEntries(roles.map((r) => [r.role_name, r.id]));

  for (const tenant of tenants) {
    const moduleId = moduleMap[tenant.slug];
    if (moduleId) {
      const link = await knex("tenant_modules")
        .where({ tenant_id: tenant.id, module_id: moduleId })
        .first();

      if (!link) {
        await knex("tenant_modules").insert({
          tenant_id: tenant.id,
          module_id: moduleId,
          is_enabled: true,
        });
      }
    }

    const demoUsers = [
      {
        tenant_id: tenant.id,
        role_id:
          tenant.slug === "ai"
            ? roleMap.AI_USER
            : tenant.slug === "banking"
              ? roleMap.TENANT_ADMIN
              : roleMap.ERP_USER,
        first_name: tenant.slug.charAt(0).toUpperCase() + tenant.slug.slice(1),
        last_name: "Demo",
        email: `demo@${tenant.slug}.com`,
        password: "demo123456",
      },
    ];

    for (const user of demoUsers) {
      const existingUser = await knex("users")
        .where({ email: user.email, tenant_id: user.tenant_id })
        .first();

      if (existingUser) {
        continue;
      }

      const passwordHash = await bcrypt.hash(user.password, 10);
      await knex("users").insert({
        tenant_id: user.tenant_id,
        role_id: user.role_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        password_hash: passwordHash,
        is_active: true,
      });
    }
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  const slugs = ["banking", "hospital", "education", "attendance", "ai"];
  const tenants = await knex("tenants").whereIn("slug", slugs).select("id");

  for (const tenant of tenants) {
    await knex("tenant_modules").where({ tenant_id: tenant.id }).del();
    await knex("users").where({ tenant_id: tenant.id }).del();
  }

  await knex("tenants").whereIn("slug", slugs).del();
};
