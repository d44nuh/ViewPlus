import { DataTypes, Model } from 'sequelize';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../config/database.ts';

export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  ADMINISTRATOR: 'ADMINISTRATOR',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  //fields exists without a classfield
  declare id: CreationOptional<number>;
  declare email: string;
  declare password: string;
  declare role: CreationOptional<Role>;
  declare isActive: CreationOptional<boolean>;
  declare failedAttempts: CreationOptional<number>;
  declare lockUntil: CreationOptional<Date | null>;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM(ROLES.CUSTOMER, ROLES.ADMINISTRATOR),
      allowNull: false,
      defaultValue: ROLES.CUSTOMER,
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    failedAttempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    lockUntil: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'users', timestamps: true },
);
