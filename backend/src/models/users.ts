import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.ts';

export class User extends Model {
  // "declare" tells TypeScript the field exists WITHOUT emitting a class field.
  // Without it, the empty class fields shadow Sequelize's getters and every
  // attribute (user.id, user.email, ...) ends up as undefined.
  declare id: number;
  declare email: string;
  declare password: string;
  declare role: string;
  declare isActive: boolean;
  declare failedAttempts: number;
  declare lockUntil: Date | null;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, defaultValue: 'CUSTOMER' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    failedAttempts: { type: DataTypes.INTEGER, defaultValue: 0 },
    lockUntil: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'users', timestamps: true }
);
