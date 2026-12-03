// Fake server actions for Storybook. The real ones in app/actions.ts talk to
// the database, which a story can't do. These only record that they were
// called, so a story can check that a form was submitted.
import { fn } from "storybook/test";

export const addFood = fn().mockName("addFood");
export const deleteFood = fn().mockName("deleteFood");
export const logFood = fn().mockName("logFood");
export const deleteFoodEntry = fn().mockName("deleteFoodEntry");
export const logWeight = fn().mockName("logWeight");
export const saveProfile = fn().mockName("saveProfile");
