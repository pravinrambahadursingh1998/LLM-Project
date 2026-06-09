/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.alterTable("registration_requests", function (table) {
    // ✅ Removed MySQL .unsigned() so it maps cleanly to PostgreSQL bigint
    table.bigInteger("terms_version_id").nullable();
    table.timestamp("terms_accepted_at").nullable();

    table
      .foreign("terms_version_id", "fk_terms_version")
      .references("id")
      .inTable("terms_versions");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.alterTable("registration_requests", function (table) {
    table.dropForeign("terms_version_id", "fk_terms_version");
    table.dropColumn("terms_version_id");
    table.dropColumn("terms_accepted_at");
  });
};
