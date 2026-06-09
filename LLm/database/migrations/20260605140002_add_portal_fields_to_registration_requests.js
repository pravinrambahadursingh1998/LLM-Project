/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.alterTable("registration_requests", function (table) {
    table.string("portal_code", 50).nullable();
    table.string("tenant_slug", 80).nullable();
    table.json("metadata").nullable();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.alterTable("registration_requests", function (table) {
    table.dropColumn("portal_code");
    table.dropColumn("tenant_slug");
    table.dropColumn("metadata");
  });
};
