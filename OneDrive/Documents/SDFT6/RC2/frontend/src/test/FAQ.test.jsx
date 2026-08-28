import { render, screen } from "@testing-library/react";
import FAQ from "../pages/FAQ";
import { faqData } from "../data/faqData";

describe("FAQ page", () => {
  test("renders the page heading", () => {
    render(<FAQ />);
    expect(screen.getByRole("heading", { name: /frequently asked questions/i })).toBeInTheDocument();
  });

  test("renders every FAQ entry", () => {
    render(<FAQ />);
    faqData.forEach((faq) => {
      expect(screen.getByText(faq.question)).toBeInTheDocument();
    });
  });
});
