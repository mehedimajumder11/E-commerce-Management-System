declare module 'cookie-parser' {
  import type { RequestHandler } from 'express';

  export default function cookieParser(
    secret?: string | string[],
    options?: unknown,
  ): RequestHandler;
}

declare module 'passport-jwt' {
  import type { Request } from 'express';

  export type JwtFromRequestFunction = (req: Request) => string | null;

  export interface StrategyOptions {
    jwtFromRequest: JwtFromRequestFunction;
    ignoreExpiration?: boolean;
    secretOrKey: string;
  }

  export class Strategy {
    constructor(options: StrategyOptions);
  }

  export const ExtractJwt: {
    fromExtractors(
      extractors: JwtFromRequestFunction[],
    ): JwtFromRequestFunction;
    fromAuthHeaderAsBearerToken(): JwtFromRequestFunction;
  };
}

declare module 'multer' {
  export type FileCallback = (error: Error | null, filename: string) => void;
  export type FileFilterCallback = (
    error: Error | null,
    acceptFile: boolean,
  ) => void;

  export interface DiskStorageOptions {
    destination?:
      | string
      | ((req: unknown, file: unknown, cb: FileCallback) => void);
    filename?: (req: unknown, file: unknown, cb: FileCallback) => void;
  }

  export function diskStorage(options: DiskStorageOptions): unknown;
}

declare namespace Express {
  namespace Multer {
    interface File {
      fieldname: string;
      originalname: string;
      encoding: string;
      mimetype: string;
      size: number;
      destination: string;
      filename: string;
      path: string;
    }
  }
}
