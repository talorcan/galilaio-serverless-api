
export enum SQSNames {
  GalilaioCampaignContact = "qalilaio-campaign-contact",
  GalilaioCampaign = "qalilaio-campaign",
  GalilaioTeam = "qalilaio-team"
}

export enum DBNames {
  GalilaioCampaign = "GalilaioCampaign",
  GalilaioCampaignContact = "GalilaioCampaignContact",
  GalilaioCampaignCollaborator = "GalilaioCampaignCollaborator",
  GalilaioTeam = "GalilaioTeam",
  GalilaioTeamUser = "GalilaioTeamUser",
  GalilaioStat = "GalilaioStat",
  GalilaioContactFavorite = "GalilaioCampaignContactFavorite"
}

export default class UtilsService {


    static getSqsName = (url: SQSNames) => {
      
      const env = process.env.ENVIRONMENT;

      console.log('queue env', env);

      if (env === 'dev') {
        return url + '-dev';
      }

      return url;

    }

    static getDBName = (name: DBNames) => {
      
      const env = process.env.ENVIRONMENT;

      console.log('db env', env);

      if (env === 'dev') {
        return name + 'Dev';
      }

      return name;

    }

}