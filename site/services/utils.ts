
export enum SQSNames {
  GalilaioCampaignContact = "qalilaio-campaign-contact",
  GalilaioCampaign = "qalilaio-campaign-dev",
  GalilaioTeam = "qalilaio-team"
}

export enum DBNames {
  GalilaioCampaign = "GalilaioCampaign",
  GalilaioCampaignContact = "GalilaioCampaignContact",
  GalilaioCampaignCollaborator = "GalilaioCampaignCollaborator",
  GalilaioTeam = "GalilaioTeam",
  GalilaioTeamUser = "GalilaioTeamUser"
}

export default class UtilsService {


    static getSqsName = (url: SQSNames) => {
      
      const env = process.env.ENVIRONMENT;

      if (env === 'dev') {
        return url + '-dev';
      }

      return url;

    }

    static getDBName = (name: DBNames) => {
      
      const env = process.env.ENVIRONMENT;

      console.log('env', env);

      if (env === 'dev') {
        return name + 'Dev';
      }

      return name;

    }

}