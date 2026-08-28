import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ApplicationForm from "../components/ApplicationForm";

const TYPES = ["New Registration", "RSD Interview"];

describe("ApplicationForm component", () => {
  test("renders all fields for a new application", () => {
    render(<ApplicationForm types={TYPES} onSubmit={vi.fn()} />);
    expect(screen.getByText(/application type/i)).toBeInTheDocument();
    expect(screen.getByText(/office location/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit application/i })).toBeInTheDocument();
  });

  test("calls onSubmit with the entered values", async () => {
    const handleSubmit = vi.fn().mockResolvedValue();
    render(<ApplicationForm types={TYPES} onSubmit={handleSubmit} />);

    await userEvent.selectOptions(screen.getByRole("combobox"), "RSD Interview");
    fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: "Nairobi Service Center" } });
    fireEvent.click(screen.getByRole("button", { name: /submit application/i }));

    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        application_type: "RSD Interview",
        office_location: "Nairobi Service Center",
      })
    );
  });

  test("shows a Cancel button and Save label when editing", () => {
    render(
      <ApplicationForm
        types={TYPES}
        initialValues={{ application_type: "New Registration", office_location: "Kakuma" }}
        submitLabel="Save Changes"
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
  });
});
