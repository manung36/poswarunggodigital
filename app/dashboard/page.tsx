import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ShoppingCart, Package, TrendingUp, Users } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Fetch today's transactions count
  const today = new Date().toISOString().split('T')[0]
  const { data: todayTransactions = [] } = await supabase
    .from('transactions')
    .select('grand_total')
    .gte('created_at', `${today}T00:00:00`)
    .lte('created_at', `${today}T23:59:59`)

  // Fetch total products
  const { data: products = [], count: productCount = 0 } = await supabase
    .from('products')
    .select('*', { count: 'exact' })
    .eq('status', 'aktif')

  // Calculate stats
  const totalSalesToday = todayTransactions.reduce((sum, t) => sum + Number(t.grand_total || 0), 0)
  const transactionCount = todayTransactions.length

  // Find top-selling products today
  const topProducts = products.slice(0, 5)

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Penjualan Hari Ini</p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  Rp {totalSalesToday.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="rounded-full bg-primary/20 p-3">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Transaksi Hari Ini</p>
                <p className="mt-2 text-2xl font-bold text-foreground">{transactionCount}</p>
              </div>
              <div className="rounded-full bg-secondary/20 p-3">
                <ShoppingCart className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-5 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Produk</p>
                <p className="mt-2 text-2xl font-bold text-foreground">{productCount}</p>
              </div>
              <div className="rounded-full bg-blue-100 p-3">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-5 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rata-rata Transaksi</p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {transactionCount > 0 ? `Rp ${(totalSalesToday / transactionCount).toLocaleString('id-ID', { maximumFractionDigits: 0 })}` : 'Rp 0'}
                </p>
              </div>
              <div className="rounded-full bg-amber-100 p-3">
                <Users className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Aksi Cepat</CardTitle>
            <CardDescription>Buat transaksi baru atau kelola produk</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/dashboard/transaksi/baru" className="block">
              <Button className="w-full bg-primary hover:bg-primary/90">
                Transaksi Baru
              </Button>
            </Link>
            <Link href="/dashboard/produk" className="block">
              <Button variant="outline" className="w-full bg-transparent">
                Kelola Produk
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informasi Toko</CardTitle>
            <CardDescription>Detail warung Anda</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium text-muted-foreground">Nama Toko:</span>
                <p className="text-foreground">Warung Go Digital</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Status:</span>
                <p className="inline-block ml-2 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                  Online
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Products */}
      {topProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Produk Unggulan</CardTitle>
            <CardDescription>Top 5 produk di kategori Anda</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                  <div>
                    <p className="font-medium text-foreground">{product.nama}</p>
                    <p className="text-sm text-muted-foreground">Stok: {product.stok} {product.satuan}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">Rp {Number(product.harga_jual).toLocaleString('id-ID')}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Banner */}
      <Card className="border-secondary/20 bg-secondary/5">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="text-3xl">ℹ️</div>
            <div>
              <h3 className="font-semibold text-foreground">Selamat Datang di Warung Go Digital</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Sistem POS modern untuk mengelola transaksi, produk, dan laporan warung Anda dengan mudah dan cepat.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
