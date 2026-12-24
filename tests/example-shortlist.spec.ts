import { expect, test } from "@playwright/test";

test("example shortlist works with mouse and keyboard and does not persist on reload", async ({ page }) => {
  await page.goto("/");
  const listing = page.getByRole("button", { name: "Add example listing to shortlist" });
  const profile = page.getByRole("button", { name: "Add founding profile template to shortlist" });
  const transformation = page.getByRole("button", { name: "Add example transformation to shortlist" });
  const panel = page.getByRole("region", { name: "Example shortlist" });
  const status = panel.getByRole("status");
  await expect(listing).toBeEnabled();
  await expect(status).toHaveText("No examples selected.");
  await listing.click();
  await profile.focus();
  await page.keyboard.press("Space");
  await expect(listing).toHaveAttribute("aria-pressed", "true");
  await expect(profile).toHaveAttribute("aria-pressed", "true");
  await expect(transformation).toHaveAttribute("aria-pressed", "false");
  await expect(status).toContainText("Selected 2 of 3");
  await listing.click();
  await expect(listing).toHaveAttribute("aria-pressed", "false");
  await panel.getByRole("button", { name: "Clear example shortlist" }).click();
  await expect(status).toHaveText("No examples selected.");
  await transformation.click();
  await expect(status).toContainText("From dated to destination (example)");
  await page.reload();
  await expect(transformation).toHaveAttribute("aria-pressed", "false");
  await expect(status).toHaveText("No examples selected.");
});

test("leaving and returning with browser history clears the page-local shortlist", async ({ page }) => {
  await page.goto("/");
  const listing = page.getByRole("button", { name: "Add example listing to shortlist" });
  const status = page.getByRole("region", { name: "Example shortlist" }).getByRole("status");
  await listing.click();
  await expect(status).toContainText("Selected 1 of 3");
  await page.getByRole("link", { name: "Sign In", exact: true }).click();
  await expect(page).toHaveURL(/\/join/);
  await page.goBack();
  await expect(listing).toBeEnabled();
  await expect(listing).toHaveAttribute("aria-pressed", "false");
  await expect(status).toHaveText("No examples selected.");
});
