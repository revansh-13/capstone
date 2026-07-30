import { useState } from "react";
import {
  FormProvider,
  useForm,
  type SubmitHandler,
  type FieldError,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { ContactFormResponse } from "../../shared/types.js";

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().min(1, { message: "Email is required" }).email(
    { message: "Please enter a valid email address" }
  ),
  message: z.string()
    .min(1, { message: "Message is required" })
    .min(10, { message: "Message must be at least 10 characters" }),
});

type FormData = z.infer<typeof formSchema>;

export default function ContactForm() {
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm<FormData>({ resolver: zodResolver(formSchema), mode: "onBlur" });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting: formSubmitting, isValid },
    reset,
  } = methods;

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setIsSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result: ContactFormResponse = await res.json();
      setStatus({ ok: result.success, text: result.message });

      if (result.success) {
        reset();
      }
    } catch {
      setStatus({
        ok: false,
        text: "Something went wrong. Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = isSubmitting || formSubmitting;

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        style={{
          maxWidth: 480,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <h2>Contact Me</h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="name">Name *</label>
          <input
            id="name"
            type="text"
            placeholder="Your Name"
            {...register("name")}
            disabled={isLoading}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <p
              id="name-error"
              role="alert"
              style={{ color: "red", fontSize: "0.875rem" }}
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="email">Email *</label>
          <input
            id="email"
            type="email"
            placeholder="Your Email"
            {...register("email")}
            disabled={isLoading}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <p
              id="email-error"
              role="alert"
              style={{ color: "red", fontSize: "0.875rem" }}
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="message">Message *</label>
          <textarea
            id="message"
            placeholder="Your Message (minimum 10 characters)"
            rows={5}
            {...register("message")}
            disabled={isLoading}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
          />
          {errors.message && (
            <p
              id="message-error"
              role="alert"
              style={{ color: "red", fontSize: "0.875rem" }}
            >
              {errors.message.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={isLoading || !isValid}>
          {isLoading ? "Sending..." : "Send Message"}
        </button>

        {status && (
          <div
            role="status"
            aria-live="polite"
            style={{ color: status.ok ? "green" : "red" }}
          >
            {status.text}
          </div>
        )}
      </form>
    </FormProvider>
  );
}
