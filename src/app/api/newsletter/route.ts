import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

// Newsletter signup — real local store: appends to data/subscribers.json.
// No email provider, no fake success: only a 200 after a real write.
const FILE = path.join(process.cwd(), "data", "subscribers.json");

async function readAll(): Promise<{ email: string; date: string }[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as {
      email: string;
      date: string;
    }[];
  } catch {
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const { email } = (await req.json()) as { email?: unknown };
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
    ) {
      return NextResponse.json({ ok: false, error: "invalid email" }, { status: 400 });
    }
    const clean = email.trim().toLowerCase();
    const all = await readAll();
    if (!all.some((s) => s.email === clean)) {
      all.push({ email: clean, date: new Date().toISOString() });
      await fs.mkdir(path.dirname(FILE), { recursive: true });
      await fs.writeFile(FILE, JSON.stringify(all, null, 2), "utf8");
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "write failed" }, { status: 500 });
  }
}
