/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("terms_versions", function (table) {
    table.bigIncrements("id").primary();
    table.string("version", 20).notNullable();
    
    // ✅ Replaced MySQL "LONGTEXT" with standard PostgreSQL text type
    table.text("content").notNullable(); 
    
    table.boolean("is_active").defaultTo(true);
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("terms_versions");
};
