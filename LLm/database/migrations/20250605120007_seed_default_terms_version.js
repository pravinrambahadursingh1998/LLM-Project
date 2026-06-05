/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  const existing = await knex("terms_versions").where({ version: "1.0" }).first();
  if (existing) return;

  await knex("terms_versions").insert({
    version: "1.0",
    content:
      "By creating an account, you agree to use this application responsibly and keep your login credentials secure. We may update these terms from time to time, and continued use of the service constitutes acceptance of the updated terms.",
    is_active: true,
    created_at: knex.fn.now(),
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex("terms_versions").where({ version: "1.0" }).del();
};
