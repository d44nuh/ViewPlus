import { DataTypes, Model } from 'sequelize';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Auditorium } from './auditorium.model.ts';

export type SeatType = 'standard' | 'accessible';

export class Seat extends Model<InferAttributes<Seat>,InferCreationAttributes<Seat>> {
  declare id: CreationOptional<number>;
  declare auditoriumId: number;
  declare row: string;
  declare number: number;
  declare label: string;
  declare type: CreationOptional<SeatType>;
  declare isActive: CreationOptional<boolean>;
}

Seat.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    auditoriumId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Auditorium, key: 'id' },
      onDelete: 'CASCADE',
    },
    row: { type: DataTypes.STRING(2), allowNull: false },
    number: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING(5), allowNull: false },
    type: {
      type: DataTypes.ENUM('standard', 'accessible'),
      allowNull: false,
      defaultValue: 'standard',
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    sequelize,
    tableName: 'seats',
    indexes: [{ unique: true, fields: ['auditoriumId', 'label'] }],
  },
);
