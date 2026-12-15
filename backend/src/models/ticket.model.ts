import { DataTypes, Model } from 'sequelize';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Reservation } from './reservation.model.ts';
import { User } from './user.model.ts';

export type TicketStatus = 'ISSUED' | 'USED';

// Digital ticket (US-06). It is linked to the paid reservation and its owner;
// movie/auditorium/time data is stored as a copy for the email and the QR.
export class Ticket extends Model<
  InferAttributes<Ticket>,
  InferCreationAttributes<Ticket>
> {
  declare id: CreationOptional<number>;
  declare reservationId: number;
  declare userId: number;
  declare transactionId: string;
  declare bookingId: string;
  declare customerEmail: string;
  declare movieTitle: string;
  declare auditorium: string;
  declare date: string;
  declare showtime: string;
  declare seats: string[];
  declare qrCode: string;
  declare qrImage: string;
  declare status: CreationOptional<TicketStatus>;
  declare usedAt: CreationOptional<Date | null>;
  declare emailSentAt: CreationOptional<Date | null>;
}

Ticket.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    reservationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: { model: Reservation, key: 'id' },
      onDelete: 'RESTRICT',
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'RESTRICT',
    },
    transactionId: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    bookingId: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    customerEmail: { type: DataTypes.STRING, allowNull: false },
    movieTitle: { type: DataTypes.STRING, allowNull: false },
    auditorium: { type: DataTypes.STRING, allowNull: false },
    date: { type: DataTypes.STRING(10), allowNull: false },
    showtime: { type: DataTypes.STRING(5), allowNull: false },
    seats: { type: DataTypes.JSON, allowNull: false },
    // TEXT cannot have a unique index in MySQL without a length; the token is ~150-300 chars
    qrCode: { type: DataTypes.STRING(512), allowNull: false, unique: true },
    qrImage: { type: DataTypes.TEXT('long'), allowNull: false },
    status: {
      type: DataTypes.ENUM('ISSUED', 'USED'),
      allowNull: false,
      defaultValue: 'ISSUED',
    },
    usedAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
    emailSentAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
  },
  { sequelize, tableName: 'tickets', timestamps: true },
);
