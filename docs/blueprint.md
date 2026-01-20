# **App Name**: Barcode DataMaster

## Core Features:

- Barcode Scanning: Uses the device's camera to scan barcodes (EAN-13, UPC, Code-128, etc.) and automatically extracts the barcode value.
- Product Data Entry: Presents a form for entering product details such as Product Name, Brand, Category, MRP, Selling Price, GST, and Unit.  Barcode field is pre-filled and read-only.
- Duplicate Detection: Checks if a scanned barcode already exists in the local storage. If it exists, it will ask whether the user wants to edit the product details or skip adding a new product with that barcode.
- Local Storage: Stores the product data locally on the device using SQLite.
- CSV/Excel Export: Exports the stored product data into CSV or Excel (.xlsx) format. Includes the header row (barcode, product_name, brand, category, mrp, selling_price, gst, unit) with UTF-8 encoding.
- Share/Export: Offers options to share or export the generated CSV/Excel file via WhatsApp, Google Drive, email, etc.
- Data Clearing: Option to clear or reset all stored data within the app.

## Style Guidelines:

- Primary color: Moderate blue (#4A86E8) to convey reliability and efficiency, aligning with the tool-like nature of the application.
- Background color: Light blue (#E5EDF8), a desaturated version of the primary, for a calm and clean interface.
- Accent color: Violet (#8A2BE2), an analogous color, for highlighting important CTAs like 'Scan Barcode' and 'Export Data'.
- Body and headline font: 'Inter' (sans-serif) for a modern, neutral, and highly readable interface, suitable for both form fields and data display.
- Use simple, outline-style icons to represent actions and categories within the app.
- Clean and straightforward layout with clear separation of sections (scan, data entry, export). Prioritize speed and ease of use.
- Minimal animations to provide feedback on actions such as barcode scanning and data saving.