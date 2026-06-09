const Registration = require("../models/resgistration_modal");
const TermsVersion = require("../models/terms_version_modal");
const loadmodule = require("../models/erp_module_modal")
const bcrypt = require("bcryptjs");


const loadModules = (req, res) => {
  loadmodule.fetchAll()
    .then((modules) => {
      return res.status(200).json({
        message: "Module Fetched Successfully",
        success: true,
        data:modules
      });
    })
    .catch((error) => {
      console.error("Error loading modules:", error);

      return res.status(500).json({
        message: "Server Error",
        success: false,
        data:error
      });
    });
};

const addRegistration = async (req, res) => {
  console.log('req.body', req.body);
  // return false
  try {
   
    if (!req.body.first_name || !req.body.email || !req.body.password || !req.body.terms_version_id) {
      return res.status(400).json({
        message:
          "Please fill all the required details",
        success: false,
      });
    }

    const termsVersion = await TermsVersion.where({
      id: req.body.terms_version_id,
      is_active: true,
    }).fetch();

    if (!termsVersion) {
      return res.status(400).json({
        message: "Please accept the terms and conditions",
        success: false,
      });
    }

    const existingRequest = await Registration.where({ email: req.body.email }).fetch({
      require: false,
    });

    if (existingRequest) {
      return res.status(409).json({
        message: "You have already submitted a registration request with this email",
        success: false,
      });
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const base_64_password = btoa(req.body.password);

    const registration = await new Registration({
      first_name: req.body.first_name,
      last_name: req.body.last_name || null,
      email: req.body.email,
      mobile: req.body.mobile || null,
      gender: req.body.gender || null,
      password_hash: passwordHash,
      password_base64: base_64_password,
      terms_version_id: req.body.terms_version_id,
      terms_accepted_at: new Date(),
      status: "PENDING",
    }).save();

    return res.status(201).json({
      message: "Registration request submitted successfully please wait for approval You Will Get An Email When Your Account Is Approved",
      success: true,
      registration,
    });
  } catch (error) {
    console.error("Error adding registration:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

module.exports = {
  addRegistration, loadModules
};
