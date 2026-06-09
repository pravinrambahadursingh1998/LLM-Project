/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("password_reset_otps", function (table) {
    table.bigIncrements("id").primary();

    // ✅ Removed MySQL .unsigned() to align perfectly with PostgreSQL bigint keys
    table
      .bigInteger("user_id")
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table.string("email", 255).notNullable();
    table.string("otp", 6).notNullable();
    table.timestamp("otp_expires_at").notNullable();

    table.string("reset_token", 255).nullable();
    table.timestamp("reset_token_expires_at").nullable();

    table.boolean("is_used").defaultTo(false);

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());

    table.index(["email"]);
    table.index(["reset_token"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("password_reset_otps");
};
