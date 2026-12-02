import { User } from '../models/user.model.ts';

export class UserService {
  public async findAll() {
    return User.findAll({
      attributes: ['id', 'email', 'role', 'isActive', 'createdAt'],
      order: [['id', 'ASC']],
    });
  }
}
