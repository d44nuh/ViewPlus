import jwt from 'jsonwebtoken';

export const tokenFor = (id: number, role: 'CUSTOMER' | 'ADMINISTRATOR') =>
  jwt.sign({ id, role }, process.env.JWT_SECRET!, { expiresIn: '1h' });

export const customerToken = () => tokenFor(1, 'CUSTOMER');
export const adminToken = () => tokenFor(2, 'ADMINISTRATOR');
