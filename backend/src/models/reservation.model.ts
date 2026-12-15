import { DataTypes, Model } from 'sequelize';
import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Showtime } from './showtime.model.ts';
import { User } from './user.model.ts';

export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'EXPIRED' | 'CANCELLED';

export class Reservation extends Model< InferAttributes<Reservation>, InferCreationAttributes<Reservation> > {
  declare id: CreationOptional<number>;
  declare userId: number;
  declare showtimeId: number;
  declare seatIds: string[];
  declare totalAmount: number;
  declare currency: string;
  declare status: CreationOptional<ReservationStatus>;
  declare expiresAt: Date;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;
}

Reservation.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'RESTRICT',
    },
    showtimeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Showtime, key: 'id' },
      // RESTRICT: purchase history is not deleted when deleting a showtime
      onDelete: 'RESTRICT',
    },
    seatIds: {
      // Array of labels (e.g. ["A1", "A2"]) in a MySQL JSON column
      type: DataTypes.JSON,
      allowNull: false,
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      get() {
        return Number(this.getDataValue('totalAmount'));
      },
    },
    currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'mxn' },
    status: {
      type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'EXPIRED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'reservations', timestamps: true },
);