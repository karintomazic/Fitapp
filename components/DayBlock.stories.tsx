import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { DayBlock } from "./DayBlock";

const meta = {
  title: "History/DayBlock",
  component: DayBlock,
  tags: ["autodocs"],
  args: {
    date: "2026-11-16",
    burned: 2210,
    hasEnergyData: true,
    entries: [
      {
        id: 1,
        meal: "breakfast",
        label: "Greek yogurt",
        grams: 200,
        kcal: 194,
        carbs: 7.2,
        protein: 20,
        fat: 10,
      },
      {
        id: 2,
        meal: "lunch",
        label: "Chicken salad",
        grams: 350,
        kcal: 420,
        carbs: 12,
        protein: 45,
        fat: 20.5,
      },
      {
        id: 3,
        meal: "dinner",
        label: "Pistachios",
        grams: 30,
        kcal: 169,
        carbs: 8.2,
        protein: 6.1,
        fat: 13.6,
      },
    ],
  },
} satisfies Meta<typeof DayBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = { args: { open: true } };

export const NothingLogged: Story = {
  args: { entries: [], hasEnergyData: false, burned: 0 },
};

// Opening the day shows the table of what was eaten
export const OpensOnClick: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Mon 16 Nov"));
    await expect(canvas.getByRole("table")).toBeVisible();
    await expect(canvas.getByRole("cell", { name: "Chicken salad" })).toBeVisible();
  },
};

export const Dark: Story = { globals: { theme: "dark" }, args: { open: true } };
