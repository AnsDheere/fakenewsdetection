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
    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
      gender,
      bio = '',
      profilePicUrl = '',
    } = body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phoneNumber ||
      !password ||
      !gender
    ) {
      return errorResponse(
        'Missing required fields',
        400,
        {
          message:
            'First name, last name, email, phone number, password, and gender are required',
        },
      );
    }

    if (!['MALE', 'FEMALE'].includes(gender)) {
      return errorResponse('Invalid gender', 400, {
        message: 'Gender must be either MALE or FEMALE',
      });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phoneNumber }],
      },
    });

    if (existingUser) {
      return errorResponse('User already exists', 409, {
        message:
          existingUser.email === email
            ? 'Email is already registered'
            : 'Phone number is already registered',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        phoneNumber,
        gender,
        passwordHash,
        profilePicUrl,
        bio,
        userRole: 'REGISTERED',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        gender: true,
        phoneNumber: true,
        userRole: true,
        profilePicUrl: true,
        bio: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await createSession({ userId: user.id });

    return json(
      {
        message: 'User registered successfully',
        user,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Registration error:', error);
    return errorResponse('Registration failed', 500, {
      message: 'Failed to create user account',
    });
  }
}

