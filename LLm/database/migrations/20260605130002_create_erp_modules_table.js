/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("erp_modules", function (table) {
    table.bigIncrements("id").primary();
    table.string("code", 50).notNullable().unique();
    table.string("name", 150).notNullable();
    table.string("description", 255);
    table.boolean("is_active").defaultTo(true);
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("erp_modules");
};
