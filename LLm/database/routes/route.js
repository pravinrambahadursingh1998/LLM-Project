const express = require("express");
const router = express.Router();

const UserController = require("../controller/user_controller");
const RegistrationController = require("../controller/resgistration_controller");
const TermsController = require("../controller/terms_controller");
const ForgotPasswordController = require("../controller/forgot_password_controller");
const AuthController = require("../controller/auth_controller");
const TenantController = require("../controller/tenant_controller");
const { authenticate } = require("../middleware/auth");
const { resolveTenant } = require("../middleware/tenant");

router.post("/auth/login", AuthController.login);
router.get("/auth/me", authenticate, resolveTenant, AuthController.getMe);

router.get("/tenants/current", authenticate, resolveTenant, TenantController.getCurrentTenant);
router.get("/tenants", authenticate, TenantController.listTenants);

router.post("/user/add_user", authenticate, resolveTenant, UserController.addUser);
router.get("/user/getAllUser", authenticate, resolveTenant, UserController.getUser);
router.get("/user/getUser/:id", authenticate, resolveTenant, UserController.getSIngleUser);
router.put("/user/updateUser", authenticate, resolveTenant, UserController.updateUser);

router.get("/terms/active", TermsController.getActiveTerms);
router.get("/registration/modules",RegistrationController.loadModules)
router.post("/registration/add_registration", RegistrationController.addRegistration);
router.post("/registration/send-email-otp", RegistrationController.sendEmailOtp);
router.post("/registration/verify-email-otp", RegistrationController.verifyEmailOtp);
router.post("/registration/send-mobile-otp", RegistrationController.sendMobileOtp);
router.post("/registration/verify-mobile-otp", RegistrationController.verifyMobileOtp);
router.post("/registration/upload-kyc", RegistrationController.uploadKycDocuments);
router.post("/registration/finalize-banking", RegistrationController.finalizeBankingOnboarding);
router.get("/registration/status/:id", RegistrationController.getRegistrationStatus);

router.post("/forgot-password/send-otp", ForgotPasswordController.sendOtp);
router.post("/forgot-password/verify-otp", ForgotPasswordController.verifyOtp);
router.post("/forgot-password/reset-password", ForgotPasswordController.resetPassword);

module.exports = router;
