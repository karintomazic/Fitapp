import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MonthBlock } from "./MonthBlock";

const meta = {
  title: "History/MonthBlock",
  component: MonthBlock,
  tags: ["autodocs"],
  args: {
    label: "October 2026",
    burned: 66300,
    consumed: 54100,
    deficit: 12200,
    carbs: 5400,
    protein: 3360,
    fat: 1650,
    hasFoodData: true,
  },
} satisfies Meta<typeof MonthBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoFoodLogged: Story = { args: { consumed: 0, deficit: 66300, hasFoodData: false } };

export const Dark: Story = { globals: { theme: "dark" } };
