/**
 * Troškovnik Parser Utility
 * 
 * Usage: npx tsx scripts/parse-troskovnik.ts <input.xlsx> <project-id>
 * 
 * Expected Excel format (common Croatian troškovnik structure):
 * - Column A: R.br. (ordinal number) or Category code
 * - Column B: Opis radova (description)
 * - Column C: Jed. mjere (unit)
 * - Column D: Količina (quantity)
 * - Column E: Jed. cijena (unit price)
 * - Column F: Ukupno (total)
 * 
 * Categories are detected by:
 * - Bold formatting
 * - No unit/quantity in row
 * - Number format like "1.", "2.", "3."
 * 
 * Individual items have:
 * - Number format like "1.1", "1.2", "2.1"
 * - Unit, quantity, and price
 */

import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

interface CostCategory {
  id: string;
  projectId: string;
  code: string;
  name: string;
  plannedTotal?: number;
}

interface CostItem {
  id: string;
  projectId: string;
  categoryId: string;
  code: string;
  description: string;
  unit: string;
  quantityPlanned: number;
  quantityCompleted: number;
  unitPricePlanned: number;
  status: string;
}

interface ParseResult {
  categories: CostCategory[];
  items: CostItem[];
  errors: string[];
}

function isCategoryRow(row: any[]): boolean {
  // Category rows typically have:
  // - A code like "1.", "2.", "3." (single number followed by period)
  // - No unit or quantity
  const code = String(row[0] || '').trim();
  const hasSimpleCode = /^\d+\.$/.test(code);
  const noUnit = !row[2] || String(row[2]).trim() === '';
  const noQuantity = !row[3] || row[3] === '' || row[3] === 0;
  
  return hasSimpleCode && (noUnit || noQuantity);
}

function parseExcel(filePath: string, projectId: string): ParseResult {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  
  // Convert to array of arrays
  const data: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  
  const categories: CostCategory[] = [];
  const items: CostItem[] = [];
  const errors: string[] = [];
  
  let currentCategory: CostCategory | null = null;
  let categoryCounter = 0;
  let itemCounter = 0;
  
  // Skip header row(s) - look for first row with numeric code
  let startRow = 0;
  for (let i = 0; i < Math.min(10, data.length); i++) {
    const code = String(data[i]?.[0] || '').trim();
    if (/^\d+\.?/.test(code)) {
      startRow = i;
      break;
    }
  }
  
  for (let i = startRow; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;
    
    const code = String(row[0] || '').trim();
    const desc = String(row[1] || '').trim();
    
    if (!code && !desc) continue;
    
    try {
      if (isCategoryRow(row)) {
        // This is a category header
        categoryCounter++;
        currentCategory = {
          id: `cat_${projectId}_${categoryCounter}`,
          projectId,
          code: code,
          name: desc,
          plannedTotal: 0
        };
        categories.push(currentCategory);
      } else if (currentCategory && code && desc) {
        // This is a cost item
        itemCounter++;
        const unit = String(row[2] || 'kom').trim();
        const quantity = parseFloat(row[3]) || 0;
        const unitPrice = parseFloat(row[4]) || 0;
        
        const item: CostItem = {
          id: `item_${projectId}_${itemCounter}`,
          projectId,
          categoryId: currentCategory.id,
          code: code,
          description: desc,
          unit: normalizeUnit(unit),
          quantityPlanned: quantity,
          quantityCompleted: 0,
          unitPricePlanned: unitPrice,
          status: 'not_started'
        };
        items.push(item);
        
        // Update category total
        if (currentCategory) {
          currentCategory.plannedTotal = (currentCategory.plannedTotal || 0) + (quantity * unitPrice);
        }
      }
    } catch (err: any) {
      errors.push(`Row ${i + 1}: ${err.message}`);
    }
  }
  
  return { categories, items, errors };
}

function normalizeUnit(unit: string): string {
  const normalized = unit.toLowerCase().trim();
  const mapping: Record<string, string> = {
    'm2': 'm²',
    'm3': 'm³',
    'm1': 'm\'',
    'ml': 'm\'',
    'kom.': 'kom',
    'komad': 'kom',
    'sat': 'sat',
    'h': 'sat',
    'pau': 'pau',
    'paušal': 'pau',
    'kg': 'kg',
    'l': 'L',
    'lit': 'L'
  };
  return mapping[normalized] || unit;
}

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.log('Usage: npx tsx scripts/parse-troskovnik.ts <input.xlsx> <project-id>');
    console.log('');
    console.log('Example: npx tsx scripts/parse-troskovnik.ts troskovnik-dunjkovec.xlsx dnj');
    process.exit(1);
  }
  
  const [inputFile, projectId] = args;
  
  if (!fs.existsSync(inputFile)) {
    console.error(`File not found: ${inputFile}`);
    process.exit(1);
  }
  
  console.log(`Parsing ${inputFile} for project ${projectId}...`);
  const result = parseExcel(inputFile, projectId);
  
  console.log(`\nFound ${result.categories.length} categories and ${result.items.length} items`);
  
  if (result.errors.length > 0) {
    console.log(`\nWarnings/Errors:`);
    result.errors.forEach(e => console.log(`  - ${e}`));
  }
  
  // Output to JSON file
  const outputFile = `troskovnik-${projectId}.json`;
  fs.writeFileSync(outputFile, JSON.stringify(result, null, 2));
  console.log(`\nSaved to ${outputFile}`);
  
  // Print summary of categories
  console.log('\nCategories:');
  result.categories.forEach(cat => {
    const total = new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(cat.plannedTotal || 0);
    console.log(`  ${cat.code} ${cat.name}: ${total}`);
  });
}

export { parseExcel };
export type { ParseResult, CostCategory, CostItem };
