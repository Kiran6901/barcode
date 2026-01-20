
'use client';

import { useState, useEffect, Suspense, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Barcode, Download, ScanLine, Trash2, Share2, Plus, Pencil } from 'lucide-react';
import { useProducts } from '@/hooks/use-products';
import { useToast } from '@/hooks/use-toast';
import { generateCsvFile, downloadFile, shareFile } from '@/lib/export';

import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/icons';
import Link from 'next/link';

function HomeComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, getProduct, clearProducts } = useProducts();
  const { toast } = useToast();

  const [isClient, setIsClient] = useState(false);
  const [isScanOpen, setScanOpen] = useState(false);
  const [isDuplicateOpen, setDuplicateOpen] = useState(false);
  const [isClearOpen, setClearOpen] = useState(false);
  const [barcode, setBarcode] = useState('');
  const [scannedBarcode, setScannedBarcode] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const isBarcodeFound = useRef(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);


  useEffect(() => {
    setIsClient(true);
    if (searchParams.get('scan') === 'true') {
      setScanOpen(true);
      router.replace('/', { scroll: false });
    }
  }, [searchParams, router]);

  const handleScan = () => {
    if (!barcode) {
      toast({ title: 'Invalid Barcode', description: 'Please enter a barcode.', variant: 'destructive' });
      return;
    }
    setScanOpen(false);
    const existingProduct = getProduct(barcode);
    setScannedBarcode(barcode);
    if (existingProduct) {
      setDuplicateOpen(true);
    } else {
      router.push(`/products/${barcode}`);
    }
    setBarcode('');
  };

  const handleDetectedBarcode = useCallback((detectedBarcode: string) => {
    if (isBarcodeFound.current) return;
    isBarcodeFound.current = true;
    
    setScanOpen(false); 
    
    toast({ title: 'Barcode Detected!', description: detectedBarcode });
    setScannedBarcode(detectedBarcode);
    const existingProduct = getProduct(detectedBarcode);

    if (existingProduct) {
      setDuplicateOpen(true);
    } else {
      router.push(`/products/${detectedBarcode}`);
    }
  }, [getProduct, router, toast]);

  useEffect(() => {
    if (!isScanOpen) return;

    isBarcodeFound.current = false;
    let stream: MediaStream | null = null;
    let detectionInterval: NodeJS.Timeout | null = null;

    const startScan = async () => {
      try {
        if (!('mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices)) {
          throw new Error('Camera not supported on this browser');
        }

        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        if ('BarcodeDetector' in window) {
          const barcodeDetector = new (window as any).BarcodeDetector();
          
          detectionInterval = setInterval(async () => {
            if (videoRef.current?.readyState === videoRef.current?.HAVE_ENOUGH_DATA) {
              try {
                const barcodes = await barcodeDetector.detect(videoRef.current);
                if (barcodes.length > 0) {
                  handleDetectedBarcode(barcodes[0].rawValue);
                }
              } catch (e) {
                // Detection can fail. Ignore.
              }
            }
          }, 300);
        } else {
          toast({
            title: 'Auto-scan not supported',
            description: "Your browser doesn't support automatic scanning. Please enter the barcode manually.",
            duration: 5000,
          });
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    const stopScan = () => {
      if (detectionInterval) clearInterval(detectionInterval);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current) videoRef.current.srcObject = null;
      setHasCameraPermission(null);
    };

    startScan();

    return () => stopScan();
  }, [isScanOpen, handleDetectedBarcode, toast]);


  const handleExport = () => {
    if (products.length === 0) {
      toast({ title: 'No Data', description: 'There is no product data to export.', variant: 'destructive' });
      return;
    }
    const file = generateCsvFile(products);
    downloadFile(file);
    toast({ title: 'Export Successful', description: 'Product data has been downloaded as CSV.' });
  };
  
  const handleShare = async () => {
    if (products.length === 0) {
      toast({ title: 'No Data', description: 'There is no product data to share.', variant: 'destructive' });
      return;
    }
    const file = generateCsvFile(products);
    await shareFile(file, toast);
  };

  if (!isClient) {
    return null;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
        <div className="flex items-center gap-2 font-semibold">
          <Logo className="h-6 w-6 text-primary" />
          <span className="text-xl">Barcode DataMaster</span>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Barcode className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
              <p className="text-xs text-muted-foreground">items registered in the database</p>
            </CardContent>
          </Card>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={() => setScanOpen(true)} className="bg-accent hover:bg-accent/90">
            <ScanLine className="mr-2 h-4 w-4" /> Scan Barcode
          </Button>
          <div className="flex gap-2">
            <Button onClick={handleExport} variant="outline">
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
            <Button onClick={handleShare} variant="outline">
                <Share2 className="mr-2 h-4 w-4" /> Share
            </Button>
          </div>
          <div className="flex-grow"></div>
          <Button onClick={() => setClearOpen(true)} variant="destructive">
            <Trash2 className="mr-2 h-4 w-4" /> Clear All Data
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Product Database</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative w-full overflow-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Name</TableHead>
                    <TableHead>Barcode</TableHead>
                    <TableHead>Selling Price</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.length > 0 ? (
                    products.map((product) => (
                      <TableRow key={product.barcode}>
                        <TableCell className="font-medium">{product.product_name}</TableCell>
                        <TableCell>{product.barcode}</TableCell>
                        <TableCell>
                          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.selling_price)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild variant="ghost" size="icon">
                            <Link href={`/products/${product.barcode}`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">
                        No products found. Start by scanning a barcode.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Scan Dialog */}
      <Dialog open={isScanOpen} onOpenChange={setScanOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scan Barcode</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {hasCameraPermission === false && (
                <Alert variant="destructive">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access to use this feature. You can still enter the barcode manually.
                  </AlertDescription>
                </Alert>
            )}
            <div className="relative w-full aspect-video bg-muted rounded-md overflow-hidden flex justify-center items-center">
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
              {hasCameraPermission ? (
                  <div className="absolute top-1/2 left-1/2 w-4/5 h-2/5 -translate-x-1/2 -translate-y-1/2 rounded-lg border-4 border-white/50" />
              ) : <p className="text-sm text-muted-foreground">{hasCameraPermission === null ? 'Requesting camera...' : 'Camera not available.'}</p>}
            </div>
            
            <p className="text-sm text-muted-foreground text-center -mt-2">
                Point your camera at a barcode or enter it manually below.
            </p>

            <div className="flex items-center gap-2">
                <div className="flex-grow border-t"></div>
                <span className="flex-shrink text-xs text-muted-foreground">OR</span>
                <div className="flex-grow border-t"></div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="barcode-input">Barcode Number</Label>
              <Input
                id="barcode-input"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="e.g., 8901234567890"
                onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              />
            </div>
          </div>
          <Button onClick={handleScan} disabled={!barcode}>
            <Plus className="mr-2 h-4 w-4" /> Add Manually
          </Button>
        </DialogContent>
      </Dialog>

      {/* Duplicate Dialog */}
      <AlertDialog open={isDuplicateOpen} onOpenChange={setDuplicateOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Duplicate Barcode</AlertDialogTitle>
            <AlertDialogDescription>
              A product with barcode <span className="font-mono font-semibold">{scannedBarcode}</span> already exists. Do you want to edit it or skip?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Skip</AlertDialogCancel>
            <AlertDialogAction asChild>
                <Link href={`/products/${scannedBarcode}`}>Edit Product</Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clear Data Dialog */}
      <AlertDialog open={isClearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all your product data from this device.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={clearProducts} className="bg-destructive hover:bg-destructive/90">
              Yes, delete everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeComponent />
    </Suspense>
  )
}
