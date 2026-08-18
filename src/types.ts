export interface RawProduct {
  id: string;
  Mfg_Part_Num: string;
  Part_Desc: string;
  E1_Brand: string;
  Unilog_Brand: string;
  DIB_Brand: string;
  Part_Manuf: string;
  sourceCategoryHint?: string;
}

export interface AttributeSlot {
  index: number;
  label: string;
  value: string;
  uom: string;
}

export interface ValidationIssue {
  field: string;
  ruleId: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

export interface ConfidenceBreakdown {
  overall: number; // 0 - 100
  brandScore: number;
  taxonomyScore: number;
  attributeScore: number;
  descriptionScore: number;
  uomScore: number;
}

export interface EnrichedProduct {
  id: string;
  raw: RawProduct;
  
  // Pipeline Execution metadata
  status: 'approved' | 'review' | 'flagged' | 'pending' | 'rejected';
  enrichedAt?: string;
  processingTimeMs?: number;
  method: 'deterministic' | 'ai_gemini' | 'hybrid';
  confidence: ConfidenceBreakdown;
  validationIssues: ValidationIssue[];
  
  // Delivery Format Fields (Matching Unilog Challenge Specs)
  MFR_URL: string;
  Ref_URL_1: string;
  Ref_URL_2: string;
  Ref_URL_3: string;
  Ref_URL_4: string;
  Ref_URL_5: string;
  PART_NUMBER: string;
  Dept: string;
  Class: string;
  Fine: string;
  SKU_MY_PART_NUMBER: string;
  Mfg_Part_Num: string;
  Part_Desc: string;
  E1_Brand: string;
  Unilog_Brand: string;
  DIB_Brand: string;
  Part_Manuf: string;
  MANUFACTURER_NAME: string;
  BRAND_NAME: string;
  TRADE_NAME: string;
  MANUFACTURER_PART_NUMBER: string;
  ALTERNATE_PART_NUMBER: string;
  Classpath: string;
  MOBILE_DESC: string;
  INVOICE_DESC: string;
  SHORT_DESC: string;
  LONG_DESC1: string;
  RETAIL_DESC: string;
  MARKETING_DESCRIPTION: string;
  
  // Features (up to 20)
  ITEM_FEATURES: string[];
  
  // Standard Specs
  With: string;
  Standard_Approvals: string;
  Prop_65: string;
  Application: string;
  Includes: string;
  Product_Name: string;
  
  // Attributes (up to 50 slots)
  attributes: AttributeSlot[];
  
  // Commercial & Dimensions
  UPC: string;
  EAN: string;
  GTIN: string;
  UNSPSC: string;
  Warranty: string;
  List_Price: string;
  Selling_Qty: string;
  Selling_UOM: string;
  Standard_Packaging_Information: string;
  LENGTH: string;
  LENGTH_UOM: string;
  HEIGHT: string;
  HEIGHT_UOM: string;
  WIDTH: string;
  WIDTH_UOM: string;
  WEIGHT: string;
  WEIGHT_UOM: string;
  VOLUME: string;
  VOLUME_UOM: string;
  
  // Digital Assets
  Product_Image: string;
  Alternate_Image_1: string;
  Alternate_Image_2: string;
  Alternate_Image_3: string;
  Alternate_Image_4: string;
  SDS: string;
  SDS_1: string;
  Warranty_Information: string;
  Catalog: string;
  Specification_Sheet: string;
  Instruction_Installation_Manual: string;
  Service_Manual: string;
  Owners_User_Manual: string;
  Line_Drawing: string;
  MTR: string;
  RoHS: string;
  Full_Engineering_Drawing: string;
  Energy_Star_Guide: string;
  Technical_Bulletin: string;
  Submittal: string;
  Compatibility_Chart: string;
  Size_Chart: string;
  Product_Label_Insert: string;
  Video_Link: string;
  Video_Link_1: string;
  Country_Of_Origin: string;
  Discontinued: string;
  Actual_Image_Yes_No: string;
}

export interface PipelineStats {
  total: number;
  approved: number;
  review: number;
  flagged: number;
  pending: number;
  rejected: number;
  avgConfidence: number;
  avgAttributesExtracted: number;
  uomComplianceRate: number;
  avgProcessingTimeMs: number;
}

export interface ReferencePattern {
  id: string;
  patternType: 'manufacturer' | 'brand' | 'category' | 'uom' | 'attribute' | 'description';
  sourceKey: string;
  resolvedTarget: string;
  ruleDescription: string;
  derivedFromReference200: boolean;
  sampleCount: number;
}
