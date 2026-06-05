/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("tenants", function (table) {
    table.bigIncrements("id").primary();
    table.string("name", 150).notNullable();
    table.string("slug", 80).notNullable().unique();
    table.enum("status", ["ACTIVE", "SUSPENDED", "PENDING"]).defaultTo("ACTIVE");
    table.string("plan", 50).defaultTo("standard");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table
      .timestamp("updated_at")
      .defaultTo(knex.raw("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"));
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("tenants");
};
