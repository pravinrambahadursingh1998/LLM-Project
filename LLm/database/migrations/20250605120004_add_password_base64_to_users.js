/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const hasColumn = await knex.schema.hasColumn("users", "password_base64");
  
  if (!hasColumn) {
    return knex.schema.alterTable("users", function (table) {
      table.text("password_base64").nullable();
    });
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  const hasColumn = await knex.schema.hasColumn("users", "password_base64");
  
  if (hasColumn) {
    return knex.schema.alterTable("users", function (table) {
      table.dropColumn("password_base64");
    });
  }
};
