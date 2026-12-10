import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

// Contact form — stores the message in data/messages.json.
// States plainly: no email is sent automatically.
const FILE = path.join(process.cwd(), "data", "messages.json");

async function readAll(): Promise<unknown[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as unknown[];
  } catch {
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: unknown;
      email?: unknown;
      message?: unknown;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (
      name.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
      message.length < 10
    ) {
      return NextResponse.json({ ok: false, error: "invalid fields" }, { status: 400 });
    }
    const all = await readAll();
    all.push({ name, email, message, date: new Date().toISOString() });
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(all, null, 2), "utf8");
    return NextResponse.json({
      ok: true,
      note: "Message stored on site. No email was sent automatically.",
    });
  } catch {
    return NextResponse.json({ ok: false, error: "write failed" }, { status: 500 });
  }
}
