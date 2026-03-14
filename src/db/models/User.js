import { DataTypes } from 'sequelize';
import { hash, compare } from 'bcryptjs';

export default (sequelize) => {
  const User = sequelize.define('User', {
    email: {
      type: DataTypes.STRING,
      unique: true,
      validate: { isEmail: true }
    },
    phone_number: {
      type: DataTypes.STRING(15),
      unique: true
    },
    password_hash: DataTypes.STRING,
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    last_login: DataTypes.DATE,
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password_hash = await hash(user.password, 10);
        }
      }
    }
  });

  User.prototype.verifyPassword = function(password) {
    return compare(password, this.password_hash);
  };

  return User;
};