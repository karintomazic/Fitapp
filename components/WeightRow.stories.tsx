import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { WeightRow } from "./WeightRow";

const meta = {
  title: "Weight/WeightRow",
  component: WeightRow,
  tags: ["autodocs"],
  args: {
    date: "2026-11-16",
    morningKg: 64.2,
    eveningKg: 64.9,
    deficit: 470,
    hasEnergyData: true,
  },
} satisfies Meta<typeof WeightRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MorningAndEvening: Story = {};
export const MorningOnly: Story = { args: { eveningKg: null } };
export const NoSync: Story = { args: { hasEnergyData: false } };
export const NoData: Story = { args: { morningKg: null, eveningKg: null, hasEnergyData: false } };

// eating more than you burned shows "290 surplus", not "-290 deficit"
export const Surplus: Story = {
  args: { deficit: -290 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("290 surplus")).toBeVisible();
  },
};
export const Dark: Story = { globals: { theme: "dark" } };
export const DarkNoSync: Story = { globals: { theme: "dark" }, args: { hasEnergyData: false } };
