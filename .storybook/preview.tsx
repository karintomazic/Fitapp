import type { Preview } from "@storybook/nextjs-vite";
import { sb } from "storybook/test";
// Tailwind and the app's colours, so stories look like the real app
import "../app/globals.css";

// Server actions use the fake versions in app/__mocks__/actions.ts
sb.mock(import("../app/actions.ts"));

const preview: Preview = {
  // A "Theme" switch in the Storybook toolbar, light or dark
  globalTypes: {
    theme: {
      description: "Light or dark mode",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: ["light", "dark"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },

  decorators: [
    // Sets data-theme on <html> like the app's ThemeToggle does
    (Story, context) => {
      if (context.globals.theme === "dark") {
        document.documentElement.dataset.theme = "dark";
      } else {
        delete document.documentElement.dataset.theme;
      }
      // the app's pages are max-w-md wide, so stories are too
      return (
        <div className="mx-auto max-w-md">
          <Story />
        </div>
      );
    },
  ],

  parameters: {
    layout: "padded",
    // Fitapp is a phone app, so stories open at phone width
    viewport: {
      options: { iphone: { name: "iPhone", styles: { width: "390px", height: "844px" } } },
    },
    nextjs: { appDirectory: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Any accessibility error from axe fails the story's test.
    // Colour contrast stays switched on.
    a11y: {
      test: "error",
    },
  },
};

export default preview;
