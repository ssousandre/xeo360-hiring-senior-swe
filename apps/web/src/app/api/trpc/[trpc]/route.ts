import { type NextRequest, NextResponse } from "next/server";

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
}

async function handler(request: NextRequest) {
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/trpc", "");
  const targetUrl = new URL(`${getApiBaseUrl()}/api/trpc${path}${url.search}`);

  const response = await fetch(targetUrl, {
    method: request.method,
    headers: request.headers,
    body: request.method === "GET" ? undefined : await request.text(),
  });

  return new NextResponse(response.body, {
    status: response.status,
    headers: response.headers,
  });
}

export const GET = handler;
export const POST = handler;
