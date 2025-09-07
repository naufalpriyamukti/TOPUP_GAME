const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

class AuthService {
  static async register({ username, email, password, role = 'user' }) {
    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new Error('Email sudah terdaftar');
    }

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      throw new Error('Username sudah digunakan');
    }

    // Create new user
    const user = await User.create({ username, email, password, role });
    
    // Generate JWT token
    const token = generateToken({ userId: user.id, role: user.role });
    
    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      token
    };
  }

  static async login({ login, password }) {
    // Find user by email or username
    let user = await User.findByEmail(login);
    if (!user) {
      user = await User.findByUsername(login);
    }

    if (!user) {
      throw new Error('Username atau email tidak ditemukan');
    }

    // Verify password
    const isValidPassword = await User.comparePassword(password, user.password);
    if (!isValidPassword) {
      throw new Error('Password salah');
    }

    // Generate JWT token
    const token = generateToken({ userId: user.id, role: user.role });
    
    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      token
    };
  }

  static async getUserProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User tidak ditemukan');
    }
    
    return user;
  }

  static async updateProfile(userId, { username, email, profile_image }) {
    // Check if email is already used by other users
    if (email) {
      const existingUser = await User.findByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        throw new Error('Email sudah digunakan oleh user lain');
      }
    }

    // Check if username is already used by other users
    if (username) {
      const existingUsername = await User.findByUsername(username);
      if (existingUsername && existingUsername.id !== userId) {
        throw new Error('Username sudah digunakan oleh user lain');
      }
    }

    const updatedUser = await User.update(userId, { username, email, profile_image });
    if (!updatedUser) {
      throw new Error('Gagal memperbarui profil');
    }

    return updatedUser;
  }

  static async updatePassword(userId, { currentPassword, newPassword }) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User tidak ditemukan');
    }

    // Verify current password
    const isValidPassword = await User.comparePassword(currentPassword, user.password);
    if (!isValidPassword) {
      throw new Error('Password saat ini salah');
    }

    // Update password
    await User.updatePassword(userId, newPassword);
    
    return { message: 'Password berhasil diperbarui' };
  }
}

module.exports = AuthService;