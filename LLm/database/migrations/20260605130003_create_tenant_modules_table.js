/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("tenant_modules", function (table) {
    table.bigIncrements("id").primary();

    // 1. Removed MySQL .unsigned() to match PostgreSQL bigint types perfectly
    table
      .bigInteger("tenant_id")
      .notNullable()
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");

    table
      .bigInteger("module_id")
      .notNullable()
      .references("id")
      .inTable("erp_modules")
      .onDelete("CASCADE");

    table.boolean("is_enabled").defaultTo(true);
    
    // 2. Swapped to jsonb for faster lookups and better indexing performance in Postgres
    table.jsonb("settings_json").nullable();
    
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.unique(["tenant_id", "module_id"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("tenant_modules");
};
