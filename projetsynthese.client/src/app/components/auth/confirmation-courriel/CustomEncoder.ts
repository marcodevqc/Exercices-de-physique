import { HttpParameterCodec } from "@angular/common/http";

/** Le CustomEncoder garantit que les paramètres de requête (token et courriel) sont
 *  correctement encodés et décodés pour éviter tout problème lié aux caractères spéciaux. */
export class CustomEncoder implements HttpParameterCodec {
  encodeKey(key: string): string {
    return encodeURIComponent(key); 
  }

  encodeValue(value: string): string {
    return encodeURIComponent(value);
  }

  decodeKey(key: string): string {
    return decodeURIComponent(key);
  }

  decodeValue(value: string): string {
    return decodeURIComponent(value);
  }
}

