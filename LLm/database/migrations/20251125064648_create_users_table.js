/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const hasTable = await knex.schema.hasTable("users");
  
  if (!hasTable) {
    return knex.schema.createTable("users", function (table) {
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
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  const hasTable = await knex.schema.hasTable("users");
  
  if (hasTable) {
    return knex.schema.dropTable("users");
  }
};
