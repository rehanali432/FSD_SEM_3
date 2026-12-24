import User from "../models/User.js";
import { signAuthToken } from "../utils/jwt.js";
import { AppError } from "../middleware/errorHandler.js";

export async function register(req, res) {
  const { name, email, password, rollNumber, department, semester } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const passwordHash = await User.hashPassword(password);

  // Never trust client-supplied role during self-registration
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: "student",
    rollNumber: rollNumber || "",
    department: department || "Computer Science",
    semester: semester || 3,
  });

  const token = signAuthToken(user);

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: {
      token,
      user,
    },
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("This account is currently deactivated. Contact an administrator.", 403);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signAuthToken(user);

  res.json({
    success: true,
    message: "Logged in successfully",
    data: {
      token,
      user,
    },
  });
}

export async function getCurrentUser(req, res) {
  res.json({
    success: true,
    data: {
      user: req.user,
    },
  });
}

export async function updateProfile(req, res) {
  const allowedFields = ["name", "rollNumber", "department", "semester", "bio"];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: {
      user: updatedUser,
    },
  });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!user) {
    throw new AppError("User account not found", 404);
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new AppError("Current password is incorrect", 401);
  }

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  res.json({
    success: true,
    message: "Password updated successfully",
  });
}
