import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

const STORE = path.join(process.cwd(), "data", "messages.json");

interface Message {
  name: string;
  email: string;
  message: string;
  date: string;
}

async function readStore(): Promise<Message[]> {
  try {
    const raw = await fs.readFile(STORE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Contact form — 200 ONLY after a real write to data/messages.json. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }
  const obj = (typeof body === "object" && body !== null ? body : {}) as Record<
    string,
    unknown
  >;
  const name = String(obj.name ?? "").trim();
  const email = String(obj.email ?? "").trim();
  const message = String(obj.message ?? "").trim();
  if (
    !name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !message
  ) {
    return NextResponse.json({ ok: false, error: "Invalid fields." }, { status: 400 });
  }
  try {
    const list = await readStore();
    list.push({ name, email, message, date: new Date().toISOString() });
    await fs.mkdir(path.dirname(STORE), { recursive: true });
    await fs.writeFile(STORE, JSON.stringify(list, null, 2) + "\n", "utf8");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Write failed." }, { status: 500 });
  }
}
