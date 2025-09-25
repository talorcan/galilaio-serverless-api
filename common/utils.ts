export default class CommonUtilsService {

  static getLeadParentId = (): string => {

    const accountManagers = [
      "43a64d28-5645-4f82-b245-868615243198", // blake 
      "b03b655f-bdf6-4566-ba3b-6e87fb064423", // jay
      "d7b50696-262b-4519-bd76-1e21c5e39998" // gabe
    ];

    return accountManagers[Math.floor(Math.random() * accountManagers.length)];

  }
  
}