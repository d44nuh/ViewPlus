import { DataTypes, Model } from "sequelize";
import sequelizeConnection from "../config/sequelize.connection.ts";

const sequelize = sequelizeConnection.getSequelize();

export type TicketStatus = "ISSUED" | "USED";

export interface ITicket extends Model {
  id: number;
  transactionId: string;
  bookingId: string;
  customerEmail: string;
  movieTitle: string;
  auditorium: string;
  date: string;
  showtime: string;
  seats: string[];
  qrCode: string;
  qrImage: string;
  status: TicketStatus;
  usedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const Ticket = sequelize.define<ITicket>(
  "Ticket",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    transactionId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    bookingId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    customerEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    movieTitle: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    auditorium: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    showtime: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    seats: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    qrCode: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
    },
    qrImage: {
      type: DataTypes.TEXT("long"),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("ISSUED", "USED"),
      defaultValue: "ISSUED",
    },
    usedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },
  },
  { timestamps: true }
);

export default Ticket;