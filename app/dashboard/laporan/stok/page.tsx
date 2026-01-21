import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default async function LaporanStokPage() {
  const supabase = await createClient()

  // Fetch all products
  const { data: products = [] } = await supabase
    .from('products')
    .select('*, categories(nama_kategori)')
    .eq('status', 'aktif')
    .order('nama')

  // Categorize products
  const lowStockProducts = products.filter((p) => p.stok <= p.minimal_stok && p.stok > 0)
  const emptyStockProducts = products.filter((p) => p.stok === 0)
  const healthyStockProducts = products.filter(
    (p) => p.stok > p.minimal_stok
  )

  // Calculate inventory value
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + Number(p.harga_beli || p.harga_jual) * p.stok,
    0
  )

  const lowStockValue = lowStockProducts.reduce(
    (sum, p) => sum + Number(p.harga_beli || p.harga_jual) * p.stok,
    0
  )

  const totalStockUnits = products.reduce((sum, p) => sum + p.stok, 0)

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/laporan">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Laporan Stok</h1>
          <p className="mt-1 text-muted-foreground">Monitoring stok produk dan nilai inventory</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">Total Produk</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{products.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">Total Unit</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{totalStockUnits}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">Nilai Inventory</p>
            <p className="mt-2 text-2xl font-bold text-foreground">
              {formatCurrency(totalInventoryValue)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">Stok Habis</p>
            <p className="mt-2 text-3xl font-bold text-red-600">{emptyStockProducts.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Warning Banner */}
      {(lowStockProducts.length > 0 || emptyStockProducts.length > 0) && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6 flex gap-4">
            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-900">Perhatian Stok</h3>
              <p className="text-sm text-yellow-800 mt-1">
                {lowStockProducts.length} produk dengan stok menipis (nilai:{' '}
                {formatCurrency(lowStockValue)}) dan {emptyStockProducts.length} produk habis.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Healthy Stock */}
      {healthyStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Stok Aman ({healthyStockProducts.length})</CardTitle>
            <CardDescription>Produk dengan stok di atas minimal</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Produk</th>
                    <th className="px-4 py-3 text-center font-semibold text-foreground">Stok</th>
                    <th className="px-4 py-3 text-right font-semibold text-foreground">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  {healthyStockProducts.slice(0, 10).map((product) => (
                    <tr key={product.id} className="border-b border-border hover:bg-muted/50">
                      <td className="px-4 py-3 text-foreground">{product.nama}</td>
                      <td className="px-4 py-3 text-center text-foreground">
                        {product.stok} {product.satuan}
                      </td>
                      <td className="px-4 py-3 text-right text-foreground">
                        {formatCurrency(
                          Number(product.harga_beli || product.harga_jual) * product.stok
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Low Stock */}
      {lowStockProducts.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-lg text-yellow-900">
              Stok Menipis ({lowStockProducts.length})
            </CardTitle>
            <CardDescription className="text-yellow-800">
              Produk yang perlu segera direstock
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-yellow-300">
                    <th className="px-4 py-3 text-left font-semibold text-yellow-900">Produk</th>
                    <th className="px-4 py-3 text-center font-semibold text-yellow-900">Stok</th>
                    <th className="px-4 py-3 text-center font-semibold text-yellow-900">Min</th>
                    <th className="px-4 py-3 text-right font-semibold text-yellow-900">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.map((product) => (
                    <tr key={product.id} className="border-b border-yellow-300 bg-yellow-100/50">
                      <td className="px-4 py-3 text-yellow-900">{product.nama}</td>
                      <td className="px-4 py-3 text-center text-yellow-900">
                        {product.stok} {product.satuan}
                      </td>
                      <td className="px-4 py-3 text-center text-yellow-900">
                        {product.minimal_stok} {product.satuan}
                      </td>
                      <td className="px-4 py-3 text-right text-yellow-900">
                        {formatCurrency(
                          Number(product.harga_beli || product.harga_jual) * product.stok
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty Stock */}
      {emptyStockProducts.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-lg text-red-900">
              Stok Habis ({emptyStockProducts.length})
            </CardTitle>
            <CardDescription className="text-red-800">
              Produk yang perlu segera direstock
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-red-300">
                    <th className="px-4 py-3 text-left font-semibold text-red-900">Produk</th>
                    <th className="px-4 py-3 text-left font-semibold text-red-900 hidden md:table-cell">
                      Kategori
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-red-900">Harga Jual</th>
                  </tr>
                </thead>
                <tbody>
                  {emptyStockProducts.map((product) => (
                    <tr key={product.id} className="border-b border-red-300 bg-red-100/50">
                      <td className="px-4 py-3 text-red-900">{product.nama}</td>
                      <td className="px-4 py-3 text-red-900 hidden md:table-cell">
                        {(product.categories as any)?.nama_kategori || '-'}
                      </td>
                      <td className="px-4 py-3 text-right text-red-900">
                        {formatCurrency(Number(product.harga_jual))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
