import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { BarChart3, Download, TrendingUp, Package, Calendar } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default async function LaporanPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get date ranges
  const today = new Date()
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)

  const todayStr = today.toISOString().split('T')[0]
  const monthStr = startOfMonth.toISOString().split('T')[0]
  const monthEndStr = endOfMonth.toISOString().split('T')[0]

  // Fetch transactions for today
  const { data: todayTx = [] } = await supabase
    .from('transactions')
    .select('grand_total, metode_pembayaran')
    .eq('kasir_id', user.id)
    .gte('created_at', `${todayStr}T00:00:00`)
    .lte('created_at', `${todayStr}T23:59:59`)

  // Fetch transactions for this month
  const { data: monthTx = [] } = await supabase
    .from('transactions')
    .select('grand_total, metode_pembayaran, created_at')
    .eq('kasir_id', user.id)
    .gte('created_at', `${monthStr}T00:00:00`)
    .lte('created_at', `${monthEndStr}T23:59:59`)

  // Calculate statistics
  const todaySales = todayTx.reduce((sum, t) => sum + Number(t.grand_total || 0), 0)
  const todayTxCount = todayTx.length
  const monthSales = monthTx.reduce((sum, t) => sum + Number(t.grand_total || 0), 0)
  const monthTxCount = monthTx.length

  // Payment methods breakdown
  const paymentBreakdown = todayTx.reduce((acc, t) => {
    const method = t.metode_pembayaran || 'Lainnya'
    acc[method] = (acc[method] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Top products
  const { data: topProducts = [] } = await supabase
    .from('transaction_items')
    .select('product_id, qty, products(nama, harga_jual)')
    .in(
      'transaction_id',
      todayTx.map((t: any) => t.id).filter(Boolean)
    )

  const productSales = topProducts.reduce((acc, item) => {
    const key = (item.products as any)?.nama || 'Unknown'
    const existing = acc.find((p) => p.nama === key)
    if (existing) {
      existing.qty += item.qty
    } else {
      acc.push({ nama: key, qty: item.qty })
    }
    return acc
  }, [] as Array<{ nama: string; qty: number }>)

  const topSellingProducts = productSales
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5)

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">Laporan & Analitik</h1>
        <p className="mt-1 text-muted-foreground">Lihat statistik penjualan dan performa warung Anda</p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        {/* Today's Sales */}
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Penjualan Hari Ini</p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {formatCurrency(todaySales)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {todayTxCount} transaksi
                </p>
              </div>
              <div className="rounded-full bg-primary/20 p-3">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* This Month */}
        <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Penjualan Bulan Ini</p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {formatCurrency(monthSales)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {monthTxCount} transaksi
                </p>
              </div>
              <div className="rounded-full bg-secondary/20 p-3">
                <Calendar className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Average Transaction */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rata-rata Transaksi</p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {todayTxCount > 0
                    ? formatCurrency(todaySales / todayTxCount)
                    : 'Rp 0'}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">hari ini</p>
              </div>
              <div className="rounded-full bg-muted/50 p-3">
                <BarChart3 className="h-6 w-6 text-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Growth */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Growth Bulan Ini</p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {monthTxCount > 0 ? Math.round((todayTxCount / (monthTxCount / 30)) * 100) : 0}%
                </p>
                <p className="mt-1 text-xs text-muted-foreground">vs rata-rata</p>
              </div>
              <div className="rounded-full bg-green-100 p-3">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Metode Pembayaran (Hari Ini)</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.entries(paymentBreakdown).length === 0 ? (
              <p className="text-sm text-muted-foreground">Tidak ada data</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(paymentBreakdown).map(([method, count]) => (
                  <div key={method} className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{method}</span>
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-24 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{
                            width: `${
                              (count / todayTxCount) * 100
                            }%`,
                          }}
                        />
                      </div>
                      <span className="w-12 text-right font-semibold text-foreground">
                        {count}x
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Produk Terlaris (Hari Ini)</CardTitle>
          </CardHeader>
          <CardContent>
            {topSellingProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Tidak ada data</p>
            ) : (
              <div className="space-y-3">
                {topSellingProducts.map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-sm text-foreground truncate flex-1">
                      {product.nama}
                    </span>
                    <span className="ml-2 font-semibold text-foreground">
                      {product.qty}x
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reports Links */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="cursor-pointer border-2 border-transparent hover:border-primary/20 hover:bg-muted/50 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Laporan Penjualan Detail
            </CardTitle>
            <CardDescription>Analisis penjualan dengan filter tanggal</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/laporan/penjualan">
              <Button variant="outline" className="w-full gap-2 bg-transparent">
                <BarChart3 className="h-4 w-4" />
                Lihat Laporan
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="cursor-pointer border-2 border-transparent hover:border-secondary/20 hover:bg-muted/50 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-secondary" />
              Laporan Stok
            </CardTitle>
            <CardDescription>Monitoring stok produk dan nilai inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/laporan/stok">
              <Button variant="outline" className="w-full gap-2 bg-transparent">
                <Package className="h-4 w-4" />
                Lihat Laporan
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Export Section */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Data
          </CardTitle>
          <CardDescription>Unduh laporan dalam format Excel atau PDF</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Export Excel
          </Button>
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
