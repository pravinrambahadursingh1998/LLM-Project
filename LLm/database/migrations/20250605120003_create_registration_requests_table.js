/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("registration_requests", function (table) {
    table.bigIncrements("id").primary();

    table.string("first_name", 100).notNullable();
    table.string("last_name", 100);

    table.string("email", 255).notNullable();
    table.string("mobile", 20);

    table.string("password_hash", 255).notNullable();

    // PostgreSQL handles enums beautifully via standard text check constraints
    table
      .enum("status", ["PENDING", "APPROVED", "REJECTED"], {
        useNative: false, // Avoids creating global custom types in Postgres schema
        enumName: "registration_status"
      })
      .defaultTo("PENDING");

    table
      .bigInteger("approved_by")
      .nullable()
      .references("id")
      .inTable("users");
    table.timestamp("approved_at").nullable();

    table
      .bigInteger("rejected_by")
      .nullable()
      .references("id")
      .inTable("users");
    table.timestamp("rejected_at").nullable();

    table.text("rejection_reason").nullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("registration_requests");
};
