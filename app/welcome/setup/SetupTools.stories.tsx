import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { SyncKeyGenerator } from "./SetupTools";

const meta = {
  title: "Setup guide/SyncKeyGenerator",
  component: SyncKeyGenerator,
  tags: ["autodocs"],
} satisfies Meta<typeof SyncKeyGenerator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BeforeClick: Story = {};

export const MakesAKey: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Make my sync key" }));

    // 32 random bytes, shown as 64 hex characters
    await expect(canvas.getByText(/^[0-9a-f]{64}$/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Copy" })).toBeVisible();
  },
};

export const Dark: Story = { globals: { theme: "dark" } };
