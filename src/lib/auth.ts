import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

const baseUserSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phoneNumber: true,
  userRole: true,
  profilePicUrl: true,
  bio: true,
  gender: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const fetchCurrentUser = async () => {
  const session = await getSession();
  if (!session?.data.userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.data.userId },
    select: baseUserSelect,
  });
};

