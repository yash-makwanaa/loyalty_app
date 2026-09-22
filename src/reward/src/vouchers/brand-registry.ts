import { Brand } from '../models';
import { BaseBrand } from './brands';

export const brandRegistry: { [key: string]: typeof BaseBrand } = {};

export function registerBrand() {
  return function (targetClass: any) {
    if (targetClass.prototype instanceof BaseBrand) {
      const brandData = {
        name: targetClass.brandName,
        logo: targetClass.logo,
        backgroundColor: targetClass.backgroundColor,
        displayName: targetClass.displayName,
        isFeatured: targetClass.isFeatured,
      };

      Brand.findOneAndUpdate({ name: brandData.name }, brandData, { upsert: true, new: true })
        .then((result) => {
          console.log(`Brand ${result.displayName} added to db successfully.`);
          brandRegistry[result.id] = targetClass;
        })
        .catch((error) => {
          console.error(`Error saving brand ${brandData.displayName} to the database:`, error);
        });
    }
  };
}
