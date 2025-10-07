export enum DBNames {
  GalilaioLead = "GalilaioLead",
  GalilaioCampaignContact = "GalilaioCampaignContact",
}

export default class UtilsService {

  static getDBName = (name: DBNames) => {

    const env = process.env.ENVIRONMENT;

    if (env === 'dev') {
      return name + 'Dev';
    }

    return name;

  }

  static cleanPhoneNumber = (number: string) => {
    let cleaned = number;
    cleaned = cleaned.replace('-', '');
    cleaned = cleaned.replace('(', '');
    cleaned = cleaned.replace(')', '');
    cleaned = cleaned.replace(' ', '');
    return `+1${cleaned}`;
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

  static isNumeric = (str: any): boolean => {
    return /^-?\d+$/.test(str);
  }

  static getBool = (value): boolean => {
    return (value && value.BOOL !== "null" ? value.BOOL : false);
  }

  static getJson = (value): string => {
    return (value ? JSON.parse(value.S) : '');
  }

}