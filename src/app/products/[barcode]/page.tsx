
'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save, ChevronsRight } from 'lucide-react';

import { productSchema, type Product } from '@/lib/types';
import { useProducts } from '@/hooks/use-products';
import { CATEGORIES, UNITS } from '@/lib/constants';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ProductFormPage() {
  const router = useRouter();
  const params = useParams();
  const barcode = Array.isArray(params.barcode) ? params.barcode[0] : params.barcode;

  const { getProduct, addOrUpdateProduct } = useProducts();
  const existingProduct = getProduct(barcode);

  const form = useForm<Product>({
    resolver: zodResolver(productSchema),
    defaultValues: existingProduct || {
      barcode: barcode,
      product_name: '',
      brand: '',
      category: '',
      mrp: 0,
      selling_price: 0,
      gst: undefined,
      unit: 'pcs',
    },
  });

  useEffect(() => {
    // This is useful if the user navigates directly to this page
    if(existingProduct) {
        form.reset(existingProduct);
    }
  }, [existingProduct, form]);

  const onSubmit = (values: Product) => {
    addOrUpdateProduct(values);
  };

  const handleSaveAndHome = (values: Product) => {
    onSubmit(values);
    router.push('/');
  };

  const handleSaveAndScanNext = (values: Product) => {
    onSubmit(values);
    router.push('/?scan=true');
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-2xl">
        <Form {...form}>
          <form>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => router.back()}>
                        <ArrowLeft className="h-4 w-4" />
                        <span className="sr-only">Back</span>
                    </Button>
                    <div>
                        <CardTitle>{existingProduct ? 'Edit Product' : 'Add New Product'}</CardTitle>
                        <CardDescription>
                          Barcode: <span className="font-mono">{barcode}</span>
                        </CardDescription>
                    </div>
                </div>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="product_name"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Product Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Parle-G Gold" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="brand"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Brand (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Parle" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category (Optional)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="mrp"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>MRP</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 10" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="selling_price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Selling Price</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 9.50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="gst"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>GST % (Optional)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 5" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="unit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit (Optional)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a unit" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {UNITS.map(unit => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between gap-2">
                 <Button variant="outline" onClick={() => router.push('/')}>
                    Cancel
                </Button>
                <div className="flex gap-2">
                    <Button onClick={form.handleSubmit(handleSaveAndHome)}>
                        <Save className="mr-2 h-4 w-4" /> Save & Go Home
                    </Button>
                    <Button onClick={form.handleSubmit(handleSaveAndScanNext)} className="bg-accent hover:bg-accent/90">
                        Save & Scan Next <ChevronsRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
              </CardFooter>
            </Card>
          </form>
        </Form>
      </div>
    </div>
  );
}
