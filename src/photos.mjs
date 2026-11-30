function photo(name, alt) {
  return {
    src: `/photos/${name}-1440.webp`,
    small: `/photos/${name}-640.webp`,
    alt,
  };
}

export const photos = {
  hero: photo(
    "warehouse-aisle",
    "Workers and a forklift in a high-bay warehouse aisle",
  ),
  warehouse: photo(
    "pallet-racking",
    "Pallets and boxed products stored on tall warehouse racks",
  ),
  transport: photo(
    "indian-freight",
    "Covered commercial trucks beside a highway in Uttar Pradesh",
  ),
  workforce: photo(
    "warehouse-team",
    "Warehouse worker organising parts in a storage aisle in India",
  ),
  fulfilment: photo(
    "inventory-scan",
    "Warehouse associate checking inventory with a handheld scanner and tablet",
  ),
  plant: photo(
    "assembly-line",
    "Workers handling fabric along a textile production line in India",
  ),
  packing: photo(
    "order-packing",
    "Worker preparing a cardboard parcel at a packing station",
  ),
  fmcg: photo(
    "bottling-line",
    "Plastic bottle moving through a factory production line",
  ),
  automobile: photo(
    "factory-machinery",
    "Robotic arms around a car body on an automotive assembly line",
  ),
  ecommerce: photo(
    "online-orders",
    "Roll cages lined up inside an e-commerce distribution facility",
  ),
  quick: photo(
    "grocery-packing",
    "Picking aisle inside an online grocery dark store",
  ),
  durables: photo(
    "large-appliances",
    "Stainless-steel washing machines arranged along a wall",
  ),
  chemical: photo(
    "industrial-tanks",
    "Industrial storage tanks and overhead pipes",
  ),
  exterior: photo(
    "steel-exterior",
    "Steel structures at an industrial warehouse exterior",
  ),
  dock: photo(
    "loading-docks",
    "Freight vehicles alongside an industrial loading dock",
  ),
  control: photo(
    "operations-room",
    "Operators at multiple computer screens in a control room",
  ),
  floor: photo(
    "floor-stacking",
    "Worker handling stock among floor-stacked sacks",
  ),
  reach: photo(
    "material-handling",
    "Narrow-aisle reach truck with its forks lowered",
  ),
};
