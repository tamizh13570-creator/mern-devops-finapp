const Category = require('./category.model');
const User = require('../auth/auth.model');

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

class CategoryService {
  normalizeColor(color) {
    if (typeof color !== 'string') return null;
    const trimmed = color.trim();
    return HEX_COLOR_REGEX.test(trimmed) ? trimmed : null;
  }

  async getUserColorOverrides(userId) {
    if (!userId) return {};
    const user = await User.findById(userId).select('categoryColors').lean();
    if (!user || !user.categoryColors) return {};
    if (user.categoryColors instanceof Map) {
      return Object.fromEntries(user.categoryColors);
    }
    return user.categoryColors;
  }

  applyColorOverride(category, colorOverrides = {}) {
    if (!category) return category;
    const obj = typeof category.toObject === 'function' ? category.toObject() : { ...category };
    const override = colorOverrides[obj._id.toString()];
    if (override) {
      obj.color = override;
    }
    return obj;
  }

  async getCategories(userId, type) {
    const query = {
      $or: [{ userId: null, isDefault: true }, { userId }],
    };

    if (type && type !== 'all') {
      query.$and = [{ $or: [{ type }, { type: 'both' }] }];
    }

    const [categories, colorOverrides] = await Promise.all([
      Category.find(query).sort({ isDefault: -1, name: 1 }).lean(),
      this.getUserColorOverrides(userId),
    ]);

    return categories.map((cat) => this.applyColorOverride(cat, colorOverrides));
  }

  async getCategoryById(id, userId) {
    const [category, colorOverrides] = await Promise.all([
      Category.findOne({
        _id: id,
        $or: [{ userId: null, isDefault: true }, { userId }],
      }).lean(),
      this.getUserColorOverrides(userId),
    ]);

    return this.applyColorOverride(category, colorOverrides);
  }

  async createCategory(userId, data) {
    const user = await User.findById(userId);
    if (user && user.isDemo) {
      const count = await Category.countDocuments({ userId });
      if (count >= 2) {
        const error = new Error('Demo Limit Reached: Demo accounts can create up to 2 custom categories. Register for unlimited categories!');
        error.statusCode = 403;
        throw error;
      }
    }

    const existing = await Category.findOne({
      userId,
      name: { $regex: new RegExp(`^${data.name.trim()}$`, 'i') },
    });

    if (existing) {
      throw new Error('A category with this name already exists.');
    }

    let color = '#667eea';
    if (data.color !== undefined) {
      const validColor = this.normalizeColor(data.color);
      if (!validColor) {
        throw new Error('Please provide a valid hex color (e.g. #10b981).');
      }
      color = validColor;
    }

    return await Category.create({
      userId,
      name: data.name.trim(),
      icon: data.icon || '🏷️',
      color,
      type: data.type || 'expense',
      isDefault: false,
    });
  }

  async updateCategory(id, userId, data) {
    let normalizedColor;
    if (data.color !== undefined) {
      normalizedColor = this.normalizeColor(data.color);
      if (!normalizedColor) {
        throw new Error('Please provide a valid hex color (e.g. #10b981).');
      }
    }

    const category = await Category.findOne({ _id: id, userId });
    if (category) {
      if (data.name !== undefined) {
        const trimmedName = data.name.trim();
        if (!trimmedName) {
          throw new Error('Category name is required.');
        }
        const duplicate = await Category.findOne({
          _id: { $ne: id },
          userId,
          name: { $regex: new RegExp(`^${trimmedName}$`, 'i') },
        });
        if (duplicate) {
          throw new Error('A category with this name already exists.');
        }
        category.name = trimmedName;
      }
      if (data.icon !== undefined) category.icon = data.icon;
      if (normalizedColor !== undefined) category.color = normalizedColor;
      if (data.type !== undefined) category.type = data.type;

      return await category.save();
    }

    const defaultCategory = await Category.findOne({
      _id: id,
      userId: null,
      isDefault: true,
    });

    if (!defaultCategory) {
      throw new Error('Category not found or cannot be modified.');
    }

    if (normalizedColor === undefined) {
      throw new Error('Only colour can be customized for default categories.');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }

    if (!user.categoryColors) {
      user.categoryColors = new Map();
    }
    user.categoryColors.set(defaultCategory._id.toString(), normalizedColor);
    await user.save();

    return {
      ...defaultCategory.toObject(),
      color: normalizedColor,
    };
  }

  async deleteCategory(id, userId) {
    const user = await User.findById(userId);
    if (user && user.isDemo) {
      const error = new Error('Demo Restriction: Deleting categories is disabled in Demo Mode.');
      error.statusCode = 403;
      throw error;
    }

    const category = await Category.findOne({ _id: id, userId });
    if (!category) {
      throw new Error('Category not found or default categories cannot be deleted.');
    }
    await category.deleteOne();
    return true;
  }
}

module.exports = new CategoryService();
