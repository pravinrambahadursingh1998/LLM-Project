/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.alterTable("registration_requests", function (table) {
    // ✅ Configured to use a check constraint to avoid global type pollution in Postgres
    table
      .enum("gender", ["Male", "Female", "Other"], {
        useNative: false,
        enumName: "user_gender"
      })
      .nullable();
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
