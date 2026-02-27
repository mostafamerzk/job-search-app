import { Company } from "../DB/Models/company.js";
import { User } from "../DB/Models/user.js";
import { verifyToken } from "../utils/token/token.js";

const ALLOWED_PATHS = [
  "/profile/sendOtp",
  "/profile/verifyOtp",
  "/company/sendOtp",
  "/company/verifyOtp",
  "/graphql",
];

export const isAuthenticated = async (req, res, next) => {
  try {
    const { authorization } = req.headers;

    // Validate Authorization Header
    if (!authorization) {
      return next(new Error("Authorization header required", { cause: 401 }));
    }

    const [bearer, token] = authorization.split(" ");
    if (bearer !== "Bearer" || !token) {
      return next(new Error("Invalid token format", { cause: 401 }));
    }

    // Verify and Decode Token
    const decoded = verifyToken({ token });

    if (!decoded.id) {
      return next(new Error("Invalid token", { cause: 401 }));
    }

    // Fetch User from Database
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return next(new Error("User not found", { cause: 404 }));
    }

    // Check Account Confirmation
    if (!user.isConfirmed) {
      return next(new Error("Email not activated", { cause: 400 }));
    }

    // Fetch Associated Company (if user has one)
    const company = await Company.findOne({ createdBy: user._id });

    // If company is required for authentication, handle its validation
    if (company) {
      if (company.deletedAt) {
        if (!ALLOWED_PATHS.some((path) => req.originalUrl.startsWith(path)))
          return next(
            new Error("Company account is deleted. Please reactivate.", {
              cause: 403,
            }),
          );
      }

      if (company.bannedAt) {
        if (!ALLOWED_PATHS.some((path) => req.originalUrl.startsWith(path)))
          return next(
            new Error("Company is banned from the system.", { cause: 403 }),
          );
      }
    }

    // Validate Token Freshness
    const tokenIssuedAt = decoded.iat * 1000; // Convert to milliseconds
    if (user.changeCredentialTime?.getTime() > tokenIssuedAt) {
      if (!ALLOWED_PATHS.some((path) => req.originalUrl.startsWith(path))) {
        return next(
          new Error("Session expired. Please login.", { cause: 401 }),
        );
      }
    }

    // Validate if User is Banned
    if (user.bannedAt) {
      return next(new Error("User is banned from the system.", { cause: 403 }));
    }

    // Attach User and Company (if exists) to Request
    req.user = user;
    req.company = company; // This allows access to company details in other middleware/controllers

    next();
  } catch (error) {
    next(error);
  }
};
