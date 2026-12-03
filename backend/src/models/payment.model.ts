import { DataTypes, Model } from 'sequelize';
import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Reservation } from './reservation.model.ts';
import { User } from './user.model.ts';

export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';

export class Payment extends Model< InferAttributes<Payment>, InferCreationAttributes<Payment> > {
  declare id: CreationOptional<number>;
  declare reservationId: number;
  declare userId: number;
  declare stripePaymentIntentId: string;
  declare receiptReference: string;
  declare amount: number;
  declare currency: string;
  declare status: CreationOptional<PaymentStatus>;
  declare paymentMethodBrand: CreationOptional<string | null>;
  declare cardLast4: CreationOptional<string | null>;
  declare failureReason: CreationOptional<string | null>;
  declare paidAt: CreationOptional<Date | null>;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;
}

Payment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    reservationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Reservation, key: 'id' },
      onDelete: 'RESTRICT',
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'RESTRICT',
    },
    stripePaymentIntentId: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    // Unique receipt identifier linked to customer history (US-05 rule)
    receiptReference: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      get() {
        return Number(this.getDataValue('amount'));
      },
    },
    currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'mxn' },
    status: {
      type: DataTypes.ENUM('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    paymentMethodBrand: { type: DataTypes.STRING(30), allowNull: true },
    // Only the last 4 non-sensitive digits provided by Stripe
    cardLast4: { type: DataTypes.STRING(4), allowNull: true },
    failureReason: { type: DataTypes.STRING(255), allowNull: true },
    paidAt: { type: DataTypes.DATE, allowNull: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'payments', timestamps: true },
);