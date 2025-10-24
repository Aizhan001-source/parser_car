import {
    insertNewBrand,
    insertNewModel,
    insertNewGeneration,
    insertNewCar,
    insertNewOption,
    insertNewPhoto,
  } from "../data_acces/repository.js";
  
  /**
   * Сохраняет одно авто в базу
   * @param {Object} carData 
   */
  export async function saveCar(carData) {
    try {
      if (!carData.model) {
        console.warn("Пропущено авто без модели");
        return;
      }
  
      const brandName = carData.brand?.trim() || "Unknown";
      const brandId = await insertNewBrand(brandName);
  

      const modelId = await insertNewModel(carData.model?.trim(), brandId);
  
      let generationId = null;
      if (carData.generation) {
        generationId = await insertNewGeneration(carData.generation?.trim(), modelId);
      }

      const carId = await insertNewCar({
        price: carData.price || 0,
        year: carData.year || null,
        cityId: carData.cityId || null,
        brandId,
        modelId,
        generationId,
        sourceId: carData.sourceId || null,
        link: carData.link || "",
      });
  
      console.log(` Авто сохранено: ${carData.brand} ${carData.model}`);
  
      if (Array.isArray(carData.options)) {
        for (const opt of carData.options) {
          await insertNewOption(opt.name, opt.value, carId);
        }
      }
  
      if (Array.isArray(carData.photos)) {
        for (const photoUrl of carData.photos) {
          await insertNewPhoto(photoUrl, carId);
        }
      }
  
      return carId;
    } catch (error) {
      console.error(" Ошибка при сохранении авто:", error.message);
    }
  }
  