import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MacroTag } from "./MacroTag";

const meta = {
  title: "Pieces/MacroTag",
  component: MacroTag,
  tags: ["autodocs"],
  args: { kind: "carbs", value: 27.5 },
} satisfies Meta<typeof MacroTag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Carbs: Story = {};
export const Protein: Story = { args: { kind: "protein", value: 32 } };
export const Fat: Story = { args: { kind: "fat", value: 12.4 } };

export const Dark: Story = { globals: { theme: "dark" } };
