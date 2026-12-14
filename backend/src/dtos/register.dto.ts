// Data a new customer sends to create an account.
// The role is intentionally NOT part of this DTO: every self-registered
// account is a CUSTOMER. Administrators are only created with `npm run seed`.
export interface RegisterDto {
  email: string;
  password: string;
}
