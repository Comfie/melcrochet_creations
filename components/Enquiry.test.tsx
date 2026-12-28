// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AddItem, Basket, BasketLink } from "./Enquiry";
import LessonBooking from "./LessonBooking";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

it("keeps distinct variants, restores quantities, encodes notes and removes items", async () => {
  const user = userEvent.setup();
  const product = { id: "1", slug: "hat", name: "Hat" };
  render(
    <>
      <BasketLink />
      <AddItem {...product} colour="Red" />
      <AddItem {...product} colour="Blue" />
    </>,
  );
  const [red, blue] = screen.getAllByText("Add to enquiry");
  await user.click(red);
  await user.click(red);
  await user.click(blue);
  expect(screen.getByLabelText("Enquiry list, 3 items")).toBeInTheDocument();
  cleanup();
  render(<Basket />);
  const first = screen.getAllByRole("article")[0];
  await user.type(within(first).getByLabelText(/Note/), "A & B #1");
  const href = screen.getByText("Enquire via WhatsApp").closest("a")!.href;
  const message = new URL(href).searchParams.get("text");
  expect(message).toContain("2 × Hat\nColour: Red");
  expect(message).toContain("1 × Hat\nColour: Blue");
  expect(message).toContain("A & B #1");
  await user.click(within(first).getByRole("button", { name: "Remove Hat" }));
  expect(screen.getAllByRole("article")).toHaveLength(1);
});

it("rejects missing details and opens a single lesson draft with validated fields", async () => {
  const user = userEvent.setup();
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  render(<LessonBooking />);
  const submit = screen.getByRole("button");
  await user.click(submit);
  expect(open).not.toHaveBeenCalled();
  expect(screen.getAllByRole("alert")).toHaveLength(6);
  for (const [input, value] of Object.entries(["A & B", "a@example.com", "Monday", "10 am"])) {
    await user.type(screen.getAllByRole("textbox")[Number(input)], value);
  }
  await user.click(screen.getByRole("radio", { name: "Beginner" }));
  await user.click(screen.getByRole("radio", { name: "No" }));
  await user.click(submit);
  expect(open).toHaveBeenCalledTimes(1);
  const url = new URL(String(open.mock.calls[0][0]));
  expect(url.hostname).toBe("wa.me");
  expect(url.searchParams.get("text")).toContain("Name: A & B");
  expect(url.searchParams.get("text")).toContain("Starter kit: No");
});

it("offers card colours and keeps the selection editable after reload", async () => {
  const user = userEvent.setup();
  const options = { colours: ["Red", "Blue"], sizes: ["Small"] };
  const product = { id: "123", name: "Hat", slug: "hat" };
  render(<AddItem {...product} options={options} />);
  const dialog = document.querySelector("dialog")!;
  dialog.showModal = () => dialog.setAttribute("open", "");
  dialog.close = () => dialog.removeAttribute("open");
  await user.click(screen.getByRole("button", { name: "Add to enquiry" }));
  await user.click(screen.getByRole("radio", { name: "Red" }));
  await user.click(within(dialog).getByRole("button", { name: "Add to enquiry" }));
  cleanup();
  render(<Basket catalogue={[{ ...options, id: "123", price: 100, imageUrl: null }]} />);
  expect(screen.getByRole("radio", { name: "Red" })).toBeChecked();
  await user.click(screen.getByRole("radio", { name: "Blue" }));
  const draft = new URL(screen.getByText("Enquire via WhatsApp").closest("a")!.href).searchParams.get("text");
  expect(draft).toContain("Colour: Blue");
  expect(draft).toContain("Size: Small");
});
