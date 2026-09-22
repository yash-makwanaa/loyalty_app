import { registerBrand } from './brand-registry';
import { BRANDS } from './constants';

export class BaseBrand {
  static brandName: string;
  static logo: string;
  static backgroundColor: string;
  static displayName: string;
  static isFeatured: boolean;
}

@registerBrand()
class Amazon extends BaseBrand {
  static brandName = BRANDS.AMAZON;
  static logo: string = 'https://logos.casho.co/amazon-name-icon.svg';
  static backgroundColor: string = '#F1802D';
  static displayName: string = 'Amazon';
  static isFeatured: boolean = true;
}

@registerBrand()
class Flipkart extends BaseBrand {
  static brandName = BRANDS.FLIPKART;
  static logo: string = 'https://logos.casho.co/flipkart-name-icon.svg';
  static backgroundColor: string = '#027CD5';
  static displayName: string = 'Flipkart';
  static isFeatured: boolean = true;
}

@registerBrand()
class Uber extends BaseBrand {
  static brandName = BRANDS.UBER;
  static logo: string = 'https://logos.casho.co/uber-name-icon.svg';
  static backgroundColor: string = '#DB40FF';
  static displayName: string = 'Uber';
  static isFeatured: boolean = false;
}
export { Amazon, Uber, Flipkart };
