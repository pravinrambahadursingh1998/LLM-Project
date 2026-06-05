/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const defaultTenant = await knex("tenants").where({ slug: "default" }).first();

  await knex.schema.alterTable("users", function (table) {
    table
      .bigInteger("tenant_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");
    table.timestamp("last_login").nullable();
  });

  if (defaultTenant) {
    await knex("users").whereNull("tenant_id").update({ tenant_id: defaultTenant.id });
  }

  await knex.schema.alterTable("users", function (table) {
    table.dropUnique(["email"]);
    table.unique(["tenant_id", "email"], "users_tenant_email_unique");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.alterTable("users", function (table) {
    table.dropUnique(["tenant_id", "email"], "users_tenant_email_unique");
    table.unique(["email"]);
    table.dropForeign(["tenant_id"]);
    table.dropColumn("tenant_id");
    table.dropColumn("last_login");
  });
};
