const bcrypt = require("bcryptjs");

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const defaultTenant = await knex("tenants").where({ slug: "default" }).first();
  const roles = await knex("roles").select("id", "role_name");
  const roleMap = Object.fromEntries(roles.map((role) => [role.role_name, role.id]));

  const demoUsers = [
    {
      tenant_id: defaultTenant?.id ?? null,
      role_id: roleMap.TENANT_ADMIN,
      first_name: "Tenant",
      last_name: "Admin",
      email: "admin@default.com",
      password: "admin123",
    },
    {
      tenant_id: defaultTenant?.id ?? null,
      role_id: roleMap.AI_USER,
      first_name: "AI",
      last_name: "User",
      email: "ai@default.com",
      password: "ai123456",
    },
    {
      tenant_id: defaultTenant?.id ?? null,
      role_id: roleMap.ERP_USER,
      first_name: "ERP",
      last_name: "User",
      email: "erp@default.com",
      password: "erp123456",
    },
    {
      tenant_id: null,
      role_id: roleMap.SUPER_ADMIN,
      first_name: "Super",
      last_name: "Admin",
      email: "super@platform.com",
      password: "super123456",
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
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex("users")
    .whereIn("email", [
      "admin@default.com",
      "ai@default.com",
      "erp@default.com",
      "super@platform.com",
    ])
    .del();
};
