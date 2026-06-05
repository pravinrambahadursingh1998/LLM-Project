/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.alterTable("registration_requests", function (table) {
    table.enum("gender", ["Male", "Female", "Other"]).nullable();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.alterTable("registration_requests", function (table) {
    table.dropColumn("gender");
  });
};
