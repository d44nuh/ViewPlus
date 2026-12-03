import { DataTypes, Model } from 'sequelize';
import type { CreationOptional, InferAttributes, InferCreationAttributes, } from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Auditorium } from './auditorium.model.ts';
import { Movie } from './movie.model.ts';

export class Showtime extends Model< InferAttributes<Showtime>, InferCreationAttributes<Showtime> > {
  declare id: CreationOptional<number>;
  declare movieId: number;
  declare auditoriumId: number;
  declare startTime: Date;
  declare endTime: Date;
  // Price per seat: the total payment amount is calculated on the server using this value
  declare price: number;
}

Showtime.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    movieId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Movie, key: 'id' },
      // RESTRICT: a movie cannot be deleted if it has showtimes (previously CASCADE
      // deleted showtimes, reservations, and payments in a chain)
      onDelete: 'RESTRICT',
    },
    auditoriumId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Auditorium, key: 'id' },
      onDelete: 'RESTRICT',
    },
    startTime: { type: DataTypes.DATE, allowNull: false },
    endTime: { type: DataTypes.DATE, allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, get() { return Number(this.getDataValue('price')); },
    },
  },
  { sequelize, tableName: 'showtimes' },
);
