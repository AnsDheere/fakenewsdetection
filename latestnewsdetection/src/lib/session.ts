import { cookies } from 'next/headers';
import { randomUUID } from 'crypto';
import { prisma } from '@/lib/prisma';

const SESSION_COOKIE_NAME = 'connect.sid';
const SESSION_MAX_AGE_SECONDS =
  process.env.SESSION_MAX_AGE
    ? parseInt(process.env.SESSION_MAX_AGE, 10)
    : 24 * 60 * 60;

type SessionPayload = {
  userId: string;
};

const serialize = (payload: SessionPayload) => JSON.stringify(payload);
const deserialize = (raw: string) => JSON.parse(raw) as SessionPayload;

const removeCookie = async () => {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
};

export const getSession = async () => {
  const store = await cookies();
  const sid = store.get(SESSION_COOKIE_NAME)?.value;

  if (!sid) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: { sid },
  });

  if (!session) {
    await removeCookie();
    return null;
  }

  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { sid } }).catch(() => {});
    await removeCookie();
    return null;
  }

  let payload: SessionPayload;
  try {
    payload = deserialize(session.data);
  } catch (error) {
    console.error('Invalid session payload', error);
    await prisma.session.delete({ where: { sid } }).catch(() => {});
    await removeCookie();
    return null;
  }

  // Touch session
  const nextExpiry = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  await prisma.session.update({
    where: { sid },
    data: {
      expiresAt: nextExpiry,
      updatedAt: new Date(),
    },
  });

  return { sid, data: payload };
};

export const createSession = async (payload: SessionPayload) => {
  const store = await cookies();
  const sid = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await prisma.session.upsert({
    where: { sid },
    update: {
      data: serialize(payload),
      expiresAt,
    },
    create: {
      sid,
      data: serialize(payload),
      expiresAt,
    },
  });

  store.set({
    name: SESSION_COOKIE_NAME,
    value: sid,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: '/',
  });
};

export const destroySession = async () => {
  const store = await cookies();
  const sid = store.get(SESSION_COOKIE_NAME)?.value;

  if (sid) {
    await prisma.session.delete({ where: { sid } }).catch(() => {});
  }

  await removeCookie();
};

