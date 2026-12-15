export async function choose(page, label, name) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  const option = page.getByRole("option", { name, exact: true });
  if (label === "Change focus") {
    await page.locator('[role="option"]:focus').waitFor();
    await page.keyboard.type((await option.innerText()).slice(0, 3));
    await option.and(page.locator(":focus")).waitFor();
    await page.keyboard.press("Enter");
  } else {
    await option.click();
  }
  await page.getByRole("listbox").waitFor({ state: "hidden" });
}
