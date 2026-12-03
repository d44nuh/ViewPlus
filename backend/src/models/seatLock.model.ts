import { DataTypes, Model } from 'sequelize';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Showtime } from './showtime.model.ts';
import { User } from './user.model.ts';

// Temporary 10-minute lock (US-04). Previously, it was stored in an in-memory
// Map and was lost when the server restarted; now it is stored in the database,
// and the unique index (showtimeId, seatLabel) prevents two users from locking the same seat.

export class SeatLock extends Model<
  InferAttributes<SeatLock>,
  InferCreationAttributes<SeatLock>
> {
  declare id: CreationOptional<number>;
  declare showtimeId: number;
  declare seatLabel: string;
  declare userId: number;
  declare expiresAt: Date;
}

SeatLock.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    showtimeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Showtime, key: 'id' },
      onDelete: 'CASCADE',
    },
    seatLabel: { type: DataTypes.STRING(5), allowNull: false },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'CASCADE',
    },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
  },
  {
    sequelize,
    tableName: 'seat_locks',
    indexes: [{ unique: true, fields: ['showtimeId', 'seatLabel'] }],
  },
);
