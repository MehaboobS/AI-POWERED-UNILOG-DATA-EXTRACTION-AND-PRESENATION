import Papa from 'papaparse';
import { EnrichedProduct } from '../types';

export function exportToDeliveryFormatCsv(products: EnrichedProduct[]): string {
  // Build header row with all 100+ standard Unilog Challenge columns
  const headers: string[] = [
    'MFR URL', 'Ref URL 1', 'Ref URL 2', 'Ref URL 3', 'Ref URL 4', 'Ref URL 5',
    'PART_NUMBER', 'Dept', 'Class', 'Fine', 'SKU - MY_PART_NUMBER',
    'Mfg_Part_Num', 'Part_Desc', 'E1_Brand', 'Unilog_Brand', 'DIB_Brand', 'Part_Manuf',
    'MANUFACTURER_NAME', 'BRAND_NAME', 'TRADE_NAME', 'MANUFACTURER_PART_NUMBER', 'ALTERNATE_PART_NUMBER',
    'Classpath', 'MOBILE_DESC', 'INVOICE_DESC', 'SHORT_DESC', 'LONG_DESC1', 'RETAIL_DESC', 'MARKETING_DESCRIPTION'
  ];

  // ITEM_FEATURES_1 to 20
  for (let i = 1; i <= 20; i++) {
    headers.push(`ITEM_FEATURES_${i}`);
  }

  headers.push('With', 'Standard/Approvals', 'Prop 65', 'Application', 'Includes', 'Product Name');

  // ATTRIBUTE_LABEL 1..50, ATTRIBUTE_VALUE 1..50, ATTRIBUTE_UOM 1..50
  for (let i = 1; i <= 50; i++) {
    headers.push(`ATTRIBUTE_LABEL ${i}`, `ATTRIBUTE_VALUE ${i}`, `ATTRIBUTE_UOM ${i}`);
  }

  headers.push(
    'UPC', 'EAN', 'GTIN', 'UNSPSC', 'Warranty', 'List Price', 'Selling Qty', 'Selling UOM', 'Standard Packaging Information',
    'LENGTH', 'LENGTH_UOM', 'HEIGHT', 'HEIGHT_UOM', 'WIDTH', 'WIDTH_UOM', 'WEIGHT', 'WEIGHT_UOM', 'VOLUME', 'VOLUME_UOM',
    'Product Image', 'Alternate Image 1', 'Alternate Image 2', 'Alternate Image 3', 'Alternate Image 4',
    'SDS', 'SDS_1', 'Warranty Information', 'Catalog', 'Specification Sheet',
    'Instruction/Installation Manual', 'Service Manual', 'Owners/User Manual', 'Line Drawing', 'MTR', 'RoHS',
    'Full Engineering Drawing', 'Energy Star Guide', 'Technical Bulletin', 'Submittal', 'Compatibility Chart',
    'Size Chart', 'Product Label/Insert', 'Video Link', 'Video Link 1', 'Country Of Origin', 'Discontinued', 'Actual Image (Yes/No)'
  );

  const rows = products.map(p => {
    const row: Record<string, string> = {
      'MFR URL': p.MFR_URL || '',
      'Ref URL 1': p.Ref_URL_1 || '',
      'Ref URL 2': p.Ref_URL_2 || '',
      'Ref URL 3': p.Ref_URL_3 || '',
      'Ref URL 4': p.Ref_URL_4 || '',
      'Ref URL 5': p.Ref_URL_5 || '',
      'PART_NUMBER': p.PART_NUMBER || p.Mfg_Part_Num,
      'Dept': p.Dept || '',
      'Class': p.Class || '',
      'Fine': p.Fine || '',
      'SKU - MY_PART_NUMBER': p.SKU_MY_PART_NUMBER || p.Mfg_Part_Num,
      'Mfg_Part_Num': p.Mfg_Part_Num || '',
      'Part_Desc': p.Part_Desc || '',
      'E1_Brand': p.E1_Brand || '',
      'Unilog_Brand': p.Unilog_Brand || '',
      'DIB_Brand': p.DIB_Brand || '',
      'Part_Manuf': p.Part_Manuf || '',
      'MANUFACTURER_NAME': p.MANUFACTURER_NAME || '',
      'BRAND_NAME': p.BRAND_NAME || '',
      'TRADE_NAME': p.TRADE_NAME || '',
      'MANUFACTURER_PART_NUMBER': p.MANUFACTURER_PART_NUMBER || p.Mfg_Part_Num,
      'ALTERNATE_PART_NUMBER': p.ALTERNATE_PART_NUMBER || '',
      'Classpath': p.Classpath || '',
      'MOBILE_DESC': p.MOBILE_DESC || '',
      'INVOICE_DESC': p.INVOICE_DESC || '',
      'SHORT_DESC': p.SHORT_DESC || '',
      'LONG_DESC1': p.LONG_DESC1 || '',
      'RETAIL_DESC': p.RETAIL_DESC || '',
      'MARKETING_DESCRIPTION': p.MARKETING_DESCRIPTION || '',
      'With': p.With || '',
      'Standard/Approvals': p.Standard_Approvals || '',
      'Prop 65': p.Prop_65 || '',
      'Application': p.Application || '',
      'Includes': p.Includes || '',
      'Product Name': p.Product_Name || '',
      'UPC': p.UPC || '',
      'EAN': p.EAN || '',
      'GTIN': p.GTIN || '',
      'UNSPSC': p.UNSPSC || '',
      'Warranty': p.Warranty || '',
      'List Price': p.List_Price || '',
      'Selling Qty': p.Selling_Qty || '1',
      'Selling UOM': p.Selling_UOM || 'EA',
      'Standard Packaging Information': p.Standard_Packaging_Information || '',
      'LENGTH': p.LENGTH || '',
      'LENGTH_UOM': p.LENGTH_UOM || '',
      'HEIGHT': p.HEIGHT || '',
      'HEIGHT_UOM': p.HEIGHT_UOM || '',
      'WIDTH': p.WIDTH || '',
      'WIDTH_UOM': p.WIDTH_UOM || '',
      'WEIGHT': p.WEIGHT || '',
      'WEIGHT_UOM': p.WEIGHT_UOM || '',
      'VOLUME': p.VOLUME || '',
      'VOLUME_UOM': p.VOLUME_UOM || '',
      'Product Image': p.Product_Image || '',
      'Alternate Image 1': p.Alternate_Image_1 || '',
      'Alternate Image 2': p.Alternate_Image_2 || '',
      'Alternate Image 3': p.Alternate_Image_3 || '',
      'Alternate Image 4': p.Alternate_Image_4 || '',
      'SDS': p.SDS || '',
      'SDS_1': p.SDS_1 || '',
      'Warranty Information': p.Warranty_Information || '',
      'Catalog': p.Catalog || '',
      'Specification Sheet': p.Specification_Sheet || '',
      'Instruction/Installation Manual': p.Instruction_Installation_Manual || '',
      'Service Manual': p.Service_Manual || '',
      'Owners/User Manual': p.Owners_User_Manual || '',
      'Line Drawing': p.Line_Drawing || '',
      'MTR': p.MTR || '',
      'RoHS': p.RoHS || '',
      'Full Engineering Drawing': p.Full_Engineering_Drawing || '',
      'Energy Star Guide': p.Energy_Star_Guide || '',
      'Technical Bulletin': p.Technical_Bulletin || '',
      'Submittal': p.Submittal || '',
      'Compatibility Chart': p.Compatibility_Chart || '',
      'Size Chart': p.Size_Chart || '',
      'Product Label/Insert': p.Product_Label_Insert || '',
      'Video Link': p.Video_Link || '',
      'Video Link 1': p.Video_Link_1 || '',
      'Country Of Origin': p.Country_Of_Origin || '',
      'Discontinued': p.Discontinued || 'No',
      'Actual Image (Yes/No)': p.Actual_Image_Yes_No || 'Yes'
    };

    // Features 1 to 20
    for (let i = 1; i <= 20; i++) {
      row[`ITEM_FEATURES_${i}`] = p.ITEM_FEATURES?.[i - 1] || '';
    }

    // Attributes 1 to 50
    for (let i = 1; i <= 50; i++) {
      const attr = p.attributes?.find(a => a.index === i);
      row[`ATTRIBUTE_LABEL ${i}`] = attr?.label || '';
      row[`ATTRIBUTE_VALUE ${i}`] = attr?.value || '';
      row[`ATTRIBUTE_UOM ${i}`] = attr?.uom || '';
    }

    return row;
  });

  return Papa.unparse({
    fields: headers,
    data: rows
  });
}

export const exportToUnilogCsv = exportToDeliveryFormatCsv;

export function downloadCsv(csvContent: string, filename: string = 'unilog_delivery_data.csv'): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
