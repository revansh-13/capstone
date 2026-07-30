import { useState, type FormEvent } from "react";
import type { ContactFormData, ContactFormResponse } from "../../shared/types.js";

export default function ContactForm() {
  const [form, setForm] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data: ContactFormResponse = await res.json();
      setStatus({ ok: data.success, text: data.message });
      if (data.success) {
        setForm({ name: "", email: "", subject: "", message: "" });
      }
    } catch {
      setStatus({ ok: false, text: "Something went wrong. Please try again later." });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 480, display: "flex", flexDirection: "column", gap: 12 }}>
      <h2>Contact Us</h2>

      <input name="name" placeholder="Your Name" value={form.name} onChange={handleChange} required />
      <input name="email" type="email" placeholder="Your Email" value={form.email} onChange={handleChange} required />
      <input name="subject" placeholder="Subject" value={form.subject} onChange={handleChange} required />
      <textarea name="message" placeholder="Your Message" rows={5} value={form.message} onChange={handleChange} required />

      <button type="submit" disabled={sending}>{sending ? "Sending..." : "Send"}</button>

      {status && <p style={{ color: status.ok ? "green" : "red" }}>{status.text}</p>}
    </form>
  );
}
