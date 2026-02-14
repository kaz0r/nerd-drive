import { S3Client } from "@aws-sdk/client-s3"
import type { Bucket } from "@prisma/client"

export function createS3Client(bucket: Bucket): S3Client {
  return new S3Client({
    region: bucket.region,
    credentials: {
      accessKeyId: bucket.accessKeyId,
      secretAccessKey: bucket.secretAccessKey,
    },
    ...(bucket.endpoint && { endpoint: bucket.endpoint }),
    forcePathStyle: bucket.forcePathStyle,
  })
}
