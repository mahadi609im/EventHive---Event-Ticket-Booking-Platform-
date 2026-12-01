import type { JwtPayload } from 'jsonwebtoken';

export type Role = 'attendee' | 'organizer';

export const USER_ROLE = {
  attandee: 'attandee',
  organizer: 'organizer',
} as const;

export interface IDecodedToken extends JwtPayload {
  id: number;
  role: Role;
}
