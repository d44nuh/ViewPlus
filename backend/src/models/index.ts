// Single point for model registration and relationships.
// Importing this file ensures that sequelize.sync() creates all tables.
import { Auditorium } from './auditorium.model.ts';
import { Movie } from './movie.model.ts';
import { Showtime } from './showtime.model.ts';
import { ROLES, User } from './user.model.ts';

// constraints: false -> foreign keys are already defined in each model
// (with their onDelete); the association only enables "include" in queries.
Movie.hasMany(Showtime, { foreignKey: 'movieId', as: 'showtimes', constraints: false });
Showtime.belongsTo(Movie, { foreignKey: 'movieId', as: 'movie', constraints: false });
Auditorium.hasMany(Showtime, { foreignKey: 'auditoriumId', as: 'showtimes', constraints: false });
Showtime.belongsTo(Auditorium, { foreignKey: 'auditoriumId', as: 'auditorium', constraints: false });

export {
  ROLES,
  Auditorium,
  Movie,
  Showtime,
  User,
};
