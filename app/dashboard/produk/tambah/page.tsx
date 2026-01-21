import { createClient } from '@/lib/supabase/server'
import { ProductForm } from '@/components/forms/product-form'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function TambahProdukPage() {
  const supabase = await createClient()

  // Fetch categories
  const { data: categories = [] } = await supabase
    .from('categories')
    .select('*')
    .order('nama_kategori')

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/produk">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tambah Produk</h1>
          <p className="mt-1 text-muted-foreground">Tambahkan produk baru ke warung Anda</p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl">
        <ProductForm categories={categories} />
      </div>
    </div>
  )
}
