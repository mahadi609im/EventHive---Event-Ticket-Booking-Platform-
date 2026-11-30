import { pool } from '../../config/db';
import bcrypt from 'bcrypt';
import type { ISignupPayload } from './auth.interface';

const createUserIntoDB = async (payLoad: ISignupPayload) => {
  const { name, email, password, role } = payLoad;

  const hashPassword = await bcrypt.hash(password, 10);
  const findRole = role ?? 'attendee';

  const result = await pool.query(
    `
    INSERT INTO users ( name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING id, name, email, role, created_at, updated_at

  `,
    [name.trim(), email.trim().toLowerCase(), hashPassword, findRole ?? null],
  );

  return result;
};

export const userService = {
  createUserIntoDB,
};
