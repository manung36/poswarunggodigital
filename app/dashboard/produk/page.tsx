import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { Search, Plus, Edit2, Trash2, AlertCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default async function ProdukPage() {
  const supabase = await createClient()

  // Fetch products
  const { data: products = [] } = await supabase
    .from('products')
    .select('*, categories(nama_kategori)')
    .order('nama')

  // Categorize products
  const activeProducts = products.filter((p) => p.status === 'aktif')
  const warningProducts = activeProducts.filter((p) => p.stok <= p.minimal_stok)
  const emptyProducts = activeProducts.filter((p) => p.stok === 0)

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">Manajemen Produk</h1>
          <p className="mt-1 text-muted-foreground">Kelola daftar produk dan stok warung Anda</p>
        </div>
        <Link href="/dashboard/produk/tambah">
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Tambah Produk</span>
            <span className="sm:hidden">Tambah</span>
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Produk</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{activeProducts.length}</p>
              </div>
              <div className="text-3xl">📦</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-5 border-yellow-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Stok Warning</p>
                <p className="mt-2 text-3xl font-bold text-yellow-600">{warningProducts.length}</p>
              </div>
              <div className="text-3xl">⚠️</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-5 border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Stok Habis</p>
                <p className="mt-2 text-3xl font-bold text-red-600">{emptyProducts.length}</p>
              </div>
              <div className="text-3xl">❌</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warning Banner */}
      {(warningProducts.length > 0 || emptyProducts.length > 0) && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6 flex gap-4">
            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-900">Perhatian Stok</h3>
              <p className="text-sm text-yellow-800 mt-1">
                {warningProducts.length} produk dengan stok menipis dan {emptyProducts.length} produk habis. Segera lakukan restock!
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Products List */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Produk</CardTitle>
          <CardDescription>
            Tampil: {activeProducts.length} produk
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-4xl mb-4">📦</div>
              <p className="text-muted-foreground">Belum ada produk</p>
              <Link href="/dashboard/produk/tambah">
                <Button className="mt-4 gap-2 bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4" />
                  Tambah Produk Pertama
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Kode</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Nama Produk</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground hidden md:table-cell">Kategori</th>
                    <th className="px-4 py-3 text-center font-semibold text-foreground">Stok</th>
                    <th className="px-4 py-3 text-right font-semibold text-foreground">Harga</th>
                    <th className="px-4 py-3 text-center font-semibold text-foreground">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {activeProducts.map((product) => {
                    const isLowStock = product.stok <= product.minimal_stok
                    const isEmpty = product.stok === 0

                    return (
                      <tr
                        key={product.id}
                        className={`border-b border-border hover:bg-muted/50 ${
                          isEmpty ? 'bg-red-50' : isLowStock ? 'bg-yellow-50' : ''
                        }`}
                      >
                        <td className="px-4 py-3 text-foreground font-mono text-xs">
                          {product.kode_produk}
                        </td>
                        <td className="px-4 py-3 text-foreground font-medium">
                          {product.nama}
                        </td>
                        <td className="px-4 py-3 text-foreground hidden md:table-cell text-muted-foreground">
                          {product.categories?.nama_kategori || '-'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                            isEmpty
                              ? 'bg-red-100 text-red-700'
                              : isLowStock
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {product.stok} {product.satuan}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-foreground font-semibold">
                          {formatCurrency(Number(product.harga_jual))}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Link href={`/dashboard/produk/${product.id}/edit`}>
                              <Button size="sm" variant="ghost" className="gap-1 h-8 w-8 p-0">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button size="sm" variant="ghost" className="gap-1 h-8 w-8 p-0 text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
