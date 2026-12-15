// Single registration point for models and relationships.
// Importing this file ensures that sequelize.sync() creates all tables.
import { Auditorium } from './auditorium.model.ts';
import { Movie } from './movie.model.ts';
import { Payment } from './payment.model.ts';
import { Reservation } from './reservation.model.ts';
import { Seat } from './seat.model.ts';
import { SeatLock } from './seatLock.model.ts';
import { Showtime } from './showtime.model.ts';
import { SoldSeat } from './soldSeat.model.ts';
import { Ticket } from './ticket.model.ts';
import { ROLES, User } from './user.model.ts';

// constraints: false -> foreign keys are already defined in each model
// (with their onDelete); the association only enables "include" in queries.
Movie.hasMany(Showtime, { foreignKey: 'movieId', as: 'showtimes', constraints: false });
Showtime.belongsTo(Movie, { foreignKey: 'movieId', as: 'movie', constraints: false });
Auditorium.hasMany(Showtime, { foreignKey: 'auditoriumId', as: 'showtimes', constraints: false });
Showtime.belongsTo(Auditorium, { foreignKey: 'auditoriumId', as: 'auditorium', constraints: false });
Reservation.belongsTo(User, { foreignKey: 'userId', as: 'user', constraints: false });
Reservation.belongsTo(Showtime, { foreignKey: 'showtimeId', as: 'showtime', constraints: false });

export {
  ROLES,
  Auditorium,
  Movie,
  Payment,
  Reservation,
  Seat,
  SeatLock,
  Showtime,
  SoldSeat,
  Ticket,
  User,
};

