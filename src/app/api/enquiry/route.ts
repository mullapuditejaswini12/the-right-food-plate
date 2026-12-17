import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";

const ENQUIRY_CATEGORIES = [
  "Weight Management",
  "Diabetes Nutrition",
  "PCOS Nutrition",
  "Thyroid Nutrition",
  "Pregnancy Nutrition",
  "Diet Planning",
  "Other Enquiry",
];

/**
 * In-memory rate limiting (per IP, per minute).
 * 
 * LIMITATION: This is NOT distributed rate limiting. On serverless platforms
 * like Vercel, each function instance has its own memory, so this only protects
 * against repeated requests hitting the same instance. For production-grade
 * rate limiting, consider using a service like Upstash Redis or Vercel KV.
 */
const rateLimitMap = new Map<string, { count: number; timestamp: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now - record.timestamp > 60000) {
    rateLimitMap.set(ip, { count: 1, timestamp: now });
    return false;
  }
  
  record.count++;
  if (record.count > 5) {
    return true; // Max 5 enquiries per minute per IP
  }
  return false;
}

function sanitize(str: string): string {
  return str
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .trim();
}

// Maximum field lengths
const MAX_NAME_LENGTH = 100;
const MAX_PHONE_LENGTH = 20;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 2000;

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    // Payload size check (rough limit: 10KB)
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 10240) {
      return NextResponse.json(
        { success: false, error: "Request payload is too large." },
        { status: 413 }
      );
    }

    // Parse JSON safely
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request format. Please try again." },
        { status: 400 }
      );
    }

    // Honeypot check — if this field is filled, it's likely a bot
    if (body._website && typeof body._website === "string" && body._website.trim().length > 0) {
      // Silently accept to avoid tipping off the bot, but do nothing
      return NextResponse.json({
        success: true,
        message: "Your enquiry has been received.",
      });
    }

    const { fullName, phone, email, category, message } = body;

    // Server-side validation
    const errors: string[] = [];

    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      errors.push("Full name is required (minimum 2 characters).");
    } else if (fullName.trim().length > MAX_NAME_LENGTH) {
      errors.push(`Full name is too long (maximum ${MAX_NAME_LENGTH} characters).`);
    }

    if (!phone || typeof phone !== "string" || !/^[+]?[\d\s\-()]{7,15}$/.test(phone.trim())) {
      errors.push("A valid phone number is required.");
    } else if (phone.trim().length > MAX_PHONE_LENGTH) {
      errors.push("Phone number is too long.");
    }

    if (email !== undefined && email !== null && email !== "") {
      if (typeof email !== "string") {
        errors.push("Invalid email address format.");
      } else if (email.trim().length > MAX_EMAIL_LENGTH) {
        errors.push("Email address is too long.");
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.push("Invalid email address format.");
      }
    }

    if (!category || typeof category !== "string" || !ENQUIRY_CATEGORIES.includes(category)) {
      errors.push("Please select a valid enquiry category.");
    }

    if (!message || typeof message !== "string" || message.trim().length < 10) {
      errors.push("Message is required (minimum 10 characters).");
    } else if (message.length > MAX_MESSAGE_LENGTH) {
      errors.push(`Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`);
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { success: false, error: errors.join(" ") },
        { status: 400 }
      );
    }

    // Sanitize values for email HTML
    const sanitizedFullName = sanitize((fullName as string));
    const sanitizedPhone = sanitize((phone as string));
    const sanitizedEmail = email && typeof email === "string" && email.trim() ? sanitize(email) : "Not provided";
    const sanitizedCategory = sanitize((category as string));
    const sanitizedMessage = sanitize((message as string));
    const submittedAt = new Date().toISOString();

    // Check email delivery configuration
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const recipientEmail = process.env.CONTACT_EMAIL?.trim() || config.business.businessEmail;

    if (!resendApiKey || resendApiKey === "re_your_actual_key" || !recipientEmail) {
      // Email delivery is not configured — return a clear service-unavailable response
      // Do NOT log enquiry content or PII
      console.warn("[Enquiry] Email delivery is not configured. RESEND_API_KEY or CONTACT_EMAIL is missing.");
      return NextResponse.json(
        {
          success: false,
          error: "Email delivery is currently being set up. Please contact us via WhatsApp instead.",
          whatsappFallback: true,
        },
        { status: 503 }
      );
    }

    // Build email HTML
    const emailHtml = `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
        <div style="background: linear-gradient(135deg, #1E8E5A, #2AAE6E); padding: 24px 32px; border-radius: 12px 12px 0 0;">
          <h1 style="color: #ffffff; margin: 0; font-size: 20px;">New Enquiry — The Right Food Plate</h1>
        </div>
        <div style="padding: 24px 32px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #666; font-size: 14px; width: 120px;">Name</td><td style="padding: 8px 0; font-weight: 600; color: #103524;">${sanitizedFullName}</td></tr>
            <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Phone</td><td style="padding: 8px 0; font-weight: 600; color: #103524;">${sanitizedPhone}</td></tr>
            <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Email</td><td style="padding: 8px 0; font-weight: 600; color: #103524;">${sanitizedEmail}</td></tr>
            <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Category</td><td style="padding: 8px 0; font-weight: 600; color: #1E8E5A;">${sanitizedCategory}</td></tr>
            <tr><td style="padding: 8px 0; color: #666; font-size: 14px; vertical-align: top;">Message</td><td style="padding: 8px 0; color: #103524; line-height: 1.6;">${sanitizedMessage}</td></tr>
            <tr><td style="padding: 8px 0; color: #999; font-size: 12px;">Submitted</td><td style="padding: 8px 0; color: #999; font-size: 12px;">${submittedAt}</td></tr>
          </table>
        </div>
      </div>
    `;

    // Verified domain sender email and name
    const senderEmail = process.env.RESEND_SENDER_EMAIL?.trim() || "enquiries@therightfoodplate.in";
    const senderName = process.env.RESEND_SENDER_NAME?.trim() || "The Right Food Plate";

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: `${senderName} <${senderEmail}>`,
        to: [recipientEmail],
        subject: `New Enquiry: ${sanitizedCategory} — ${sanitizedFullName}`,
        html: emailHtml,
        reply_to: sanitizedEmail !== "Not provided" ? sanitizedEmail : undefined,
      }),
    });

    if (!resendRes.ok) {
      // Log only the HTTP status, not the response body which could contain PII
      console.error(`[Enquiry] Resend API returned status ${resendRes.status}`);
      return NextResponse.json(
        {
          success: false,
          error: "Failed to deliver enquiry. Please try again or contact us via WhatsApp.",
          whatsappFallback: true,
        },
        { status: 500 }
      );
    }

    const resendData = (await resendRes.json().catch(() => null)) as { id?: string } | null;
    if (!resendData?.id) {
      console.error("[Enquiry] Resend API did not return a message confirmation ID");
      return NextResponse.json(
        {
          success: false,
          error: "Failed to confirm email delivery. Please try again or contact us via WhatsApp.",
          whatsappFallback: true,
        },
        { status: 500 }
      );
    }

    // Log only that delivery succeeded, without any PII
    console.log("[Enquiry] Email delivered successfully.");

    return NextResponse.json({
      success: true,
      message: "Your enquiry has been sent successfully. We will contact you shortly.",
    });
  } catch (error) {
    // Log only the error type, not the full error which could contain request body
    const errorType = error instanceof Error ? error.constructor.name : "Unknown";
    console.error(`[Enquiry] Unexpected error: ${errorType}`);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
