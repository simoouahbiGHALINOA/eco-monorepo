import jwt from 'jsonwebtoken';

export interface UserSession {
  userId: string;
  email: string;
  role: string;
}

export class AuthService {
  constructor(private secret: string) {}

  signToken(payload: UserSession): string {
    return jwt.sign(payload, this.secret, { expiresIn: '24h' });
  }

  verifyToken(token: string): UserSession {
    return jwt.verify(token, this.secret) as UserSession;
  }
}