import { SetMetadata } from "@nestjs/common";


export const is_public = "isPublic";
export const Public = () => { SetMetadata(is_public, true)}; 