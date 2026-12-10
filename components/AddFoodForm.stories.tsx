import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, mocked, userEvent, within } from "storybook/test";
import { addFood } from "@/app/actions";
import { AddFoodForm } from "./AddFoodForm";

const meta = {
  title: "Today/AddFoodForm",
  component: AddFoodForm,
  tags: ["autodocs"],
} satisfies Meta<typeof AddFoodForm>;

export default meta;
type Story = StoryObj<typeof meta>;

async function fillInPistachios(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.type(canvas.getByLabelText("Food name"), "Pistachios");
  await userEvent.type(canvas.getByLabelText("kcal/100g"), "562");
  await userEvent.type(canvas.getByLabelText("carbs/100g"), "28");
  await userEvent.type(canvas.getByLabelText("protein/100g"), "20");
  await userEvent.type(canvas.getByLabelText("fat/100g"), "45,3");
  await userEvent.click(canvas.getByRole("button", { name: "Save food" }));
  return canvas;
}

export const Empty: Story = {};

// a saved food shows a confirmation and the form is empty for the next one
export const Saved: Story = {
  beforeEach: () => {
    mocked(addFood).mockResolvedValue({ status: "saved", message: "Saved Pistachios." });
  },
  play: async ({ canvasElement }) => {
    const canvas = await fillInPistachios(canvasElement);

    await expect(await canvas.findByRole("status")).toHaveTextContent("Saved Pistachios.");
    await expect(canvas.getByLabelText("Food name")).toHaveValue("");
  },
};

// a name that's already in the library shows why, and keeps what was typed
export const NameAlreadyInLibrary: Story = {
  beforeEach: () => {
    mocked(addFood).mockResolvedValue({
      status: "error",
      message: "“Pistachios” is already in your library. Use a different name.",
      values: {
        name: "Pistachios",
        kcalPer100g: "562",
        carbsPer100g: "28",
        proteinPer100g: "20",
        fatPer100g: "45,3",
      },
    });
  },
  play: async ({ canvasElement }) => {
    const canvas = await fillInPistachios(canvasElement);

    const alert = await canvas.findByText(/already in your library/);
    await expect(alert).toHaveAttribute("role", "alert");
    await expect(canvas.getByLabelText("Food name")).toHaveValue("Pistachios");
    await expect(canvas.getByLabelText("fat/100g")).toHaveValue("45,3");
  },
};
