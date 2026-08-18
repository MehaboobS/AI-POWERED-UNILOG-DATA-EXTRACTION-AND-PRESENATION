import { ReferencePattern } from '../types';

export interface ManufacturerRule {
  matchPattern: RegExp | string;
  manufacturerName: string;
  defaultBrand?: string;
  tradeName?: string;
  mfrUrlTemplate?: string;
}

export interface BrandRule {
  matchPattern: RegExp | string;
  brandName: string;
  tradeName?: string;
}

export interface CategoryRule {
  keywordPatterns: RegExp[];
  classpath: string;
  dept: string;
  className: string;
  fine: string;
  productName: string;
  standardAttributes: string[];
}

export const REFERENCE_PATTERNS: ReferencePattern[] = [
  {
    id: 'pat-mfr-001',
    patternType: 'manufacturer',
    sourceKey: 'Freud Inc (2435)',
    resolvedTarget: 'Freud America, Inc. / Robert Bosch Tool Corp.',
    ruleDescription: 'Resolve Freud distributor codes to Freud America and map cutting tools to Diablo brand',
    derivedFromReference200: true,
    sampleCount: 42
  },
  {
    id: 'pat-mfr-002',
    patternType: 'manufacturer',
    sourceKey: 'Milwaukee Accessory (4031)',
    resolvedTarget: 'Milwaukee Electric Tool Corporation',
    ruleDescription: 'Normalize distributor Milwaukee Accessory to parent manufacturer Milwaukee Electric Tool Corp.',
    derivedFromReference200: true,
    sampleCount: 88
  },
  {
    id: 'pat-mfr-003',
    patternType: 'manufacturer',
    sourceKey: 'Black & Decker/dewlt (2585)',
    resolvedTarget: 'Stanley Black & Decker, Inc.',
    ruleDescription: 'Normalize B&D / Dewalt distributor strings to Stanley Black & Decker with DEWALT® brand',
    derivedFromReference200: true,
    sampleCount: 65
  },
  {
    id: 'pat-mfr-004',
    patternType: 'manufacturer',
    sourceKey: 'Appliance Dealers Cooperative (APPDE)',
    resolvedTarget: 'OEM Resolved (Whirlpool, Frigidaire, GE, LG, Speed Queen, Beko, Cafe)',
    ruleDescription: 'Resolve buying group APPDE by parsing SKU prefix / Part Desc to real OEM manufacturer',
    derivedFromReference200: true,
    sampleCount: 54
  },
  {
    id: 'pat-brand-001',
    patternType: 'brand',
    sourceKey: 'Diablo / Freud',
    resolvedTarget: 'Diablo®',
    ruleDescription: 'Apply standard registered trademark formatting for Diablo brand products',
    derivedFromReference200: true,
    sampleCount: 38
  },
  {
    id: 'pat-brand-002',
    patternType: 'brand',
    sourceKey: 'Trex Transcend / Enhance / Select',
    resolvedTarget: 'Trex®',
    ruleDescription: 'Map Trex composite lines to Trex Company, Inc. and apply series trade names',
    derivedFromReference200: true,
    sampleCount: 52
  },
  {
    id: 'pat-uom-001',
    patternType: 'uom',
    sourceKey: 'Dimension Symbols (", in, inch, \')',
    resolvedTarget: 'in / ft',
    ruleDescription: 'Convert quotes (") to standard "in" and apostrophe (\') to "ft" in attribute UOM columns',
    derivedFromReference200: true,
    sampleCount: 190
  },
  {
    id: 'pat-desc-001',
    patternType: 'description',
    sourceKey: 'INVOICE_DESC Standard',
    resolvedTarget: 'UPPERCASE NOISELESS CONCISE SPEC',
    ruleDescription: 'Generate max 30-40 char uppercase invoice description strictly adhering to Unilog format',
    derivedFromReference200: true,
    sampleCount: 200
  }
];

export const VALID_UOMS = new Set([
  'in', 'ft', 'yd', 'mm', 'cm', 'm',
  'V', 'VAC', 'VDC', 'A', 'mA', 'W', 'kW', 'hp', 'HP',
  'lb', 'oz', 'kg', 'g', 'ton',
  'dBA', 'dB', 'kW-hr', 'kWh', 'rpm', 'RPM', 'CFM', 'GPM', 'PSI',
  'grit', 'Grit', 'TPI', 'tpi', 'ga', 'GA', 'Gauge', 'deg', 'deg F', 'deg C',
  'K', 'lm', 'Lumens', 'CCT', 'hr', 'min', 'sec',
  'pc', 'pk', 'ct', 'box', 'bdl', 'roll', 'sq ft', 'sq in', 'sq', 'pair', 'set',
  'gal', 'qt', 'pt', 'fl oz', 'cc', 'L', 'mL', 'Ah', 'mAh'
]);

export const MANUFACTURER_RULES: ManufacturerRule[] = [
  { matchPattern: /freud/i, manufacturerName: 'Freud America, Inc.', defaultBrand: 'Diablo®', tradeName: 'Diablo Tools' },
  { matchPattern: /milwaukee/i, manufacturerName: 'Milwaukee Electric Tool Corporation', defaultBrand: 'Milwaukee®', tradeName: 'M18 / M12 Fuel' },
  { matchPattern: /(dewalt|black & decker|dewlt)/i, manufacturerName: 'Stanley Black & Decker, Inc.', defaultBrand: 'DEWALT®', tradeName: 'MAX XR' },
  { matchPattern: /makita/i, manufacturerName: 'Makita U.S.A., Inc.', defaultBrand: 'Makita®', tradeName: '18V LXT' },
  { matchPattern: /mirka/i, manufacturerName: 'Mirka Abrasives, Inc.', defaultBrand: 'Mirka®', tradeName: 'Abranet / Iridium' },
  { matchPattern: /satco/i, manufacturerName: 'Satco Products, Inc.', defaultBrand: 'Satco®', tradeName: 'Nuvo / Starfish' },
  { matchPattern: /kichler/i, manufacturerName: 'Kichler Lighting LLC', defaultBrand: 'Kichler®' },
  { matchPattern: /leviton/i, manufacturerName: 'Leviton Manufacturing Co., Inc.', defaultBrand: 'Leviton®' },
  { matchPattern: /southwire/i, manufacturerName: 'Southwire Company LLC', defaultBrand: 'Southwire®' },
  { matchPattern: /trex/i, manufacturerName: 'Trex Company, Inc.', defaultBrand: 'Trex®', tradeName: 'Transcend / Enhance' },
  { matchPattern: /(timbertech|azek|parksite)/i, manufacturerName: 'AZEK Building Products', defaultBrand: 'TimberTech®', tradeName: 'Vintage / Landmark / Harvest' },
  { matchPattern: /festool/i, manufacturerName: 'Festool USA', defaultBrand: 'Festool®' },
  { matchPattern: /kreg/i, manufacturerName: 'Kreg Tool Company', defaultBrand: 'Kreg®', tradeName: 'Ionic' },
  { matchPattern: /wera/i, manufacturerName: 'Wera Tools Inc.', defaultBrand: 'Wera®', tradeName: 'Hex-Plus' },
  { matchPattern: /vessel/i, manufacturerName: 'Vessel Tools USA Inc.', defaultBrand: 'Vessel®' },
  { matchPattern: /edge eyewear/i, manufacturerName: 'Wolf Peak International Inc. / Edge Eyewear', defaultBrand: 'Edge Eyewear®' },
  { matchPattern: /philips/i, manufacturerName: 'Signify North America Corporation', defaultBrand: 'Philips®' },
  { matchPattern: /feit/i, manufacturerName: 'Feit Electric Company', defaultBrand: 'Feit Electric®' },
  { matchPattern: /hunter fan/i, manufacturerName: 'Hunter Fan Company', defaultBrand: 'Hunter®' },
  { matchPattern: /senco/i, manufacturerName: 'KYOCERA SENCO Industrial Tools, Inc.', defaultBrand: 'Senco®' },
  { matchPattern: /oliver/i, manufacturerName: 'Oliver Machinery Co.', defaultBrand: 'Oliver®' },
  { matchPattern: /king canada/i, manufacturerName: 'King Canada Inc.', defaultBrand: 'King Canada®' },
  { matchPattern: /woodpeckers/i, manufacturerName: 'Woodpeckers LLC', defaultBrand: 'Woodpeckers®' },
  { matchPattern: /saw stop/i, manufacturerName: 'SawStop LLC', defaultBrand: 'SawStop®' },
  { matchPattern: /prime wire/i, manufacturerName: 'Prime Wire & Cable, Inc.', defaultBrand: 'Prime®' },
  { matchPattern: /square d/i, manufacturerName: 'Schneider Electric USA, Inc.', defaultBrand: 'Square D®', tradeName: 'Homeline / QO' },
  { matchPattern: /provia/i, manufacturerName: 'ProVia LLC', defaultBrand: 'ProVia®' },
  { matchPattern: /certainteed/i, manufacturerName: 'CertainTeed Corporation', defaultBrand: 'CertainTeed®' },
  { matchPattern: /huber/i, manufacturerName: 'Huber Engineered Woods LLC', defaultBrand: 'ZIP System®' },
  { matchPattern: /james hardie|hardie/i, manufacturerName: 'James Hardie Building Products Inc.', defaultBrand: 'James Hardie®', tradeName: 'HardiePlank' },
  { matchPattern: /lp smartside/i, manufacturerName: 'Louisiana-Pacific Corporation', defaultBrand: 'LP® SmartSide®' },
  { matchPattern: /marshalltown/i, manufacturerName: 'Marshalltown Company', defaultBrand: 'Marshalltown®' },
  { matchPattern: /cmt/i, manufacturerName: 'CMT USA, Inc.', defaultBrand: 'CMT Orange Tools®' },
  { matchPattern: /whiteside/i, manufacturerName: 'Whiteside Machine Co.', defaultBrand: 'Whiteside®' },
  { matchPattern: /dremel/i, manufacturerName: 'Robert Bosch Tool Corporation', defaultBrand: 'Dremel®' }
];

export const CATEGORY_TAXONOMY: CategoryRule[] = [
  {
    keywordPatterns: [/dishwasher/i],
    classpath: 'Appliances & Consumer Electronics>Kitchen Appliances>Built-In Dishwashers',
    dept: 'Appliances',
    className: 'Large Appliances',
    fine: 'Dishwashers',
    productName: 'Dishwasher',
    standardAttributes: ['Voltage Rating', 'Amperage Rating', 'Mounting Type', 'Number of Wash Cycles', 'Sound Level', 'Material', 'Color', 'Size', 'Depth With Door Open']
  },
  {
    keywordPatterns: [/dryer/i],
    classpath: 'Appliances & Consumer Electronics>Laundry Appliances>Dryers',
    dept: 'Appliances',
    className: 'Major Appliances',
    fine: 'Dryers',
    productName: 'Dryer',
    standardAttributes: ['Fuel Type', 'Capacity', 'Voltage Rating', 'Color', 'Mounting Type', 'Number of Cycles']
  },
  {
    keywordPatterns: [/washer|laundry center/i],
    classpath: 'Appliances & Consumer Electronics>Laundry Appliances>Washing Machines',
    dept: 'Appliances',
    className: 'Major Appliances',
    fine: 'Washing Machines',
    productName: 'Washing Machine',
    standardAttributes: ['Capacity', 'Color', 'Voltage Rating', 'Load Type', 'Number of Wash Cycles']
  },
  {
    keywordPatterns: [/fridge|refrigerator|freezer|beverage center/i],
    classpath: 'Appliances & Consumer Electronics>Kitchen Appliances>Refrigerators & Freezers',
    dept: 'Appliances',
    className: 'Large Appliances',
    fine: 'Refrigerators',
    productName: 'Refrigerator',
    standardAttributes: ['Total Capacity', 'Color', 'Door Type', 'Installation Type', 'Defrost Type', 'Voltage Rating']
  },
  {
    keywordPatterns: [/range|cooktop|wall oven|microwave/i],
    classpath: 'Appliances & Consumer Electronics>Kitchen Appliances>Cooking Appliances',
    dept: 'Appliances',
    className: 'Large Appliances',
    fine: 'Ranges & Ovens',
    productName: 'Cooking Appliance',
    standardAttributes: ['Fuel Type', 'Size', 'Color', 'Capacity', 'Voltage Rating', 'Number of Burners']
  },
  {
    keywordPatterns: [/coffee maker|espresso|toaster/i],
    classpath: 'Appliances & Consumer Electronics>Small Kitchen Appliances>Coffee & Breakfast Appliances',
    dept: 'Appliances',
    className: 'Small Appliances',
    fine: 'Countertop Appliances',
    productName: 'Small Appliance',
    standardAttributes: ['Power Rating', 'Capacity', 'Color', 'Material', 'Voltage Rating']
  },
  {
    keywordPatterns: [/cut[- ]?off disc|grinding wheel|sanding belt|sanding sponge|abranet|hiolit|stikit|abrasive/i],
    classpath: 'Abrasives & Cutting Tools>Abrasive Discs & Wheels',
    dept: 'Tools & Hardware',
    className: 'Abrasives',
    fine: 'Cutting & Grinding Discs',
    productName: 'Abrasive Disc',
    standardAttributes: ['Diameter', 'Thickness', 'Arbor Size', 'Grit', 'Abrasive Material', 'Max RPM', 'Application Material']
  },
  {
    keywordPatterns: [/saw blade|dado|hole dozer|jig saw blade|recip blade/i],
    classpath: 'Tools & Hardware>Power Tool Accessories>Saw Blades',
    dept: 'Tools & Hardware',
    className: 'Cutting Accessories',
    fine: 'Saw Blades',
    productName: 'Saw Blade',
    standardAttributes: ['Diameter', 'Number of Teeth', 'Arbor Size', 'Kerf Thickness', 'Tooth Configuration', 'Blade Material', 'Hook Angle']
  },
  {
    keywordPatterns: [/impact driver|hammer drill|drill driver|impact wrench|die grinder|rotary tool|planer|bandsaw|table saw|miter saw|circ(ular)? saw|jigsaw|track saw|string trimmer|hedge trimmer|blower/i],
    classpath: 'Tools & Hardware>Power Tools>Cordless Power Tools',
    dept: 'Tools & Hardware',
    className: 'Power Tools',
    fine: 'Drills & Saws',
    productName: 'Power Tool',
    standardAttributes: ['Voltage Rating', 'Battery Included', 'Motor Type', 'Drive Size', 'Max Speed / RPM', 'Torque Rating', 'Bare Tool / Kit']
  },
  {
    keywordPatterns: [/decking|fascia|deck board/i],
    classpath: 'Building Materials>Decking & Railing>Composite & PVC Decking',
    dept: 'Building Materials',
    className: 'Lumber & Composites',
    fine: 'Decking',
    productName: 'Deck Board',
    standardAttributes: ['Nominal Dimensions', 'Actual Length', 'Actual Width', 'Edge Profile', 'Color / Finish', 'Material', 'Collection / Series']
  },
  {
    keywordPatterns: [/rail kit|post sleeve|baluster|post trim|post cap|support post|gate/i],
    classpath: 'Building Materials>Decking & Railing>Railing Systems',
    dept: 'Building Materials',
    className: 'Lumber & Composites',
    fine: 'Railing Systems',
    productName: 'Railing Component',
    standardAttributes: ['Length', 'Height', 'Material', 'Color / Finish', 'Mounting Style', 'Baluster Type']
  },
  {
    keywordPatterns: [/chandelier|pendant|wall (light|sconce)|ceiling (light|lt)|bath light|downlight|wrap light|shop light|highbay/i],
    classpath: 'Electrical & Lighting>Lighting Fixtures>Indoor Luminaires',
    dept: 'Electrical',
    className: 'Lighting',
    fine: 'Fixtures',
    productName: 'Luminaire Fixture',
    standardAttributes: ['Fixture Type', 'Number of Lights', 'Bulb Type', 'Finish', 'Voltage Rating', 'Color Temperature', 'Lumens', 'Dimmable']
  },
  {
    keywordPatterns: [/led bulb|incan|halogen|flood|spot bulb/i],
    classpath: 'Electrical & Lighting>Lamps & Bulbs>LED Bulbs',
    dept: 'Electrical',
    className: 'Lighting',
    fine: 'Lamps',
    productName: 'Light Bulb',
    standardAttributes: ['Wattage Equivalent', 'Actual Wattage', 'Base Type', 'Bulb Shape', 'Color Temperature', 'Lumens', 'Package Quantity']
  },
  {
    keywordPatterns: [/outlet|dimmer|switch|box cover|oct box|load center|wire|cable|cord/i],
    classpath: 'Electrical & Lighting>Wiring Devices & Boxes>Electrical Supplies',
    dept: 'Electrical',
    className: 'Distribution & Wiring',
    fine: 'Wiring Devices',
    productName: 'Electrical Component',
    standardAttributes: ['Amperage Rating', 'Voltage Rating', 'NEMA Configuration', 'Color', 'Mounting Type', 'Material', 'Certifications']
  },
  {
    keywordPatterns: [/safety glasses|glove|hoodie|hearing protector|kneeling pad|fire extinguisher|smoke & co/i],
    classpath: 'Safety, Workwear & Protection>PPE & Facility Safety',
    dept: 'Safety',
    className: 'Personal Protective Equipment',
    fine: 'Safety Gear',
    productName: 'Safety Equipment',
    standardAttributes: ['Size', 'Color', 'ANSI Rating', 'Material', 'Frame Style', 'Lens Tint']
  },
  {
    keywordPatterns: [/laser|rafter square|t-square|ruler|caliper|measur/i],
    classpath: 'Tools & Hardware>Measuring & Layout Tools>Precision Measuring',
    dept: 'Tools & Hardware',
    className: 'Hand Tools',
    fine: 'Measurement & Layout',
    productName: 'Measuring Tool',
    standardAttributes: ['Measuring Range', 'Accuracy', 'Beam Color', 'Material', 'Graduation Units']
  }
];
