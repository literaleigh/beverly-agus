import { S3Client } from 'bun'
import { env } from '@/env/server'

const baseConfig = {
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION,
  accessKeyId: env.S3_ACCESS_KEY_ID,
  secretAccessKey: env.S3_SECRET_ACCESS_KEY,
}

export const privateStorage = new S3Client({
  ...baseConfig,
  bucket: env.S3_PRIVATE_BUCKET,
})

export const publicStorage = new S3Client({
  ...baseConfig,
  bucket: env.S3_PUBLIC_BUCKET,
})
