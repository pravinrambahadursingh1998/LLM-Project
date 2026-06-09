/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const defaultTenant = await knex("tenants").where({ slug: "default" }).first();
  const hasLastLogin = await knex.schema.hasColumn("users", "last_login");
  const hasTenantId = await knex.schema.hasColumn("users", "tenant_id");

  await knex.schema.alterTable("users", function (table) {
    // 1. Only add tenant_id if it doesn't exist yet
    if (!hasTenantId) {
      table
        .bigInteger("tenant_id")
        .nullable()
        .references("id")
        .inTable("tenants")
        .onDelete("CASCADE");
    }

    // 2. Add as new if missing, or alter if it somehow exists
    if (!hasLastLogin) {
      table.timestamp("last_login").nullable();
    } else {
      table.timestamp("last_login").nullable().alter();
    }
  });

  if (defaultTenant && !hasTenantId) {
    await knex("users").whereNull("tenant_id").update({ tenant_id: defaultTenant.id });
  }

  await knex.schema.alterTable("users", function (table) {
    // Check constraint name before dropping to safely migrate
    table.dropUnique([], "users_email_unique");
    table.unique(["tenant_id", "email"], "users_tenant_email_unique");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.alterTable("users", function (table) {
    table.dropUnique([], "users_tenant_email_unique");
    table.unique(["email"], "users_email_unique");
    table.dropForeign(["tenant_id"]);
    table.dropColumn("tenant_id");
    table.dropColumn("last_login");
  });
};
