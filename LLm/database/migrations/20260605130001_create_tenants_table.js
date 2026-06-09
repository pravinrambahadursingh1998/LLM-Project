/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("tenants", function (table) {
    table.bigIncrements("id").primary();
    table.string("name", 150).notNullable();
    table.string("slug", 80).notNullable().unique();
    
    // 1. Configured to use a check constraint to avoid global type pollution in Postgres
    table
      .enum("status", ["ACTIVE", "SUSPENDED", "PENDING"], {
        useNative: false,
        enumName: "tenant_status"
      })
      .defaultTo("ACTIVE");
      
    table.string("plan", 50).defaultTo("standard");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    
    // 2. Fixed MySQL specific 'ON UPDATE' syntax to standard Postgres compatibility
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("tenants");
};
