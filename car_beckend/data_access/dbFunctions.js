import db from "../models/index.js";
const { Brand, Model, Car, City, Region, Source, Photo, Option } = db;

export async function insertNewBrand(brandName) {
  if (!brandName || !brandName.trim()) brandName = "Unknown";

  const [brand] = await Brand.findOrCreate({
    where: { name: brandName.trim() },
    defaults: { name: brandName.trim() }
  });

  console.log(`Добавлен бренд: ${brand.name}`);
  return brand.id;
}


export async function insertNewModel(modelName, brandId) {
  if (!modelName || !modelName.trim()) modelName = "Unknown Model";

  const [model] = await Model.findOrCreate({
    where: { name: modelName.trim(), brand_id: brandId },
    defaults: { name: modelName.trim(), brand_id: brandId }
  });

  console.log(` Добавлена модель: ${model.name}`);
  return model.id;
}


export async function insertNewCar({
  price,
  brandId,
  modelId,
  year,
  cityId,
  generation,
  body,
  engine,
  transmission,
  drive,
  steering,
  color,
  customs,
  sourceId
}) {
  try {
    const [car, created] = await Car.findOrCreate({
      where: {
        brand_id: brandId,
        model_id: modelId,
        year,
        price
      },
      defaults: {
        brand_id: brandId,
        model_id: modelId,
        year,
        city_id: cityId,
        generation,
        body,
        engine,
        transmission,
        drive,
        steering,
        color,
        customs,
        source_id: sourceId
      }
    });

    console.log(created
      ? ` Добавлен новый автомобиль ${year} ${generation || ""}`
      : `Уже существует автомобиль ${year} ${generation || ""}`);

    return car.id;
  } catch (err) {
    console.error("Ошибка сохранения машины:", err.message);
  }
}

export async function insertNewCity(cityName, regionId) {
  const code = cityName.toLowerCase().replace(/\s+/g, "-");

  const [city] = await City.findOrCreate({
    where: { name: cityName },
    defaults: { name: cityName, code, region_id: regionId }
  });

  console.log(` Добавлен город: ${cityName}`);
  return city.id;
}


export async function insertNewRegion(regionName) {
  const [region] = await Region.findOrCreate({
    where: { name: regionName },
    defaults: { name: regionName }
  });

  console.log(`🌍 Добавлен регион: ${regionName}`);
  return region.id;
}

export async function insertNewSource(sourceName) {
  const [source] = await Source.findOrCreate({
    where: { name: sourceName },
    defaults: { name: sourceName }
  });

  console.log(`📡 Добавлен источник: ${sourceName}`);
  return source.id;
}


export async function insertNewPhoto(carId, url) {
  const [photo] = await Photo.findOrCreate({
    where: { car_id: carId, url },
    defaults: { car_id: carId, url }
  });

  console.log(` Добавлено фото для авто ID ${carId}`);
  return photo.id;
}

export async function insertNewOption(carId, name, value) {
  const [option] = await Option.findOrCreate({
    where: { car_id: carId, name, value },
    defaults: { car_id: carId, name, value }
  });

  console.log(` Добавлена опция: ${name} — ${value}`);
  return option.id;
}
