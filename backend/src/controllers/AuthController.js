const AuthService = require('../services/AuthService');
const { successResponse, errorResponse } = require('../utils/response');

class AuthController {
  static async register(req, res) {
    try {
      const result = await AuthService.register(req.body);
      successResponse(res, 'Registrasi berhasil', result, 201);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async login(req, res) {
    try {
      const result = await AuthService.login(req.body);
      successResponse(res, 'Login berhasil', result);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async getProfile(req, res) {
    try {
      const user = await AuthService.getUserProfile(req.user.id);
      successResponse(res, 'Data profil berhasil diambil', user);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async updateProfile(req, res) {
    try {
      const { username, email } = req.body;
      const profile_image = req.file ? req.file.filename : undefined;
      
      const result = await AuthService.updateProfile(req.user.id, {
        username,
        email,
        profile_image
      });
      
      successResponse(res, 'Profil berhasil diperbarui', result);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async updatePassword(req, res) {
    try {
      const result = await AuthService.updatePassword(req.user.id, req.body);
      successResponse(res, result.message);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }
}

module.exports = AuthController;