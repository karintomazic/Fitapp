import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { deleteFoodEntry, logFood } from "@/app/actions";
import { MealBlock } from "./MealBlock";

const meta = {
  title: "Today/MealBlock",
  component: MealBlock,
  tags: ["autodocs"],
  args: {
    meal: "lunch",
    title: "Lunch",
    entries: [
      { id: 1, label: "Chicken salad", grams: 350, kcal: 420, carbs: 12, protein: 45, fat: 20.5 },
      { id: 2, label: "Apple", grams: 150, kcal: 78, carbs: 20.7, protein: 0.5, fat: 0.3 },
    ],
    foods: [
      { id: 1, name: "Apple" },
      { id: 2, name: "Chicken salad" },
      { id: 3, name: "Pistachios" },
    ],
  },
} satisfies Meta<typeof MealBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithFood: Story = {};

export const Empty: Story = { args: { entries: [] } };

export const EmptyFoodLibrary: Story = { args: { entries: [], foods: [] } };

// Pick a food, type the grams and press Add
export const LogAFood: Story = {
  args: { entries: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("+ Add food"));
    await userEvent.click(canvas.getByText("Pistachios"));
    await userEvent.type(canvas.getByLabelText("Grams of Pistachios"), "30");
    await userEvent.click(canvas.getAllByRole("button", { name: "Add" })[2]);
    await expect(logFood).toHaveBeenCalled();
  },
};

// ✕ asks first, and only "Delete" removes the entry
export const DeleteAnEntry: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Delete Apple" }));
    await expect(deleteFoodEntry).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Yes, delete Apple" }));
    await expect(deleteFoodEntry).toHaveBeenCalled();
  },
};

// Cancel keeps the entry and puts focus back on the ✕
export const CancelDeleting: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Delete Apple" }));
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(deleteFoodEntry).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Delete Apple" })).toHaveFocus(),
    );
  },
};

// Escape works like Cancel
export const EscapeCancels: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Delete Apple" }));
    await userEvent.keyboard("{Escape}");

    await expect(canvas.queryByRole("button", { name: "Cancel" })).toBeNull();
    await expect(deleteFoodEntry).not.toHaveBeenCalled();
  },
};

export const Dark: Story = { globals: { theme: "dark" } };
