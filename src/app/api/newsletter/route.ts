import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

const STORE = path.join(process.cwd(), "data", "subscribers.json");

async function readStore(): Promise<{ email: string; date: string }[]> {
  try {
    const raw = await fs.readFile(STORE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Newsletter signup — 200 ONLY after a real write to data/subscribers.json. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }
  const email =
    typeof body === "object" && body !== null && "email" in body
      ? String((body as { email: unknown }).email ?? "").trim()
      : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Invalid email." }, { status: 400 });
  }
  try {
    const list = await readStore();
    if (!list.some((s) => s.email.toLowerCase() === email.toLowerCase())) {
      list.push({ email, date: new Date().toISOString() });
    }
    await fs.mkdir(path.dirname(STORE), { recursive: true });
    await fs.writeFile(STORE, JSON.stringify(list, null, 2) + "\n", "utf8");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Write failed." }, { status: 500 });
  }
}
