import { UserRole } from '@/database/models/enums/user-role.enum';

export type AccessTokenPayload = {
  email: string;
  role: UserRole;
  sub: string;
  username: string;
};
