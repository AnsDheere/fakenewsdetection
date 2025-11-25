import { NextResponse } from 'next/server';

const allowOrigin =
  process.env.CORS_ORIGIN ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'http://localhost:3000';

const applyCors = (response: NextResponse) => {
  response.headers.set('Access-Control-Allow-Origin', allowOrigin);
  response.headers.set(
    'Access-Control-Allow-Methods',
    'GET,POST,PUT,DELETE,OPTIONS',
  );
  response.headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization',
  );
  response.headers.set('Access-Control-Allow-Credentials', 'true');
  return response;
};

export const withCors = (response: NextResponse) => applyCors(response);

export const preflight = () =>
  applyCors(new NextResponse(null, { status: 204 }));

