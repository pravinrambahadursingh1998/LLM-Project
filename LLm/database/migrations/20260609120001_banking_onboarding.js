/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema
    .alterTable("registration_requests", function (table) {
      table
        .enum("onboarding_step", [
          "REGISTERED",
          "EMAIL_VERIFIED",
          "MOBILE_VERIFIED",
          "KYC_UPLOADED",
          "BRANCH_APPROVAL",
          "ACCOUNT_GENERATED",
          "INTERNET_BANKING_ACTIVE",
        ])
        .nullable()
        .defaultTo("REGISTERED");
      table.timestamp("email_verified_at").nullable();
      table.timestamp("mobile_verified_at").nullable();
      table.json("kyc_documents").nullable();
      table.string("account_number", 30).nullable();
      table.timestamp("internet_banking_activated_at").nullable();
    })
    .then(() =>
      knex.schema.createTable("registration_signup_otps", function (table) {
        table.bigIncrements("id").primary();
        table
          .bigInteger("registration_id")
          .unsigned()
          .notNullable()
          .references("id")
          .inTable("registration_requests")
          .onDelete("CASCADE");
        table.enum("channel", ["email", "mobile"]).notNullable();
        table.string("otp", 6).notNullable();
        table.timestamp("otp_expires_at").notNullable();
        table.boolean("is_used").defaultTo(false);
        table.timestamp("created_at").defaultTo(knex.fn.now());
      })
    );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists("registration_signup_otps")
    .then(() =>
      knex.schema.alterTable("registration_requests", function (table) {
        table.dropColumn("onboarding_step");
        table.dropColumn("email_verified_at");
        table.dropColumn("mobile_verified_at");
        table.dropColumn("kyc_documents");
        table.dropColumn("account_number");
        table.dropColumn("internet_banking_activated_at");
      })
    );
};
