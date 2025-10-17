import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { Module } from "@nestjs/common";

export const DYNAMO_CLIENT = "DYNAMO_CLIENT";

@Module({
  providers: [
    {
      provide: DYNAMO_CLIENT,
      useFactory: () => {
        const client = new DynamoDBClient({
          region: process.env.DNM_REGION,
          credentials: {
            accessKeyId: process.env.DNM_ACCESS_KEY!,
            secretAccessKey: process.env.DNM_SECRET_ACCESS_KEY!
          }
        });

        return DynamoDBDocumentClient.from(client)
      }
    }
  ],
  exports: [
    DYNAMO_CLIENT
  ]
})
export class AWSDynamoDbModule {}
