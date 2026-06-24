import { IsEmail, IsIn, IsNotEmpty } from 'class-validator';
import { userRoles } from '../user-role';
import type { UserRole } from '../user-role';

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  password!: string;

  @IsIn(userRoles)
  role!: UserRole;
}
