export default class AuthService {

    static getKeyUrl = (): any => {
        return 'https://cognito-idp.us-west-2.amazonaws.com/us-west-2_Isb1niR4R';
    }
    
    static generatePolicy = (principalId, effect, resource, context): any => {
        const policy = {
            principalId: principalId,
            policyDocument: {
              Version: '2012-10-17',
              Statement: [
                {
                  Action: 'execute-api:Invoke',
                  Effect: effect,
                  Resource: resource,
                },
              ],
            },
            context
          };
        return policy;
    }   

    static createKeyArray = (keys: any[]): any => {
        const k = keys[1];
        const jwkArray = {
          kty: k.kty,
          n: k.n,
          e: k.e,
        };
        return jwkArray;
    }

    static getUserContext = (user) => {
        return {
            roles: AuthService.getString(user.Role)
        };
    }

    static getString = (value): string => {
      return (value && value.S !== "null" ? value.S : '');
    }

    static hasRole = (event, roles) => {
      if (!event.enhancedAuthContext.roles) {
        return null;
      }
      const principalRoles = event.enhancedAuthContext.roles;
      for(const role of roles) {
        if (principalRoles.indexOf(role) !== -1) {
          return true;
          break;
        }
      }
      return null;
    }

}