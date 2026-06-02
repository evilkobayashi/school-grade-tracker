import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";
const prisma = new PrismaClient();
export async function GET() {
  return NextResponse.json(await prisma.grade.findMany({ include: { student: true, subject: true } }));
}
export async function POST(req: Request) {
  const body = await req.json();
  return NextResponse.json(await prisma.grade.create({ data: body }), { status: 201 });
}
