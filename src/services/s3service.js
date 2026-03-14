import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
dotenv.config();

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
  region: process.env.AWS_REGION,
});

export const uploadToS3 = async (fileBuffer, originalName, mimetype) => {
  const Key = `${uuidv4()}-${originalName}`;

  const params = {
    Bucket: process.env.AWS_BUCKET,
    Key,
    Body: fileBuffer,
    ContentType: mimetype,
        
  };

  const result = await s3.upload(params).promise();
  return result.Location; 
};
