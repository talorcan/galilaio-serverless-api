import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import ReportService from '../services/report';
import { Report } from '../entities/report';

const tableName = 'GalilaioReport';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export const getReportsByTypeId = (event, context, callback) => {

    const id = event.path.id;
    if (!id) {
        callback('Type ID required', null);
    }

    const paramsImages = {
        TableName: tableName,
        IndexName: 'TypeId-index',
        ExpressionAttributeValues: { ":t": { S: id } },
        KeyConditionExpression: "TypeId = :t"
    };
    dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.QueryOutput) => {
        if (error) {
            callback(error, null);
        } else {
            let reports: Report[] = [];
            result.Items.forEach((report) => {
                reports.push(ReportService.convertToEntity(report));
            });
            callback(null, reports);
        }
    });

}

export const createReport = (event, context, callback) => {

    const data = event.body;

    // check if report exists
    const paramsImages = {
        TableName: tableName,
        IndexName: 'TypeId-index',
        ExpressionAttributeValues: { ":t": { S: data.typeId } },
        KeyConditionExpression: "TypeId = :t"
    };
    dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.QueryOutput) => {
        if (error) {
            callback(error, null);
        } else {
            let reports: Report[] = [];
            result.Items.forEach((report) => {
                reports.push(ReportService.convertToEntity(report));
            });
            const search = reports.find(r => r.type === data.type);
            if (search) {
                // update report

                const paramsUpdate = {
                    TableName: tableName,
                    Key: {
                        "Id": { S: search.id }
                    },
                    UpdateExpression: "set Body = :b, UpdatedDate = :u",
                    ExpressionAttributeValues: {
                        ":b": { S: JSON.stringify(event.body.body) },
                        ":u": { N: new Date().getTime().toString() }
                    },
                    ReturnValues: "UPDATED_NEW"
                }

                dynamoDB.updateItem(paramsUpdate, (errorUpdate, res) => {
                    if (errorUpdate) {
                        callback(errorUpdate, null);
                    } else {
                        callback(null, paramsUpdate);
                    }
                });

            } else {

                const id = uuid();
                const date = new Date().getTime().toString();
                const params: any = {
                    TableName: tableName,
                    Item: {
                        'Id': { S: id },
                        'Type': { S: data.type },
                        'TypeId': { S: data.typeId },
                        'Body': { S: JSON.stringify(event.body.body) },
                        'UpdatedDate': { N: date },
                        'CreatedDate': { N: date },
                    }
                };

                dynamoDB.putItem(params, (error, res) => {
                    if (error) {
                        callback(error, null);
                    } else {
                        callback(null, { id });
                    }
                });

            }

        }
    });

}