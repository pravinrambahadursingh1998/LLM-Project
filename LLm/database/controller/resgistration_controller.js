const Registration = require("../models/resgistration_modal");
const RegistrationSignupOtp = require("../models/registration_signup_otp_modal");
const TermsVersion = require("../models/terms_version_modal");
const loadmodule = require("../models/erp_module_modal")
const bcrypt = require("bcryptjs");

const OTP_EXPIRY_MINUTES = 10;
const BANKING_PORTAL = "banking";

const ONBOARDING_STEPS = [
  "REGISTERED",
  "EMAIL_VERIFIED",
  "MOBILE_VERIFIED",
  "KYC_UPLOADED",
  "BRANCH_APPROVAL",
  "ACCOUNT_GENERATED",
  "INTERNET_BANKING_ACTIVE",
];

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

const parseMetadata = (metadata) => {
  if (!metadata) {
    return {};
  }

  if (typeof metadata === "object") {
    return metadata;
  }

  try {
    return JSON.parse(metadata);
  } catch {
    return {};
  }
};

const sanitizeRegistration = (registration) => {
  const data = registration.toJSON ? registration.toJSON() : registration;

  return {
    id: data.id,
    first_name: data.first_name,
    last_name: data.last_name,
    email: data.email,
    mobile: data.mobile,
    portal_code: data.portal_code,
    tenant_slug: data.tenant_slug,
    metadata: parseMetadata(data.metadata),
    status: data.status,
    onboarding_step: data.onboarding_step || "REGISTERED",
    email_verified_at: data.email_verified_at,
    mobile_verified_at: data.mobile_verified_at,
    account_number: data.account_number,
    internet_banking_activated_at: data.internet_banking_activated_at,
    created_at: data.created_at,
  };
};

const getRegistrationById = async (registrationId) => {
  return Registration.where({ id: registrationId }).fetch({ require: false });
};

const ensureBankingRegistration = (registration) => {
  if (!registration) {
    return { ok: false, status: 404, message: "Registration request not found" };
  }

  if (registration.get("portal_code") !== BANKING_PORTAL) {
    return { ok: false, status: 400, message: "This onboarding flow is only available for banking registrations" };
  }

  return { ok: true, registration };
};

const invalidateExistingOtps = async (registrationId, channel) => {
  await RegistrationSignupOtp.query((qb) => {
    qb.where({ registration_id: registrationId, channel, is_used: false });
  }).save({ is_used: true }, { patch: true, require: false });
};

const createSignupOtp = async (registrationId, channel) => {
  const otp = generateOtp();
  const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await invalidateExistingOtps(registrationId, channel);

  await new RegistrationSignupOtp({
    registration_id: registrationId,
    channel,
    otp,
    otp_expires_at: otpExpiresAt,
    is_used: false,
  }).save();

  return otp;
};

const verifySignupOtp = async (registrationId, channel, otpValue) => {
  const record = await RegistrationSignupOtp.query((qb) => {
    qb.where({
      registration_id: registrationId,
      channel,
      otp: otpValue,
      is_used: false,
    }).orderBy("created_at", "desc");
  }).fetch({ require: false });

  if (!record) {
    return { ok: false, message: "Invalid OTP" };
  }

  if (new Date(record.get("otp_expires_at")) < new Date()) {
    return { ok: false, message: "OTP has expired. Please request a new one." };
  }

  await record.save({ is_used: true }, { patch: true });
  return { ok: true };
};

const generateAccountNumber = (registrationId, metadata) => {
  const branchCode = metadata.branchCode || "BR000";
  const branchDigits = branchCode.replace(/\D/g, "").slice(-3).padStart(3, "0");
  const idPart = String(registrationId).padStart(6, "0");
  return `${branchDigits}${idPart}`;
};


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
  try {
    if (!req.body.first_name || !req.body.email || !req.body.password || !req.body.terms_version_id) {
      return res.status(400).json({
        message: "Please fill all the required details",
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

    const email = req.body.email.trim().toLowerCase();
    const portalCode = req.body.portal_code || null;
    const tenantSlug = req.body.tenant_slug || null;
    const isBankingPortal = portalCode === BANKING_PORTAL;

    const existingRequest = await Registration.query((qb) => {
      qb.where("email", email);
      if (portalCode) {
        qb.where("portal_code", portalCode);
      }
    }).fetch({ require: false });

    if (existingRequest) {
      const existingStep = existingRequest.get("onboarding_step") || "REGISTERED";

      if (
        isBankingPortal &&
        existingStep !== "INTERNET_BANKING_ACTIVE" &&
        existingRequest.get("status") !== "REJECTED"
      ) {
        return res.status(200).json({
          success: true,
          message: "Resuming your existing banking registration.",
          registration: sanitizeRegistration(existingRequest),
          resumed: true,
        });
      }

      return res.status(409).json({
        message: "You have already submitted a registration request with this email for this portal",
        success: false,
      });
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const base_64_password = btoa(req.body.password);

    const registration = await new Registration({
      first_name: req.body.first_name,
      last_name: req.body.last_name || null,
      email,
      mobile: req.body.mobile || null,
      gender: req.body.gender || null,
      password_hash: passwordHash,
      password_base64: base_64_password,
      terms_version_id: req.body.terms_version_id,
      terms_accepted_at: new Date(),
      portal_code: portalCode,
      tenant_slug: tenantSlug,
      metadata: req.body.metadata ? JSON.stringify(req.body.metadata) : null,
      status: "PENDING",
      onboarding_step: isBankingPortal ? "REGISTERED" : null,
    }).save();

    const message = isBankingPortal
      ? "Registration saved. Please verify your email to continue."
      : "Registration request submitted successfully. Please wait for approval. You will get an email when your account is approved.";

    return res.status(201).json({
      message,
      success: true,
      registration: sanitizeRegistration(registration),
    });
  } catch (error) {
    console.error("Error adding registration:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

const sendEmailOtp = async (req, res) => {
  try {
    const registrationId = req.body.registration_id;
    const registration = await getRegistrationById(registrationId);
    const check = ensureBankingRegistration(registration);

    if (!check.ok) {
      return res.status(check.status).json({ success: false, message: check.message });
    }

    const otp = await createSignupOtp(registrationId, "email");
    console.log(`[Bank Signup] Email OTP for ${registration.get("email")}: ${otp}`);

    return res.status(200).json({
      success: true,
      message: "Verification code sent to your email address.",
    });
  } catch (error) {
    console.error("Error sending email OTP:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const verifyEmailOtp = async (req, res) => {
  try {
    const { registration_id: registrationId, otp } = req.body;

    if (!registrationId || !otp) {
      return res.status(400).json({ success: false, message: "Registration ID and OTP are required" });
    }

    const registration = await getRegistrationById(registrationId);
    const check = ensureBankingRegistration(registration);

    if (!check.ok) {
      return res.status(check.status).json({ success: false, message: check.message });
    }

    const otpResult = await verifySignupOtp(registrationId, "email", otp);

    if (!otpResult.ok) {
      return res.status(400).json({ success: false, message: otpResult.message });
    }

    await registration.save(
      {
        onboarding_step: "EMAIL_VERIFIED",
        email_verified_at: new Date(),
      },
      { patch: true }
    );

    const updated = await getRegistrationById(registrationId);

    return res.status(200).json({
      success: true,
      message: "Email verified successfully.",
      registration: sanitizeRegistration(updated),
    });
  } catch (error) {
    console.error("Error verifying email OTP:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const sendMobileOtp = async (req, res) => {
  try {
    const registrationId = req.body.registration_id;
    const registration = await getRegistrationById(registrationId);
    const check = ensureBankingRegistration(registration);

    if (!check.ok) {
      return res.status(check.status).json({ success: false, message: check.message });
    }

    if (registration.get("onboarding_step") !== "EMAIL_VERIFIED") {
      return res.status(400).json({
        success: false,
        message: "Please verify your email before verifying your mobile number.",
      });
    }

    const mobile = registration.get("mobile");

    if (!mobile) {
      return res.status(400).json({ success: false, message: "Mobile number is missing on this registration." });
    }

    const otp = await createSignupOtp(registrationId, "mobile");
    console.log(`[Bank Signup] Mobile OTP for ${mobile}: ${otp}`);

    return res.status(200).json({
      success: true,
      message: "Verification code sent to your mobile number.",
    });
  } catch (error) {
    console.error("Error sending mobile OTP:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const verifyMobileOtp = async (req, res) => {
  try {
    const { registration_id: registrationId, otp } = req.body;

    if (!registrationId || !otp) {
      return res.status(400).json({ success: false, message: "Registration ID and OTP are required" });
    }

    const registration = await getRegistrationById(registrationId);
    const check = ensureBankingRegistration(registration);

    if (!check.ok) {
      return res.status(check.status).json({ success: false, message: check.message });
    }

    const otpResult = await verifySignupOtp(registrationId, "mobile", otp);

    if (!otpResult.ok) {
      return res.status(400).json({ success: false, message: otpResult.message });
    }

    await registration.save(
      {
        onboarding_step: "MOBILE_VERIFIED",
        mobile_verified_at: new Date(),
      },
      { patch: true }
    );

    const updated = await getRegistrationById(registrationId);

    return res.status(200).json({
      success: true,
      message: "Mobile number verified successfully.",
      registration: sanitizeRegistration(updated),
    });
  } catch (error) {
    console.error("Error verifying mobile OTP:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const uploadKycDocuments = async (req, res) => {
  try {
    const { registration_id: registrationId, documents } = req.body;

    if (!registrationId || !documents) {
      return res.status(400).json({ success: false, message: "Registration ID and documents are required" });
    }

    const requiredDocs = ["idProof", "addressProof", "photo"];
    const missingDocs = requiredDocs.filter((key) => !documents[key]?.name);

    if (missingDocs.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Please upload all required documents: ${missingDocs.join(", ")}`,
      });
    }

    const registration = await getRegistrationById(registrationId);
    const check = ensureBankingRegistration(registration);

    if (!check.ok) {
      return res.status(check.status).json({ success: false, message: check.message });
    }

    if (registration.get("onboarding_step") !== "MOBILE_VERIFIED") {
      return res.status(400).json({
        success: false,
        message: "Please verify your mobile number before uploading KYC documents.",
      });
    }

    const kycDocuments = {
      idProof: { name: documents.idProof.name, uploadedAt: new Date().toISOString() },
      addressProof: { name: documents.addressProof.name, uploadedAt: new Date().toISOString() },
      photo: { name: documents.photo.name, uploadedAt: new Date().toISOString() },
    };

    await registration.save(
      {
        onboarding_step: "KYC_UPLOADED",
        kyc_documents: JSON.stringify(kycDocuments),
      },
      { patch: true }
    );

    const updated = await getRegistrationById(registrationId);

    return res.status(200).json({
      success: true,
      message: "KYC documents uploaded successfully. Your application is sent for branch approval.",
      registration: sanitizeRegistration(updated),
    });
  } catch (error) {
    console.error("Error uploading KYC documents:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const finalizeBankingOnboarding = async (req, res) => {
  try {
    const registrationId = req.body.registration_id;
    const registration = await getRegistrationById(registrationId);
    const check = ensureBankingRegistration(registration);

    if (!check.ok) {
      return res.status(check.status).json({ success: false, message: check.message });
    }

    const currentStep = registration.get("onboarding_step");

    if (!["KYC_UPLOADED", "BRANCH_APPROVAL"].includes(currentStep)) {
      return res.status(400).json({
        success: false,
        message: "Please complete KYC upload before branch approval.",
      });
    }

    const metadata = parseMetadata(registration.get("metadata"));
    const accountNumber = generateAccountNumber(registrationId, metadata);
    const now = new Date();

    await registration.save(
      {
        onboarding_step: "INTERNET_BANKING_ACTIVE",
        status: "APPROVED",
        approved_at: now,
        account_number: accountNumber,
        internet_banking_activated_at: now,
      },
      { patch: true }
    );

    const updated = await getRegistrationById(registrationId);

    return res.status(200).json({
      success: true,
      message: "Account opened successfully. Internet banking is now active.",
      registration: sanitizeRegistration(updated),
    });
  } catch (error) {
    console.error("Error finalizing banking onboarding:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const getRegistrationStatus = async (req, res) => {
  try {
    const registrationId = req.params.id;
    const registration = await getRegistrationById(registrationId);
    const check = ensureBankingRegistration(registration);

    if (!check.ok) {
      return res.status(check.status).json({ success: false, message: check.message });
    }

    return res.status(200).json({
      success: true,
      registration: sanitizeRegistration(registration),
      steps: ONBOARDING_STEPS,
    });
  } catch (error) {
    console.error("Error fetching registration status:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

module.exports = {
  addRegistration, loadModules
  sendEmailOtp,
  verifyEmailOtp,
  sendMobileOtp,
  verifyMobileOtp,
  uploadKycDocuments,
  finalizeBankingOnboarding,
  getRegistrationStatus,
};
