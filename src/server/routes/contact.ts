import { Router, Request, Response } from "express";
import type { ContactFormData, ContactFormResponse } from "../../shared/types.js";

const router = Router();

const submissions: ContactFormData[] = [];

router.post("/", (req: Request, res: Response<ContactFormResponse>) => {
  const { name, email, message } = req.body as ContactFormData;

  if (!name || !email || !message) {
    res.status(400).json({ success: false, message: "All fields are required." });
    return;
  }

  submissions.push({ name, email, message });

  console.log(`[Contact] ${name} <${email}> — `);

  res.status(200).json({ success: true, message: "Thank you for reaching out! We'll get back to you soon." });
});

export default router;
