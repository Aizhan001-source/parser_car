import puppeteer from "puppeteer";
import db from "../models/index.js";

const { Region, City, Brand, Model, Car } = db;

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export default async function parser() {
  const browser = await puppeteer.launch({
    headless: false,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const page = await browser.newPage();

  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );

  try {
    await page.goto("https://kolesa.kz/cars/", { waitUntil: "domcontentloaded", timeout: 60000 });
    console.log(" Сайт открыт!");
  } catch (err) {
    console.error(" Не удалось открыть сайт:", err.message);
    await browser.close();
    return;
  }

  try {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "ещё");
      if (btn) btn.click();
    });
    await delay(5000);
  } catch (err) {
    console.warn(" Не удалось кликнуть 'Ещё':", err.message);
  }

  const regionData = await page.$$eval(".filter-region__list button", buttons =>
    buttons.map(btn => ({
      alias: btn.getAttribute("data-alias"),
      name: btn.innerText.trim()
    }))
  );

  console.log(` Найдено ${regionData.length} регионов`);

  for (const region of regionData) {
    console.log(`Обрабатываем регион: ${region.name}`);

    try {
      await page.evaluate(alias => {
        const btn = document.querySelector(`button[data-alias='${alias}']`);
        if (btn) btn.click();
      }, region.alias);
      await delay(5000);
    } catch (err) {
      console.warn(` Не удалось выбрать регион ${region.name}:`, err.message);
      continue;
    }

    const showBtn = await page.$("button.js__search-form-submit");
    if (!showBtn) {
      console.warn(`⚠️ Кнопка 'Показать объявления' не найдена для ${region.name}`);
      await page.goto("https://kolesa.kz/cars/", { waitUntil: "domcontentloaded" });
      continue;
    }

    await showBtn.click();
    await delay(4000);
    console.log(`Показаны объявления для ${region.name}`);


    let pageCount = 1;
    try {
      pageCount = await page.$$eval(".pager ul li a", els => {
        const pages = els.map(el => parseInt(el.innerText)).filter(n => !isNaN(n));
        return pages.length ? Math.max(...pages) : 1;
      });
    } catch {
      console.warn("⚠️ Не удалось определить количество страниц");
    }

    console.log(`В регионе ${region.name}: ${pageCount} страниц`);

    const baseUrl = await page.evaluate(() => {
      const canonical = document.querySelector('link[rel="canonical"]');
      return canonical ? canonical.href : window.location.href.split("?")[0];
    });

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const url = pageNum === 1 ? baseUrl : `${baseUrl}?page=${pageNum}`;
      try {
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
        console.log(` Парсим страницу ${pageNum}/${pageCount} региона ${region.name}`);
        await delay(4000);
      } catch (err) {
        console.warn(`⚠️ Страница ${url} не загрузилась:`, err.message);
        continue;
      }

      let links = [];
      try {
        links = await page.$$eval(".a-card__title a", els => els.map(el => el.href));
        console.log(`🔗 Найдено ${links.length} объявлений`);
      } catch {
        console.warn("⚠️ Не удалось получить ссылки на объявления");
        continue;
      }

      for (const link of links) {
        try {
          await page.goto(link, { waitUntil: "domcontentloaded", timeout: 60000 });
          await delay(5000);

          const carDetails = await page.evaluate(() => {
            const priceEl = document.querySelector('div.offer__price[data-test="offer-price"]');
            const parametersEl = document.querySelector('div.offer__parameters[data-test="offer-parameters"]');
            const brandEl = document.querySelector('span[itemprop="brand"]');
            const yearEl = document.querySelector('span.year');
            const optionsEls = document.querySelectorAll('p.offer_options span.offer_option-label');

            const parameters = {};
            if (parametersEl) {
              parametersEl.querySelectorAll("dl").forEach(dl => {
                const key = dl.querySelector("dt.value-title")?.innerText.trim();
                const value = dl.querySelector("dd.value")?.innerText.trim();
                if (key && value) parameters[key] = value;
              });
            }

            const options = Array.from(optionsEls).map(el => el.innerText.trim());

            return {
              price: priceEl ? priceEl.innerText.replace(/\s+/g, " ").trim() : null,
              brand: brandEl ? brandEl.innerText.trim() : null,
              year: yearEl ? yearEl.innerText.trim() : null,
              city: parameters["Город"] || null,
              generation: parameters["Поколение"] || null,
              body: parameters["Кузов"] || null,
              engine: parameters["Объем двигателя, л"] || null,
              transmission: parameters["Коробка передач"] || null,
              drive: parameters["Привод"] || null,
              steering: parameters["Руль"] || null,
              color: parameters["Цвет"] || null,
              customs: parameters["Растаможен в Казахстане"] || null,
              options,
            };
          });

          console.log(" Найдена машина:", carDetails);

          try {
            let brand = null;
            if (carDetails.brand) {
              brand = await Brand.findOne({ where: { name: carDetails.brand } });
              if (!brand) {
                brand = await Brand.create({ name: carDetails.brand });
                console.log(` Добавлен новый бренд: ${carDetails.brand}`);
              }
            }

            const modelName = carDetails.generation || "Не указана";
            let model = null;
            if (brand) {
              model = await Model.findOne({
                where: { name: modelName, brand_id: brand.id }, 
              });
              if (!model) {
                model = await Model.create({
                  name: modelName,
                  brand_id: brand.id, 
                });
                console.log(` Добавлена модель: ${modelName} (${brand.name})`);
              }
            }

            await Car.create({
              brand_id: brand ? brand.id : null,   
              model_id: model ? model.id : null,   
              price: carDetails.price,
              city: carDetails.city,
              generation: carDetails.generation,
              body: carDetails.body,
              engine: carDetails.engine,
              transmission: carDetails.transmission,
              drive: carDetails.drive,
              steering: carDetails.steering,
              color: carDetails.color,
              customs: carDetails.customs,
              year: carDetails.year,
              options: carDetails.options.join(", "),
            });

            console.log(" Данные по машине сохранены в базе");
          } catch (err) {
            console.error("Ошибка сохранения в базе:", err.message);
          }

        } catch (err) {
          console.warn(`⚠️ Ошибка при открытии объявления ${link}:`, err.message);
        }
      }

      try {
        await page.goto("https://kolesa.kz/cars/", { waitUntil: "domcontentloaded" });
        await delay(4000);
      } catch {}
    }
  }

  console.log(" Парсинг завершен!");
  await browser.close();
}

parser();
