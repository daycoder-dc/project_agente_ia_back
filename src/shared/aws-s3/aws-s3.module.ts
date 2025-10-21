import { S3Client } from "@aws-sdk/client-s3";
import { Module } from "@nestjs/common";

export const S3_CLIENT = "S3_CLIENT";

@Module({
  providers: [
    {
      provide: S3_CLIENT,
      useFactory: () => {
        return new S3Client({
          region: process.env.S3_REGION,
          credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY!,
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!
          }
        })
      }
    }
  ],
  exports: [
    S3_CLIENT
  ]
})
export class AWSS3Module {}
