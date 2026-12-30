export interface City {
  name: string
  region: string
  lat: number
  lng: number
}

export declare const CITIES: City[]
export declare const FAVORITE_CITIES: string[]

export declare function cityByName(name: string): City
export declare function nearestCity(lat: number, lng: number): City
export declare function cityPages(perPage?: number): City[][]
export declare function cityPageOf(name: string, perPage?: number): number
