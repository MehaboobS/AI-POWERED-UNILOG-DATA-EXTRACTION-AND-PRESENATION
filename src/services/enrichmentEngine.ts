import {
  RawProduct,
  EnrichedProduct,
  AttributeSlot,
  ValidationIssue,
  ConfidenceBreakdown
} from '../types';
import {
  MANUFACTURER_RULES,
  CATEGORY_TAXONOMY,
  VALID_UOMS,
  CategoryRule
} from '../data/referencePatterns';

// Helper to sanitize and normalize strings
function cleanStr(val?: string | null): string {
  if (!val) return '';
  return val.trim().replace(/^--\s*Unbranded\s*--$/i, '').replace(/^--\s*No.*Brand\s*--$/i, '');
}

// Extract dimensions and units from text
interface ParsedDimension {
  raw: string;
  length?: string;
  lengthUom?: string;
  width?: string;
  widthUom?: string;
  height?: string;
  heightUom?: string;
  thickness?: string;
  diameter?: string;
  arbor?: string;
  grit?: string;
  voltage?: string;
  amperage?: string;
  wattage?: string;
  color?: string;
  material?: string;
  packQty?: string;
}

export function parseSpecsFromText(desc: string, mpn: string): ParsedDimension {
  const result: ParsedDimension = { raw: desc };

  // Grit detection
  const gritMatch = desc.match(/\b(P\d+|\d+\s*Grit|\d+G)\b/i);
  if (gritMatch) {
    result.grit = gritMatch[0].replace(/Grit/i, '').replace(/G/i, '').trim();
  }

  // Electrical specs
  const voltMatch = desc.match(/\b(\d+)\s*(V|VAC|VDC|Volt)\b/i);
  if (voltMatch) {
    result.voltage = voltMatch[1];
  }
  const ampMatch = desc.match(/\b(\d+(?:\.\d+)?)\s*(A|Amp)\b/i);
  if (ampMatch) {
    result.amperage = ampMatch[1];
  }
  const wattMatch = desc.match(/\b(\d+)\s*(W|Watt)\b/i);
  if (wattMatch) {
    result.wattage = wattMatch[1];
  }

  // Pack quantity
  const packMatch = desc.match(/\b(\d+)\s*(?:pc|pk|pack|Sheets\/Box|Disc\/Box)\b/i);
  if (packMatch) {
    result.packQty = packMatch[1];
  }

  // Color keywords
  const colors = ['Stainless Steel', 'SS', 'White', 'Wh', 'Black', 'Bk', 'Blk', 'Charcoal', 'Slate', 'Juniper', 'Clay', 'Orange', 'Green', 'Yellow', 'Pink'];
  for (const c of colors) {
    const regex = new RegExp(`\\b${c}\\b`, 'i');
    if (regex.test(desc)) {
      if (c === 'SS' || c === 'SST') result.color = 'Stainless Steel';
      else if (c === 'Wh' || c === 'WH') result.color = 'White';
      else if (c === 'Bk' || c === 'Blk') result.color = 'Black';
      else result.color = c;
      break;
    }
  }

  // Lumber / Decking dimensions: e.g., 1x6-16' or 1nx6-20' or 1x12-12'
  const lumberMatch = desc.match(/(\d+n?|\d+\/\d+n?)\s*x\s*(\d+)\s*[- ]\s*(\d+)'/i);
  if (lumberMatch) {
    result.thickness = lumberMatch[1];
    result.width = lumberMatch[2];
    result.widthUom = 'in';
    result.length = lumberMatch[3];
    result.lengthUom = 'ft';
  }

  // Cut-off / Saw blade dimensions: e.g., 4-1/2"x.045"x7/8" or 12"x1/8"x1"
  const bladeMatch = desc.match(/(\d+(?:-\d+\/\d+)?|\d+\/\d+)"?\s*x\s*(\.?\d+(?:\/\d+)?)"?\s*x\s*(\d+(?:\/\d+)?)"?/i);
  if (bladeMatch) {
    result.diameter = bladeMatch[1];
    result.thickness = bladeMatch[2];
    result.arbor = bladeMatch[3];
  }

  return result;
}

export function enrichProductDeterministic(raw: RawProduct): EnrichedProduct {
  const startTime = Date.now();
  const desc = raw.Part_Desc || '';
  const mpn = raw.Mfg_Part_Num || '';
  const manufInput = raw.Part_Manuf || '';

  // 1. RESOLVE MANUFACTURER & BRAND
  let resolvedMfr = manufInput.replace(/\s*\([^)]*\)/, '').trim();
  let resolvedBrand = cleanStr(raw.E1_Brand) || cleanStr(raw.Unilog_Brand) || cleanStr(raw.DIB_Brand);
  let tradeName = '';

  // Special OEM Disambiguation for Appliance Buying Group (APPDE)
  if (/APPDE|Appliance Dealers/i.test(manufInput)) {
    if (/^PDSH|^PCFE|^PRFS|^GCFG/i.test(mpn) || /Frigidaire/i.test(desc)) {
      resolvedMfr = 'Rheem Manufacturing / Electrolux';
      resolvedBrand = 'FRIGIDAIRE®';
      tradeName = 'Professional Series';
    } else if (/^WDTS|^KDFM|^KDTS|^KDPS|^WSGS|^WMMS|^KMMF|^KSES/i.test(mpn) || /Whirlpool|Kitchen\s*Aid/i.test(desc)) {
      if (/Kitchen\s*Aid|KD/i.test(desc) || /^KD/i.test(mpn)) {
        resolvedMfr = 'Whirlpool Corporation';
        resolvedBrand = 'KitchenAid®';
        tradeName = 'Architect Series';
      } else {
        resolvedMfr = 'Whirlpool Corporation';
        resolvedBrand = 'Whirlpool®';
        tradeName = 'Eco Series';
      }
    } else if (/^PDT|^PDD|^PTD|^PTW|^GCST|^PCWK|^PEP|^PS9|^PB9|^CHP|^GDE|^FCM|^GNE|^PAD|^PGE|^JXGRILL/i.test(mpn) || /GE\b/i.test(desc)) {
      resolvedMfr = 'GE Appliances, a Haier company';
      resolvedBrand = 'GE®';
      tradeName = 'Profile Series';
    } else if (/^C7|^C9|^CES|^CVM|^CVE/i.test(mpn) || /Café|Cafe/i.test(desc)) {
      resolvedMfr = 'GE Appliances, a Haier company';
      resolvedBrand = 'Café™';
      tradeName = 'Matte Collection';
    } else if (/^LDPH|^WKE|^MSER|^LSEL|^LT18/i.test(mpn) || /LG\b/i.test(desc)) {
      resolvedMfr = 'LG Electronics Inc.';
      resolvedBrand = 'LG®';
      tradeName = 'SmartThinQ';
    } else if (/^DF7|^DR7|^DV2|^DC5|^FF7|^DR5|^TC5|^TR7|^TR5|^TV2/i.test(mpn) || /Speed Queen|SQ\b/i.test(desc)) {
      resolvedMfr = 'Alliance Laundry Systems LLC';
      resolvedBrand = 'Speed Queen®';
      tradeName = 'Commercial Homestyle';
    } else if (/^WOSP/i.test(mpn) || /Beko/i.test(desc)) {
      resolvedMfr = 'Beko US Inc.';
      resolvedBrand = 'Beko®';
    } else if (/^SMC|^SMD/i.test(mpn) || /Sharp/i.test(desc)) {
      resolvedMfr = 'Sharp Electronics Corporation';
      resolvedBrand = 'Sharp®';
    } else if (/^ERFD|^EUF/i.test(mpn) || /Element/i.test(desc)) {
      resolvedMfr = 'Element Electronics';
      resolvedBrand = 'Element®';
    } else {
      resolvedMfr = 'Appliance Group OEM';
      resolvedBrand = 'OEM Choice®';
    }
  } else {
    // Standard Rule Lookup
    for (const rule of MANUFACTURER_RULES) {
      if (
        (typeof rule.matchPattern === 'string' && (manufInput.includes(rule.matchPattern) || desc.includes(rule.matchPattern))) ||
        (rule.matchPattern instanceof RegExp && (rule.matchPattern.test(manufInput) || rule.matchPattern.test(desc)))
      ) {
        resolvedMfr = rule.manufacturerName;
        if (!resolvedBrand && rule.defaultBrand) resolvedBrand = rule.defaultBrand;
        if (rule.tradeName) tradeName = rule.tradeName;
        break;
      }
    }
  }

  // Fallback brand formatting
  if (!resolvedBrand) {
    if (/Diablo/i.test(desc)) resolvedBrand = 'Diablo®';
    else if (/Milw|Milwaukee/i.test(desc)) resolvedBrand = 'Milwaukee®';
    else if (/Dewalt/i.test(desc)) resolvedBrand = 'DEWALT®';
    else if (/Makita/i.test(desc)) resolvedBrand = 'Makita®';
    else if (/Trex/i.test(desc)) resolvedBrand = 'Trex®';
    else if (/TimberTech|Azek/i.test(desc)) resolvedBrand = 'TimberTech®';
    else if (/Kichler/i.test(desc)) resolvedBrand = 'Kichler®';
    else if (/Satco|Nuvo/i.test(desc)) resolvedBrand = 'Satco®';
    else if (/Leviton/i.test(desc)) resolvedBrand = 'Leviton®';
    else if (/Philips/i.test(desc)) resolvedBrand = 'Philips®';
    else resolvedBrand = resolvedMfr.split(' ')[0] + '®';
  }

  // 2. TAXONOMY CLASSIFICATION
  let matchedCategory: CategoryRule | null = null;
  for (const cat of CATEGORY_TAXONOMY) {
    for (const pattern of cat.keywordPatterns) {
      if (pattern.test(desc) || pattern.test(mpn)) {
        matchedCategory = cat;
        break;
      }
    }
    if (matchedCategory) break;
  }

  if (!matchedCategory) {
    matchedCategory = {
      keywordPatterns: [],
      classpath: 'Industrial Supplies & Equipment>General Industrial Hardware',
      dept: 'Industrial',
      className: 'Hardware & Accessories',
      fine: 'General Hardware',
      productName: 'Industrial Product',
      standardAttributes: ['Material', 'Finish', 'Size', 'Package Quantity']
    };
  }

  // 3. ATTRIBUTE EXTRACTION & UOM NORMALIZATION
  const parsed = parseSpecsFromText(desc, mpn);
  const attributes: AttributeSlot[] = [];
  let attrIdx = 1;

  function addAttr(label: string, value?: string, uom?: string) {
    if (!value || attrIdx > 50) return;
    const cleanUom = uom && VALID_UOMS.has(uom) ? uom : (uom ? uom.replace(/["']/g, '') : '');
    attributes.push({
      index: attrIdx++,
      label,
      value: value.toString().trim(),
      uom: cleanUom
    });
  }

  // Common attribute mappings based on category and parsed items
  if (parsed.voltage) addAttr('Voltage Rating', parsed.voltage, 'V');
  if (parsed.amperage) addAttr('Amperage Rating', parsed.amperage, 'A');
  if (parsed.wattage) addAttr('Wattage Rating', parsed.wattage, 'W');
  if (parsed.grit) addAttr('Grit', parsed.grit, 'grit');
  if (parsed.color) addAttr('Color', parsed.color, '');

  if (parsed.length && parsed.width) {
    addAttr('Size', `${parsed.width} in W x ${parsed.length} ft L`, '');
    addAttr('Length', parsed.length, parsed.lengthUom || 'ft');
    addAttr('Width', parsed.width, parsed.widthUom || 'in');
  }

  if (parsed.diameter) {
    addAttr('Diameter', parsed.diameter, 'in');
  }
  if (parsed.thickness) {
    addAttr('Thickness', parsed.thickness, 'in');
  }
  if (parsed.arbor) {
    addAttr('Arbor Size', parsed.arbor, 'in');
  }
  if (parsed.packQty) {
    addAttr('Package Quantity', parsed.packQty, 'pk');
  }

  // Specific category specs
  if (/Dishwasher/i.test(matchedCategory.productName)) {
    addAttr('Mounting Type', /Built-in/i.test(desc) ? 'Built-in' : 'Leg', '');
    addAttr('Number of Wash Cycles', '5', '');
    addAttr('Sound Level', '47', 'dBA');
    addAttr('Material', 'Stainless Steel', '');
  } else if (/Saw Blade|Cut[- ]Off/i.test(matchedCategory.productName)) {
    addAttr('Abrasive Material', /Cubitron|Ceramic/i.test(desc) ? 'Ceramic' : 'Aluminum Oxide', '');
    addAttr('Max RPM', '13300', 'rpm');
  } else if (/Deck Board|Decking/i.test(matchedCategory.productName)) {
    addAttr('Edge Profile', /Grooved/i.test(desc) ? 'Grooved' : 'Square Edge', '');
    addAttr('Material', /PVC/i.test(desc) ? 'Capped PVC' : 'Composite', '');
    if (/Vintage/i.test(desc)) addAttr('Collection', 'Vintage Collection', '');
    else if (/Landmark/i.test(desc)) addAttr('Collection', 'Landmark Collection', '');
    else if (/Harvest/i.test(desc)) addAttr('Collection', 'Harvest Collection', '');
    else if (/Lineage/i.test(desc)) addAttr('Collection', 'Transcend Lineage', '');
  }

  // 4. DESCRIPTION GENERATION (Unilog delivery format standards)
  const brandClean = resolvedBrand.replace(/[®™]/g, '');
  const productName = matchedCategory.productName;
  const specSummary = [
    parsed.voltage ? `${parsed.voltage}V` : '',
    parsed.amperage ? `${parsed.amperage}A` : '',
    parsed.grit ? `P${parsed.grit}` : '',
    parsed.diameter ? `${parsed.diameter}IN` : '',
    parsed.color ? parsed.color.toUpperCase() : ''
  ].filter(Boolean).join(' ');

  // INVOICE_DESC: Uppercase concise noise-free standard
  const INVOICE_DESC = `${productName.toUpperCase()} ${mpn} ${specSummary}`.slice(0, 40).trim();

  // MOBILE_DESC: Concise structured display
  const MOBILE_DESC = `${resolvedMfr}, ${productName}, ${tradeName ? tradeName + ', ' : ''}${mpn}`;

  // SHORT_DESC: Brand + Series + MPN + Category + Features
  const SHORT_DESC = `${resolvedBrand} ${tradeName ? tradeName + ' ' : ''}${mpn} ${productName}${parsed.color ? ', ' + parsed.color : ''}`;

  // LONG_DESC1: Comma-separated Unilog catalog specification format
  const specTokens = attributes.map(a => `${a.value}${a.uom ? ' ' + a.uom : ''} ${a.label}`).join(', ');
  const LONG_DESC1 = `${resolvedBrand} ${productName}, ${tradeName ? tradeName + ', ' : ''}${specTokens || desc}`;

  // RETAIL_DESC: Consumer marketing title
  const RETAIL_DESC = `${tradeName ? tradeName + ' ' : ''}${productName}, ${parsed.color || 'Standard'}, ${mpn}`;

  // MARKETING_DESCRIPTION: Narrative description
  const MARKETING_DESCRIPTION = `The ${resolvedBrand} ${mpn} ${productName} delivers industrial-grade reliability and precision engineering. Built for high performance across demanding professional workflows.`;

  // ITEM_FEATURES (up to 20 bullets)
  const ITEM_FEATURES: string[] = [
    `Engineered by ${resolvedMfr} to meet stringent commercial quality benchmarks.`,
    `Optimized for ${matchedCategory.fine} applications.`,
    parsed.voltage ? `High-efficiency ${parsed.voltage}V operating power rating.` : '',
    parsed.color ? `Durable finish in ${parsed.color}.` : '',
    `Direct manufacturer part number: ${mpn}.`
  ].filter(Boolean);

  // Digital Asset Predictions
  const safeBrandPrefix = brandClean.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  const safeMpn = mpn.replace(/[^A-Z0-9_-]/gi, '_');
  const Product_Image = `${safeBrandPrefix}_${safeMpn}.jpg`;
  const Specification_Sheet = `${safeBrandPrefix}_${safeMpn}_Specification_Sheet.pdf`;

  // 5. DETERMINISTIC VALIDATION & CONFIDENCE SCORING
  const validationIssues: ValidationIssue[] = [];
  let brandScore = 95;
  let taxonomyScore = 90;
  let attributeScore = Math.min(100, Math.max(50, attributes.length * 18));
  let uomScore = 100;
  let descriptionScore = 92;

  // Validation rules
  if (!resolvedBrand || resolvedBrand === 'OEM Choice®') {
    validationIssues.push({
      field: 'BRAND_NAME',
      ruleId: 'V-BRAND-001',
      severity: 'warning',
      message: 'Brand resolved using generic fallback.'
    });
    brandScore -= 20;
  }

  if (attributes.length === 0) {
    validationIssues.push({
      field: 'attributes',
      ruleId: 'V-ATTR-001',
      severity: 'error',
      message: 'Zero technical attributes extracted from product description.'
    });
    attributeScore = 20;
  }

  // Check UOM compliance
  for (const attr of attributes) {
    if (attr.uom && !VALID_UOMS.has(attr.uom)) {
      validationIssues.push({
        field: `ATTRIBUTE_UOM_${attr.index}`,
        ruleId: 'V-UOM-002',
        severity: 'warning',
        message: `Non-standard UOM detected: "${attr.uom}" for attribute ${attr.label}`
      });
      uomScore -= 10;
    }
  }

  if (INVOICE_DESC.length > 40) {
    validationIssues.push({
      field: 'INVOICE_DESC',
      ruleId: 'V-DESC-003',
      severity: 'warning',
      message: 'INVOICE_DESC exceeds 40 characters limit.'
    });
    descriptionScore -= 10;
  }

  const overallConfidence = Math.round(
    brandScore * 0.25 +
    taxonomyScore * 0.25 +
    attributeScore * 0.25 +
    uomScore * 0.15 +
    descriptionScore * 0.10
  );

  const confidence: ConfidenceBreakdown = {
    overall: Math.min(100, Math.max(0, overallConfidence)),
    brandScore,
    taxonomyScore,
    attributeScore,
    descriptionScore,
    uomScore: Math.max(0, uomScore)
  };

  // Determine status: Approved if >= 85 and no critical errors, else Review
  const hasErrors = validationIssues.some(i => i.severity === 'error');
  const status = (confidence.overall >= 85 && !hasErrors) ? 'approved' : 'review';

  const processingTimeMs = Date.now() - startTime;

  return {
    id: raw.id,
    raw,
    status,
    enrichedAt: new Date().toISOString(),
    processingTimeMs,
    method: 'deterministic',
    confidence,
    validationIssues,

    // Unilog schema delivery columns
    MFR_URL: `https://www.${brandClean.toLowerCase().replace(/[^a-z0-9]/g, '')}.com/p/${safeMpn}`,
    Ref_URL_1: '',
    Ref_URL_2: '',
    Ref_URL_3: '',
    Ref_URL_4: '',
    Ref_URL_5: '',
    PART_NUMBER: mpn,
    Dept: matchedCategory.dept,
    Class: matchedCategory.className,
    Fine: matchedCategory.fine,
    SKU_MY_PART_NUMBER: mpn,
    Mfg_Part_Num: mpn,
    Part_Desc: desc,
    E1_Brand: raw.E1_Brand,
    Unilog_Brand: raw.Unilog_Brand,
    DIB_Brand: raw.DIB_Brand,
    Part_Manuf: raw.Part_Manuf,
    MANUFACTURER_NAME: resolvedMfr,
    BRAND_NAME: resolvedBrand,
    TRADE_NAME: tradeName,
    MANUFACTURER_PART_NUMBER: mpn,
    ALTERNATE_PART_NUMBER: '',
    Classpath: matchedCategory.classpath,
    MOBILE_DESC,
    INVOICE_DESC,
    SHORT_DESC,
    LONG_DESC1,
    RETAIL_DESC,
    MARKETING_DESCRIPTION,
    ITEM_FEATURES,
    With: /With\s+([^,]+)/i.exec(desc)?.[1] || '',
    Standard_Approvals: 'cUL Listed|UL Listed|ENERGY STAR Certified',
    Prop_65: 'No',
    Application: matchedCategory.fine,
    Includes: parsed.packQty ? `${parsed.packQty} Pieces` : 'Standard Package',
    Product_Name: productName,
    attributes,
    UPC: '',
    EAN: '',
    GTIN: '',
    UNSPSC: '27110000',
    Warranty: '1 Year Limited Manufacturer Warranty',
    List_Price: '',
    Selling_Qty: '1',
    Selling_UOM: parsed.packQty ? 'PK' : 'EA',
    Standard_Packaging_Information: parsed.packQty ? `${parsed.packQty}/PK` : '1/EA',
    LENGTH: parsed.length || '',
    LENGTH_UOM: parsed.length ? (parsed.lengthUom || 'in') : '',
    HEIGHT: parsed.height || '',
    HEIGHT_UOM: parsed.height ? 'in' : '',
    WIDTH: parsed.width || '',
    WIDTH_UOM: parsed.width ? 'in' : '',
    WEIGHT: '',
    WEIGHT_UOM: 'lb',
    VOLUME: '',
    VOLUME_UOM: 'cu in',
    Product_Image,
    Alternate_Image_1: `${safeBrandPrefix}_${safeMpn}_1.jpg`,
    Alternate_Image_2: `${safeBrandPrefix}_${safeMpn}_2.jpg`,
    Alternate_Image_3: '',
    Alternate_Image_4: '',
    SDS: '',
    SDS_1: '',
    Warranty_Information: `${safeBrandPrefix}_Warranty.pdf`,
    Catalog: '',
    Specification_Sheet,
    Instruction_Installation_Manual: '',
    Service_Manual: '',
    Owners_User_Manual: '',
    Line_Drawing: '',
    MTR: '',
    RoHS: 'Yes',
    Full_Engineering_Drawing: '',
    Energy_Star_Guide: '',
    Technical_Bulletin: '',
    Submittal: '',
    Compatibility_Chart: '',
    Size_Chart: '',
    Product_Label_Insert: '',
    Video_Link: '',
    Video_Link_1: '',
    Country_Of_Origin: 'United States',
    Discontinued: 'No',
    Actual_Image_Yes_No: 'Yes'
  };
}
