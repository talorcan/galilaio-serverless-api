
import axios from 'axios';
import cheerio from 'cheerio';
// import phantom from 'node-phantom';

export default class ScraperService {

    static getProxyPath = (path: string) => {
        return `http://api.scraperapi.com?api_key=${process.env.PROXY_KEY}&url=${path}`;
    }

    // static testing = (address: string) => {

    //     const url = `https://www.redfin.com/stingray/do/location-autocomplete?location=${address}&v=2`;

    //     return new Promise((resolve, reject) => {

    //         phantom.create((err, ph) => {
    //             return ph.createPage((err, page) => {
    //                 return page.open("http://tilomitra.com/repository/screenscrape/ajax.html", (err, status) => {
    //                     console.log("opened site? ", status);

    //                     resolve(status);

    //                 });
    //             });
    //         });

    //     });

    // }

    static parseRedfinPath = (body: string) => {

        const parsedData = JSON.parse(body.replace('{}&&', ''));

        if (!parsedData.payload.exactMatch) {
            return null
        }

        return parsedData.payload.exactMatch.url;

    }

    static getPath = async (address: string) => {

        try {

            // Location and v are required query parameters
            const url = `https://www.redfin.com/stingray/do/location-autocomplete?location=${address}&v=2`;

            const axiosResponse = await axios.get(ScraperService.getProxyPath(url));

            console.log('getPath - axiosResponse', axiosResponse.data);

            const parsedData = JSON.parse(axiosResponse.data?.replace('{}&&', ''));

            if (!parsedData.payload.exactMatch) {
                return null
            }

            return parsedData.payload.exactMatch.url;

        } catch (error) {
            console.log('getPath - error', error);
            return null;
        }

    }

    static getPrice = async (path: string) => {
        const url = `https://redfin.com${path}`;

        const axiosResponse = await axios.get(ScraperService.getProxyPath(url));

        const $ = cheerio.load(axiosResponse.data);

        let price = $('.stat-block .statsValue').text();

        return price;
    }

    static getStats = (path: string, body: any) => {

        const $ = cheerio.load(body);

        let allstats = $('.statsValue');

        let estimate = $('#redfin-estimate .value').text();

        let rentEstimate = $('.rentalEstimateStats .value-block').text();

        return {
            propertyId: ScraperService.getPropertyId(path),
            addressUrl: path,
            price: $(allstats[0]).text(),
            beds: $(allstats[1]).text(),
            baths: $(allstats[2]).text(),
            squareFeet: ScraperService.cleanNumber($(allstats[3]).text()),
            estimate: ScraperService.cleanNumber(estimate),
            rentEstimate
        }
    }

    static cleanNumber = (numberStr: string) => {
        let cleaned = numberStr.replace('$', '');
        cleaned = cleaned.replace(new RegExp(',', 'g'), '');
        return cleaned;
    }

    static getPropertyId = (path: string) => {
        const parts = path.split('/');
        const id = parts.slice(-1).pop();
        return id;

    }

    static getZipFromUrl = (path: string) => {
        const urlParts = path.split('/');
        const address = urlParts[3];
        const addressParts = address.split('-');
        return addressParts.slice(-1).pop();
    }

}