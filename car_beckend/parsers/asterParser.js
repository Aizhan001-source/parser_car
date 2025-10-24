import puppeteer from "puppeteer";
import db from "../models/index.js";
const { City, Brand, Model, Car, CarSpecGroup, CarSpecItem } = db;

const delay = (ms) => new Promise(r => setTimeout(r, ms));

export default async function parser() {
  const browser = await puppeteer.launch({
    headless: false,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    defaultViewport: null
  });

  const page = await browser.newPage();
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );

  try {
    await page.goto("https://aster.kz/cars", { waitUntil: "domcontentloaded", timeout: 60000 });
    console.log("Сайт открыт!");
  } catch (err) {
    console.error("Не удалось открыть сайт:", err.message);
    await browser.close();
    return;
  }

  await page.click("#all-cities").catch(() => {});
  await delay(2000);

  const cities = await page.$$eval(
    "#catalog-cities-big li.catalog-cities-modal__value",
    nodes => nodes.map(n => ({ code: n.dataset.citycode, name: n.innerText.trim() }))
  );

  console.log(`Найдено городов: ${cities.length}`);

  for (const city of cities) {
    console.log(`➡ Парсим город: ${city.name}`);

    const [cityRow] = await City.findOrCreate({
      where: { code: city.code },
      defaults: { name: city.name }
    });


    await page.goto(`https://aster.kz/cars?city=${city.code}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await delay(2000);

    const carLinks = await page.$$eval("div.car.fadeIn a.car-link", nodes => nodes.map(n => n.href));
    console.log(` Найдено объявлений: ${carLinks.length}`);

    for (const link of carLinks) {
      console.log(`   🔹 Заходим в машину: ${link}`);
      const carPage = await browser.newPage();

      try {
        await carPage.goto(link, { waitUntil: "domcontentloaded", timeout: 60000 });
        await delay(800);

        const carData = await carPage.evaluate(() => {
          const name = document.querySelector("h1[itemprop='name']")?.innerText.trim() || "Без названия";
          const price = document.querySelector("div[itemprop='priceSpecification'] meta[itemprop='price']")?.content || null;
          const image = document.querySelector("a[data-notranslate='true']")?.href || null;

          return { name, price, image };
        });

        const [brandName, ...modelParts] = carData.name.split(" ");
        const modelName = modelParts.join(" ").trim() || "Без модели";

        const [brand] = await Brand.findOrCreate({
          where: { name: brandName }
        });

        const [model] = await Model.findOrCreate({
          where: { name: modelName, brand_id: brand.id }
        });

        const newCar = await Car.create({
          city_id: cityRow.id,
          brand_id: brand.id,
          model_id: model.id,
          name: carData.name,
          price: carData.price,
          main_image: carData.image,
          url: link
        });

        const specsButton = await carPage.$("a.btn.btn-light-blue[href*='/specifications/']");
        if (specsButton) {
          await specsButton.click();
          await carPage.waitForSelector(".specs__wrapper", { timeout: 5000 }).catch(() => {});
          await delay(1000);

          const specs = await carPage.$$eval(".specs__wrapper .specs__group", groups =>
            groups.map(group => {
              const title = group.querySelector(".specs__title")?.innerText.trim() || "Без названия";
              const items = Array.from(group.querySelectorAll("ul li")).map(li => {
                const key = li.querySelector("span:first-child")?.innerText.trim() || "";
                const value = li.querySelector("span:last-child")?.innerText.trim() || "";
                return { key, value };
              });
              return { title, items };
            })
          );

          for (const g of specs) {
            const specGroup = await CarSpecGroup.create({
              car_id: newCar.id,
              title: g.title
            });

            for (const item of g.items) {
              await CarSpecItem.create({
                group_id: specGroup.id,
                key: item.key,
                value: item.value
              });
            }
          }
        }

        console.log(`cохранено авто: ${carData.name}`);

      } catch (err) {
        console.warn(`Ошибка при обработке ${link}:`, err.message);
      } finally {
        await carPage.close();
      }
    }
  }

  console.log(" Парсинг завершён!");
  await browser.close();
}

parser();
