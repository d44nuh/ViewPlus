import { DataTypes, Model } from 'sequelize';
import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Reservation } from './reservation.model.ts';
import { Showtime } from './showtime.model.ts';

// Sold seat. The unique index (showtimeId, seatLabel) ensures the database
// rejects selling the same seat twice, even if two payments arrive simultaneously.
export class SoldSeat extends Model< InferAttributes<SoldSeat>, InferCreationAttributes<SoldSeat> > {
  declare id: CreationOptional<number>;
  declare showtimeId: number;
  declare seatLabel: string;
  declare reservationId: number;
}

SoldSeat.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    showtimeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Showtime, key: 'id' },
      onDelete: 'RESTRICT',
    },
    seatLabel: { type: DataTypes.STRING(5), allowNull: false },
    reservationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Reservation, key: 'id' },
      onDelete: 'RESTRICT',
    },
  },
  {
    sequelize,
    tableName: 'sold_seats',
    indexes: [{ unique: true, fields: ['showtimeId', 'seatLabel'] }],
  },
);