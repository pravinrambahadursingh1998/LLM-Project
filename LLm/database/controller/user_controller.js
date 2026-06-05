const User = require("../models/user_modal");
const bcrypt = require("bcryptjs");
const btoa = require("btoa");
const atob = require("atob");
const { scopeToTenant } = require("../utils/tenant_scope");

const addUser = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      mobile,
      role_id,
    } = req.body;

    if (!first_name || !email || !password || !role_id) {
      return res.status(400).json({
        message: "first_name, email, password, and role_id are required",
        success: false,
      });
    }

    const tenantId =
      req.user?.role_name === "SUPER_ADMIN" && req.body.tenant_id
        ? req.body.tenant_id
        : req.tenant?.id || req.user?.tenant_id;

    if (!tenantId && req.user?.role_name !== "SUPER_ADMIN") {
      return res.status(400).json({
        message: "Tenant context is required",
        success: false,
      });
    }

    const existingUser = await User.where({
      email: email.toLowerCase(),
      tenant_id: tenantId || null,
    }).fetch({ require: false });

    if (existingUser) {
      return res.status(409).json({
        message: "A user with this email already exists in this tenant",
        success: false,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await new User({
      tenant_id: tenantId || null,
      role_id,
      first_name,
      last_name: last_name || null,
      email: email.toLowerCase(),
      mobile: mobile || null,
      password_hash: hashedPassword,
      password_base64: btoa(password),
      is_active: true,
      created_by: req.user?.user_id || null,
    }).save();

    return res.status(201).json({
      message: "User added successfully",
      success: true,
      user,
    });
  } catch (error) {
    console.error("Error adding user:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

const getUser = async (req, res) => {
  try {
    const users = await scopeToTenant(User, req).fetchAll({
      withRelated: ["role", "tenant"],
    });

    const userList = users.toJSON().map((user) => ({
      id: user.id,
      tenant_id: user.tenant_id,
      tenant: user.tenant,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      mobile: user.mobile,
      role_id: user.role_id,
      role_name: user.role?.role_name || null,
      is_active: user.is_active,
      decoded_password: user.password_base64 ? atob(user.password_base64) : null,
    }));

    return res.status(200).json({
      message: "Users fetched successfully",
      success: true,
      users: userList,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

const getSIngleUser = async (req, res) => {
  try {
    const user = await scopeToTenant(User, req)
      .where({ id: req.params.id })
      .fetch({
        require: false,
        withRelated: ["role", "tenant"],
      });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "User fetched successfully",
      success: true,
      user,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

const updateUser = async (req, res) => {
  try {
    if (!req.body.id) {
      return res.status(400).json({
        message: "User ID is required",
        success: false,
      });
    }

    const userData = await scopeToTenant(User, req)
      .where({ id: req.body.id })
      .fetch({ require: false });

    if (!userData) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    const updateData = {
      first_name: req.body.first_name ?? userData.get("first_name"),
      last_name: req.body.last_name ?? userData.get("last_name"),
      email: req.body.email ? req.body.email.toLowerCase() : userData.get("email"),
      mobile: req.body.mobile ?? userData.get("mobile"),
      role_id: req.body.role_id ?? userData.get("role_id"),
      is_active: req.body.is_active ?? userData.get("is_active"),
      updated_by: req.user?.user_id || null,
    };

    if (req.body.password) {
      updateData.password_hash = await bcrypt.hash(req.body.password, 10);
      updateData.password_base64 = btoa(req.body.password);
    }

    const updatedUser = await userData.save(updateData, { patch: true });

    return res.status(200).json({
      message: "User updated successfully",
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

module.exports = { addUser, getUser, getSIngleUser, updateUser };
