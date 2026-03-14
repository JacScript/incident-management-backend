export default (sequelize, DataTypes) => {
  const ApprovalRequest = sequelize.define('ApprovalRequest', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    requested_role: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['authority_staff', 'authority_admin']]
      }
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'approved', 'rejected']]
      }
    },
    notes: DataTypes.TEXT
  }, {
    timestamps: true,
    underscored: true
  });

  ApprovalRequest.associate = (models) => {
    ApprovalRequest.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    ApprovalRequest.belongsTo(models.User, {
      foreignKey: 'approved_by',
      as: 'approver'
    });
  };

  return ApprovalRequest;
};