import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PeriodSummary } from "./PeriodSummary";

const meta = {
  title: "History/PeriodSummary",
  component: PeriodSummary,
  tags: ["autodocs"],
  args: {
    burned: 2210,
    consumed: 1740,
    deficit: 470,
    carbs: 180.5,
    protein: 112,
    fat: 55.2,
    hasEnergyData: true,
    hasFoodData: true,
  },
} satisfies Meta<typeof PeriodSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Deficit: Story = {};
export const Surplus: Story = { args: { consumed: 2500, deficit: -290 } };
export const NoSync: Story = { args: { burned: 0, deficit: -1740, hasEnergyData: false } };
export const NoData: Story = { args: { hasEnergyData: false, hasFoodData: false } };

export const Dark: Story = { globals: { theme: "dark" } };
export const DarkSurplusNoSync: Story = {
  globals: { theme: "dark" },
  args: { burned: 0, consumed: 2500, deficit: -2500, hasEnergyData: false },
};
