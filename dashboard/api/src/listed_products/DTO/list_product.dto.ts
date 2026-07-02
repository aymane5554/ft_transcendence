import { IsString, IsNotEmpty } from 'class-validator';

export class list_product_dto {
  @IsString()
  @IsNotEmpty()
  product_id?: string;

  @IsString()
  @IsNotEmpty()
  ph_id?: string;
}