import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MacroRing } from "./MacroRing";

const meta = {
  title: "Today/MacroRing",
  component: MacroRing,
  tags: ["autodocs"],
  args: { label: "Protein", grams: 64, goal: 120, color: "var(--mint)" },
  decorators: [
    (Story) => (
      <div className="w-32">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MacroRing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const HalfWay: Story = {};
export const Empty: Story = { args: { grams: 0 } };
export const OverGoal: Story = {
  args: { label: "Fat", grams: 75, goal: 60, color: "var(--peach)" },
};

export const Dark: Story = { globals: { theme: "dark" } };
