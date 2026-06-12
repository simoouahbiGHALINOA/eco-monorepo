import prisma from '@eco/database';
import logger from './logger';

export async function queryUser(userId: string) {
  try {
    return await prisma.user.findUnique({
      where: { id: userId },
    });
  } catch (error) {
    logger.error('Error querying user:', error);
    throw error;
  }
}

export default prisma;
