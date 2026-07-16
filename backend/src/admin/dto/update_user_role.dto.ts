import { IsIn } from 'class-validator';
import { userRoles } from '../../auth/user-role';
import type { UserRole } from '../../auth/user-role';

export class UpdateUserRoleDto {
  @IsIn(userRoles)
  role!: UserRole;
}
