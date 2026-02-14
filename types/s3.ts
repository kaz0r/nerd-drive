export interface S3Object {
  key: string
  name: string
  size?: number
  lastModified?: string
  contentType?: string
  isFolder: boolean
}

export interface S3ListResponse {
  objects: S3Object[]
  folders: S3Object[]
  prefix: string
  nextContinuationToken?: string
  isTruncated: boolean
}

export interface PresignedUrlResponse {
  url: string
  key: string
  expiresIn: number
}
