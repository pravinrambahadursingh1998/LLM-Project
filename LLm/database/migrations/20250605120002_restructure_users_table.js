/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  // 1. In PostgreSQL, use CASCADE to drop a table and its dependent constraints automatically
  await knex.schema.raw('DROP TABLE IF EXISTS "users" CASCADE');

  await knex.schema.createTable("users", function (table) {
    table.bigIncrements("id").primary();

    table
      .bigInteger("role_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("roles");

    table.string("first_name", 100).notNullable();
    table.string("last_name", 100);

    table.string("email", 255).notNullable().unique();
    table.string("mobile", 20);

    table.string("password_hash", 255).notNullable();
    table.text("password_base64").nullable();

    table.boolean("is_active").defaultTo(true);

    table.bigInteger("created_by").unsigned().nullable();
    table.bigInteger("updated_by").unsigned().nullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());
    // 2. Fixed MySQL specific 'ON UPDATE' syntax to standard Postgres compatibility
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  // 1. Using CASCADE here as well to safely drop dependencies
  await knex.schema.raw('DROP TABLE IF EXISTS "users" CASCADE');

  await knex.schema.createTable("users", function (table) {
    table.increments("id").primary();
    table.string("name", 255).notNullable();
    table.string("email", 255).notNullable().unique();
    table.string("password", 255).notNullable();
    table.text("password_base64");
    table.string("contact_no", 20);
    table.string("address1", 255);
    table.string("address2", 255);
    table.string("city", 100);
    table.string("state", 100);
    table.string("country", 100);
    table.text("image");
    table.string("role", 100).notNullable();
    table.timestamp("last_login");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};
