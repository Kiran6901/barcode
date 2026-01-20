
import type { Product } from './types';

function escapeCsvCell(cell: any): string {
  if (cell === null || cell === undefined) {
    return '';
  }
  const str = String(cell);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvFile(products: Product[]): File {
  const headers = ['barcode', 'product_name', 'brand', 'category', 'mrp', 'selling_price', 'gst', 'unit'];
  const rows = products.map(product => 
    headers.map(header => escapeCsvCell((product as any)[header] ?? ''))
  );

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // \uFEFF for BOM to support special characters in Excel
  return new File([blob], 'barcode_master_data.csv', { type: 'text/csv' });
}

export function downloadFile(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export async function shareFile(file: File, toast: (options: any) => void) {
    if (navigator.share && navigator.canShare({ files: [file] })) {
        try {
            await navigator.share({
                files: [file],
                title: 'Barcode Master Data',
                text: 'Here is the exported barcode data.',
            });
        } catch (error) {
            console.error('Error sharing file:', error);
            toast({
                title: 'Sharing Failed',
                description: 'Could not share the file.',
                variant: 'destructive',
            });
        }
    } else {
        toast({
            title: 'Sharing Not Supported',
            description: 'Web Share API is not supported on your browser. Downloading the file instead.',
        });
        downloadFile(file);
    }
}
