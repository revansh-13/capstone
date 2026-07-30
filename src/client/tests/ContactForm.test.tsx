import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import ContactForm from "../components/ContactForm.js";
import { describe, test, beforeAll, afterAll, afterEach, expect } from "vitest";

const server = setupServer(
  http.post("/api/contact", async ({ request }) => {
    const data = await request.json();

    if (data.message.length < 10) {
      return HttpResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 },
      );
    }

    return HttpResponse.json(
      { success: true, message: "Thank you for reaching out! We'll get back to you soon." },
      { status: 200 },
    );
  }),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("ContactForm", () => {
  test("renders all form fields", () => {
    render(<ContactForm />);

    expect(screen.getByText("Contact Me")).toBeInTheDocument();
    expect(screen.getByLabelText("Name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByLabelText("Message *")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send Message" })).toBeInTheDocument();
  });

  test("shows validation errors when fields are empty and blurred", async () => {
    render(<ContactForm />);

    fireEvent.blur(screen.getByLabelText("Name *"));
    fireEvent.blur(screen.getByLabelText("Email *"));
    fireEvent.blur(screen.getByLabelText("Message *"));

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
      expect(screen.getByText("Email is required")).toBeInTheDocument();
      expect(screen.getByText("Message is required")).toBeInTheDocument();
    });
  });

  test("shows email validation error for invalid email on blur", async () => {
    render(<ContactForm />);

    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "not-an-email" } });
    fireEvent.blur(screen.getByLabelText("Email *"));

    await waitFor(() => {
      expect(screen.getByText("Please enter a valid email address")).toBeInTheDocument();
    });
  });

  test("shows message validation error for message less than 10 characters", async () => {
    render(<ContactForm />);

    fireEvent.change(screen.getByLabelText("Message *"), { target: { value: "Short" } });
    fireEvent.blur(screen.getByLabelText("Message *"));

    await waitFor(() => {
      expect(screen.getByText("Message must be at least 10 characters")).toBeInTheDocument();
    });
  });

  test("submits valid form and shows success message", async () => {
    const { container } = render(<ContactForm />);

    fireEvent.change(screen.getByLabelText("Name *"), { target: { value: "Alice Johnson" } });
    fireEvent.blur(screen.getByLabelText("Name *"));

    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "alice@example.com" } });
    fireEvent.blur(screen.getByLabelText("Email *"));

    fireEvent.change(screen.getByLabelText("Message *"), { target: { value: "This is a test message that is at least ten characters long." } });
    fireEvent.blur(screen.getByLabelText("Message *"));

    const form = container.querySelector("form")!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText("Thank you for reaching out! We'll get back to you soon.")).toBeInTheDocument();
    });
  });

  test("shows error message on server failure", async () => {
    server.use(
      http.post("/api/contact", async () => {
        return HttpResponse.json(
          { success: false, message: "Server error occurred" },
          { status: 500 },
        );
      }),
    );

    const { container } = render(<ContactForm />);

    fireEvent.change(screen.getByLabelText("Name *"), { target: { value: "Bob" } });
    fireEvent.blur(screen.getByLabelText("Name *"));

    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "bob@example.com" } });
    fireEvent.blur(screen.getByLabelText("Email *"));

    fireEvent.change(screen.getByLabelText("Message *"), { target: { value: "Valid message here." } });
    fireEvent.blur(screen.getByLabelText("Message *"));

    const form = container.querySelector("form")!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText("Server error occurred")).toBeInTheDocument();
    });
  });

  test("submit button shows loading state while submitting", async () => {
    let resolvePromise: (value: unknown) => void = () => {};

    server.use(
      http.post("/api/contact", async () => {
        return new Promise((resolve) => {
          resolvePromise = resolve;
        });
      }),
    );

    const { container } = render(<ContactForm />);

    fireEvent.change(screen.getByLabelText("Name *"), { target: { value: "Charlie" } });
    fireEvent.blur(screen.getByLabelText("Name *"));

    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "charlie@example.com" } });
    fireEvent.blur(screen.getByLabelText("Email *"));

    fireEvent.change(screen.getByLabelText("Message *"), { target: { value: "A long enough message for testing." } });
    fireEvent.blur(screen.getByLabelText("Message *"));

    const form = container.querySelector("form")!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Sending..." })).toBeInTheDocument();
    });

    resolvePromise(
      HttpResponse.json(
        { success: true, message: "Thank you for reaching out! We'll get back to you soon." },
        { status: 200 },
      ),
    );
  });
});
