interface IMetaData {
  deleteUrl: string;
  title: string;
}

export interface IUploadResponse {
  url: string;
  publicId?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  provider?: string;
  metadata?: IMetaData;
}
