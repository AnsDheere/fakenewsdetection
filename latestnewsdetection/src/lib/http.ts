import { NextResponse } from 'next/server';
import { withCors } from '@/lib/cors';

export const json = (
  data: Record<string, unknown>,
  init?: ResponseInit,
) => withCors(NextResponse.json(data, init));

export const errorResponse = (
  message: string,
  status = 500,
  extra?: Record<string, unknown>,
) =>
  json(
    {
      error: message,
      ...extra,
    },
    { status },
  );

