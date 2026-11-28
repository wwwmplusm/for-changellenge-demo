import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
const port = String(30000 + Math.floor(Math.random() * 10000)),
  base = "http://127.0.0.1:" + port;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  { env: { ...process.env, PASSPORT_VERIFY: "1" }, stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 100; i++) {
    if (
      await fetch(base)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((r) => setTimeout(r, 100));
  }
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_BIN || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  const p = await browser.newPage();
  const click = (s) => p.getByRole("button", { name: s, exact: true }).click();
  await p.goto(base);
  await click("Посмотреть отклик кандидата →");
  await click("Пройти тест");
  for (const t of await p.locator("textarea").all())
    await t.fill("Демонстрационный ответ");
  await click("Посмотреть результат глазами рекрутера");
  await click("Реальный пример");
  await p.getByLabel("Название").fill("Разработчик FinPulse");
  await click("Соискателю");
  await p
    .getByLabel("Своя презентация · PDF до 20 МБ")
    .setInputFiles("public/multibank.pdf");
  if (process.env.VERIFY_GITHUB)
    await p
      .getByLabel("Ссылка на GitHub")
      .fill("https://github.com/octocat/Hello-World");
  await click("Составить тест");
  await p.locator("textarea").first().waitFor();
  for (const t of await p.locator("textarea").all())
    await t.fill("Проверю время обновления и доступность банка.");
  await p.route(
    "**/api/trial",
    (r) => r.fulfill({ status: 503, json: { error: "Тестовый сбой" } }),
    { times: 1 },
  );
  await click("Подготовить разбор ответов");
  await p.getByText("Тестовый сбой", { exact: true }).waitFor();
  await click("Подготовить разбор ответов");
  await p.getByText("Видно в источнике", { exact: true }).waitFor();
  await p
    .getByText("История взаимодействия с ИИ и ответы", { exact: true })
    .click();
  assert.equal(
    await p
      .getByText("Проверю время обновления и доступность банка.", {
        exact: true,
      })
      .count(),
    3,
  );
  console.log(
    "Оба режима, загрузка PDF, история и повторная отправка проверены.",
  );
} finally {
  await browser?.close();
  server.kill();
}
