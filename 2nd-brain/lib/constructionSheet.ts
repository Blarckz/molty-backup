export const CONSTRUCTION_SPREADSHEET_ID = '1WUMdhLNVeZXccM3T8IygAhYs9vG-Dnvx869RpeIggqk';
export const CONSTRUCTION_CONFIG_TAB = 'CONFIG';

export type ConstructionConfigRow = {
  site: string;
  category: string;
  item: string;
  unit: string;
  sell_price_per_unit: number;
  material_cost_per_unit: number;
  default_people: number;
  default_hourly_rate: number;
};
