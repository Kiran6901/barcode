
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Product } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = 'barcodeMasterData';

function getStoredProducts(): Product[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const item = window.localStorage.getItem(STORAGE_KEY);
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.error("Error reading from localStorage", error);
    return [];
  }
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setProducts(getStoredProducts());

    const handleStorageChange = () => {
        setProducts(getStoredProducts());
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('local-storage-update', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('local-storage-update', handleStorageChange);
    };
  }, []);

  const notifyChange = useCallback(() => {
    window.dispatchEvent(new Event('local-storage-update'));
  }, []);

  const saveProducts = useCallback((newProducts: Product[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newProducts));
      notifyChange();
    } catch (error) {
      console.error("Error writing to localStorage", error);
      toast({
        title: "Error",
        description: "Could not save product data.",
        variant: "destructive",
      });
    }
  }, [notifyChange, toast]);

  const addOrUpdateProduct = useCallback((product: Product) => {
    const currentProducts = getStoredProducts();
    const existingIndex = currentProducts.findIndex(p => p.barcode === product.barcode);
    
    let newProducts;
    if (existingIndex > -1) {
      newProducts = [...currentProducts];
      newProducts[existingIndex] = product;
    } else {
      newProducts = [product, ...currentProducts];
    }
    
    saveProducts(newProducts);
    toast({
      title: "Success",
      description: `Product "${product.product_name}" saved.`,
    });
  }, [saveProducts, toast]);

  const getProduct = useCallback((barcode: string): Product | undefined => {
    return getStoredProducts().find(p => p.barcode === barcode);
  }, []);

  const clearProducts = useCallback(() => {
    saveProducts([]);
    toast({
      title: "Data Cleared",
      description: "All product data has been removed.",
    });
  }, [saveProducts, toast]);

  return { products, addOrUpdateProduct, getProduct, clearProducts };
}
