import { UserRole } from '@/database/models/enums/user-role.enum';

export type AuthenticatedUser = {
  email: string;
  id: string;
  role: UserRole;
  username: string;
};
