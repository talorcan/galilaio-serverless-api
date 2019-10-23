import axios from 'axios';

export const authTitleToolBox = (event, context, callback) => {

  const loginData = {
    "TbUser": {
      "username": process.env.TITLE_TOOLBOX_USERNAME,
      "password": process.env.TITLE_TOOLBOX_PASSWORD
    }
  }

  axios.post(`${process.env.TITLE_TOOLBOX_API}/login.json`, loginData)
  .then((res: any) => {
    if (res.response.status === 'OK') {
      callback(null, res.response.data);
    } else {
      callback("Error logging in", null);
    }
  }).catch((error) => {
    callback(error, null);
  });

}