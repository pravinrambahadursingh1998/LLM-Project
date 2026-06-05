const TermsVersion = require("../models/terms_version_modal");

const getActiveTerms = async (req, res) => {
  try {
    const terms = await TermsVersion.query((qb) => {
      qb.where({ is_active: true }).orderBy("created_at", "DESC");
    }).fetch();

    if (!terms) {
      return res.status(404).json({
        message: "No active terms and conditions found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Active terms fetched successfully",
      success: true,
      terms: terms.toJSON(),
    });
  } catch (error) {
    console.error("Error fetching active terms:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

module.exports = { getActiveTerms };
