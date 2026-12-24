import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

afterEach(cleanup);

describe("CareerPilot", () => {
  it("preserves inputs if a save fails", async () => {
    const api = { list: vi.fn().mockResolvedValue([]), create: vi.fn().mockRejectedValue(new Error("Save failed")) };
    render(<App api={api} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Company" }), { target: { value: "Acme" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Position" }), { target: { value: "Engineer" } });
    fireEvent.click(screen.getByRole("button", { name: "Add application" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Save failed");
    expect(screen.getByRole("textbox", { name: "Company" })).toHaveValue("Acme");
    expect(screen.getByRole("textbox", { name: "Position" })).toHaveValue("Engineer");
  });
  it("renders applications loaded from the API", async () => {
    const api = {
      list: vi.fn().mockResolvedValue([
        { _id: "1", company: "Acme", position: "Engineer", status: "applied" },
      ]),
    };
    render(<App api={api} />);

    expect(await screen.findByText("Engineer")).toBeInTheDocument();
    expect(screen.getByText("Acme")).toBeInTheDocument();
    expect(screen.getByText("applied", { selector: ".status" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Search applications" }), { target: { value: "not-matching" } });
    expect(screen.queryByText("Engineer")).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Search applications" }), { target: { value: "acme" } });
    expect(screen.getByText("Engineer")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Filter status" }), { target: { value: "offer" } });
    expect(screen.queryByText("Engineer")).not.toBeInTheDocument();

  });

  it("submits the application form and refreshes the list", async () => {
    const api = {
      list: vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([
        { _id: "2", company: "Northwind", position: "Designer", status: "saved" },
      ]),
      create: vi.fn().mockResolvedValue({}),
    };
    render(<App api={api} />);

    fireEvent.change(await screen.findByRole("textbox", { name: "Company" }), {
      target: { value: "Northwind" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Position" }), {
      target: { value: "Designer" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add application" }));

    await waitFor(() => expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({
        company: "Northwind",
        position: "Designer",
        status: "saved",
      }),
    ));
    expect(await screen.findByText("Northwind")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Company" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Position" })).toHaveValue("");
  });
});
