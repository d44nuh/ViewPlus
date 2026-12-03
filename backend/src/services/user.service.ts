import { User } from '../models/user.model.ts';

export class UserService {
  // Nunca se regresa la contraseña (hash) en las respuestas
  public async findAll() {
    return User.findAll({
      attributes: ['id', 'email', 'role', 'isActive', 'createdAt'],
      order: [['id', 'ASC']],
    });
  }
}
