import { pool } from '../../config/db';
import bcrypt from 'bcrypt';
import type { ISignupPayload } from './auth.interface';
import jwt from 'jsonwebtoken';
import config from '../../config/env';

const createUserIntoDB = async (payLoad: ISignupPayload) => {
  const { name, email, password, role } = payLoad;

  const hashPassword = await bcrypt.hash(password, 10);
  const findRole = role ?? 'attendee';

  const result = await pool.query(
    `
    INSERT INTO users ( name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *

  `,
    [name.trim(), email.trim().toLowerCase(), hashPassword, findRole ?? null],
  );

  delete result.rows[0].password;

  return result;
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  // if user is exists
  // if password match
  // if pass all then genarate jwt token

  const { email, password } = payload;

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
  `,
    [email.trim().toLowerCase()],
  );

  if (!user.rowCount) {
    return null;
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    return null;
  }

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret!, {
    expiresIn: '7d',
  });

  delete user.rows[0].password;

  return {
    token: accessToken,
    user: {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
    },
  };
};

const getUserIntoDB = async () => {
  const result = await pool.query(`
      SELECT * FROM users
    `);

  return result;
};

export const userService = {
  createUserIntoDB,
  loginUserIntoDB,
  getUserIntoDB,
};
