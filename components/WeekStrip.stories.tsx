import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { WeekStrip } from "./WeekStrip";

const meta = {
  title: "Today/WeekStrip",
  component: WeekStrip,
  tags: ["autodocs"],
  args: {
    week: [
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ],
    today: "2026-12-03",
    loggedDates: new Set(["2026-11-30", "2026-12-02", "2026-12-03"]),
  },
} satisfies Meta<typeof WeekStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MiddleOfTheWeek: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // past days and today are links to the calendar, future days are not
    await expect(canvas.getAllByRole("link")).toHaveLength(4);
  },
};

export const Monday: Story = {
  args: { today: "2026-11-30", loggedDates: new Set(["2026-11-30"]) },
};

export const Dark: Story = { globals: { theme: "dark" } };
