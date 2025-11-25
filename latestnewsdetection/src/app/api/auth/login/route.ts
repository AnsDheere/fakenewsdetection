import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/session';
import { errorResponse, json } from '@/lib/http';
import { preflight } from '@/lib/cors';

export async function OPTIONS() {
  return preflight();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return errorResponse('Missing credentials', 400, {
        message: 'Email and password are required',
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phoneNumber: true,
        passwordHash: true,
        userRole: true,
        profilePicUrl: true,
        bio: true,
        gender: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return errorResponse('Invalid credentials', 401, {
        message: 'Email or password is incorrect',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      return errorResponse('Invalid credentials', 401, {
        message: 'Email or password is incorrect',
      });
    }

    const { passwordHash: _passwordHash, ...userWithoutPassword } = user;
    void _passwordHash;

    await createSession({ userId: user.id });

    return json({
      message: 'Login successful',
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Login error:', error);
    return errorResponse('Login failed', 500, {
      message: 'Failed to authenticate user',
    });
  }
}

