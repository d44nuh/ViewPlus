// Single point of registration for models and relationships.
import { Auditorium } from './auditorium.model.ts';
import { Movie } from './movie.model.ts';
import { Seat } from './seat.model.ts';
import { SeatLock } from './seatLock.model.ts';
import { Showtime } from './showtime.model.ts';
import { ROLES, User } from './user.model.ts';

Movie.hasMany(Showtime, { foreignKey: 'movieId', as: 'showtimes', constraints: false });
Showtime.belongsTo(Movie, { foreignKey: 'movieId', as: 'movie', constraints: false });
Auditorium.hasMany(Showtime, { foreignKey: 'auditoriumId', as: 'showtimes', constraints: false });
Showtime.belongsTo(Auditorium, { foreignKey: 'auditoriumId', as: 'auditorium', constraints: false });

export {
  ROLES,
  Auditorium,
  Movie,
  Seat,
  SeatLock,
  Showtime,
  User,
};
