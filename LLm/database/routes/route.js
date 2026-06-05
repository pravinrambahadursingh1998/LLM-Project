const express = require('express');
const router = express.Router();

const UserController = require('../controller/user_controller')
const RegistrationController = require('../controller/resgistration_controller')
const TermsController = require('../controller/terms_controller')
const ForgotPasswordController = require('../controller/forgot_password_controller')

router.post('/user/add_user', UserController.addUser)
router.get('/user/getAllUser', UserController.getUser)
router.get('/user/getUser/:id', UserController.getSIngleUser)
router.put('/user/updateUser', UserController.updateUser)

router.get('/terms/active', TermsController.getActiveTerms)
router.post('/registration/add_registration', RegistrationController.addRegistration)

router.post('/forgot-password/send-otp', ForgotPasswordController.sendOtp)
router.post('/forgot-password/verify-otp', ForgotPasswordController.verifyOtp)
router.post('/forgot-password/reset-password', ForgotPasswordController.resetPassword)

module.exports = router;