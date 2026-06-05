/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("tenant_modules", function (table) {
    table.bigIncrements("id").primary();

    table
      .bigInteger("tenant_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("tenants")
      .onDelete("CASCADE");

    table
      .bigInteger("module_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("erp_modules")
      .onDelete("CASCADE");

    table.boolean("is_enabled").defaultTo(true);
    table.json("settings_json").nullable();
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
