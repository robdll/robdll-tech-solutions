import type { APIRoute } from "astro";
import { Resend } from "resend";

const FROM_EMAIL = "roberto@robdll.com";
const TO_EMAIL = "dilillo.roberto@gmail.com";

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json().catch(() => null) as
      | { name?: string; email?: string; company?: string; message?: string }
      | null;

    if (!body) {
      return new Response(JSON.stringify({ error: "Invalid request payload." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const company = body.company?.trim() ?? "";
    const message = body.message?.trim() ?? "";

    if (!name || !email || !message) {
      return new Response(
        JSON.stringify({ error: "Name, email, and message are required." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    if (!process.env.RESEND_API_KEY) {
      return new Response(
        JSON.stringify({ error: "Email service is not configured." }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      subject: `New contact form submission from ${name}`,
      replyTo: email,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Company: ${company || "Not provided"}`,
        "",
        "Message:",
        message
      ].join("\n")
    });

    if (error) {
      return new Response(JSON.stringify({ error: "Failed to send email." }), {
        status: 502,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch {
    return new Response(JSON.stringify({ error: "Unexpected server error." }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
