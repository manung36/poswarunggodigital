'use client'

import { useState, useEffect, Suspense } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Product, CartItem, PAYMENT_METHODS } from '@/lib/types'
import { formatCurrency, generateInvoiceNumber } from '@/lib/utils'
import { Search, Plus, Trash2, Send } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import Loading from './loading'

function TransaksiBaruContent() {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [discount, setDiscount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState<keyof typeof PAYMENT_METHODS>('tunai')
  const [totalCash, setTotalCash] = useState(0)
  const [notes, setNotes] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const supabase = createClient()
  const searchParams = useSearchParams()

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoadingProducts(true)
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'aktif')
        .order('nama')

      setProducts(data || [])
      setIsLoadingProducts(false)
    }

    fetchProducts()
  }, [])

  // Filter products based on search
  const filteredProducts = products.filter((p) =>
    p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.kode_produk.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Add to cart
  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.product.id === product.id)

    if (existingItem) {
      // Update quantity
      if (existingItem.quantity < product.stok) {
        const updatedCart = cart.map((item) =>
          item.product.id === product.id
            ? {
              ...item,
              quantity: item.quantity + 1,
              subtotal: (item.quantity + 1) * Number(product.harga_jual),
            }
            : item
        )
        setCart(updatedCart)
      }
    } else {
      // Add new item
      if (product.stok > 0) {
        setCart([
          ...cart,
          {
            product,
            quantity: 1,
            discountPerItem: 0,
            subtotal: Number(product.harga_jual),
          },
        ])
      }
    }
  }

  // Update quantity
  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId)
      return
    }

    const product = products.find((p) => p.id === productId)
    if (!product || newQuantity > product.stok) return

    const updatedCart = cart.map((item) =>
      item.product.id === productId
        ? {
          ...item,
          quantity: newQuantity,
          subtotal: newQuantity * Number(item.product.harga_jual) - item.discountPerItem,
        }
        : item
    )
    setCart(updatedCart)
  }

  // Remove from cart
  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId))
  }

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0)
  const totalDiscount = discount + cart.reduce((sum, item) => sum + item.discountPerItem, 0)
  const grandTotal = Math.max(0, subtotal - totalDiscount)
  const change = totalCash - grandTotal

  // Complete transaction
  const completeTransaction = async () => {
    if (cart.length === 0) {
      alert('Keranjang masih kosong')
      return
    }

    setIsLoading(true)

    try {
      const invoiceNumber = generateInvoiceNumber()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) throw new Error('User not authenticated')

      // Create transaction
      const { data: transaction, error: txError } = await supabase
        .from('transactions')
        .insert({
          nomor_invoice: invoiceNumber,
          kasir_id: user.id,
          tanggal_transaksi: new Date().toISOString(),
          subtotal,
          diskon: totalDiscount,
          pajak: 0,
          grand_total: grandTotal,
          metode_pembayaran: paymentMethod,
          status: 'completed',
          catatan: notes,
        })
        .select()
        .single()

      if (txError) throw txError

      // Add transaction items
      const items = cart.map((item) => ({
        transaction_id: transaction.id,
        product_id: item.product.id,
        qty: item.quantity,
        harga_satuan: item.product.harga_jual,
        subtotal: item.subtotal,
        diskon_item: item.discountPerItem,
      }))

      const { error: itemsError } = await supabase
        .from('transaction_items')
        .insert(items)

      if (itemsError) throw itemsError

      // Reset form
      setCart([])
      setDiscount(0)
      setTotalCash(0)
      setNotes('')

      alert(`Transaksi berhasil! Invoice: ${invoiceNumber}`)
    } catch (error) {
      console.error('Transaction error:', error)
      alert('Gagal membuat transaksi. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="grid gap-6 p-4 md:grid-cols-3 md:p-8">
        {/* Left: Product Selection */}
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pilih Produk</CardTitle>
              <CardDescription>Cari dan tambahkan produk ke keranjang</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari nama atau kode produk..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Product List */}
              {isLoadingProducts ? (
                <div className="text-center py-8 text-muted-foreground">Memuat produk...</div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">Produk tidak ditemukan</div>
              ) : (
                <div className="grid gap-2 max-h-96 overflow-y-auto">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between rounded-lg border border-border bg-card p-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{product.nama}</p>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span>{product.kode_produk}</span>
                          <span>Stok: {product.stok}</span>
                          <span>{formatCurrency(Number(product.harga_jual))}</span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => addToCart(product)}
                        disabled={product.stok === 0}
                        className="gap-1 bg-primary hover:bg-primary/90"
                      >
                        <Plus className="h-4 w-4" />
                        <span className="hidden sm:inline">Tambah</span>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Cart & Payment */}
        <div className="space-y-4">
          {/* Cart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Keranjang</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">Keranjang kosong</p>
              ) : (
                <>
                  <div className="max-h-48 space-y-2 overflow-y-auto">
                    {cart.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex items-start justify-between gap-2 rounded bg-muted/50 p-2 text-sm"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-foreground line-clamp-1">
                            {item.product.nama}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className="h-6 w-6 p-0"
                            >
                              -
                            </Button>
                            <input
                              type="number"
                              min="1"
                              max={item.product.stok}
                              value={item.quantity}
                              onChange={(e) =>
                                updateQuantity(item.product.id, parseInt(e.target.value) || 1)
                              }
                              className="h-6 w-12 rounded border border-border bg-background text-center text-xs"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className="h-6 w-6 p-0"
                            >
                              +
                            </Button>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-foreground">
                            {formatCurrency(item.subtotal)}
                          </p>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFromCart(item.product.id)}
                            className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="space-y-2 border-t border-border pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="font-medium">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Diskon:</span>
                      <span className="font-medium">-{formatCurrency(totalDiscount)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-border pt-2">
                      <span>Total:</span>
                      <span className="text-primary">{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Payment Section */}
          {cart.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Metode Pembayaran</Label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {Object.entries(PAYMENT_METHODS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                {paymentMethod === 'tunai' && (
                  <>
                    <div className="space-y-2">
                      <Label>Uang Tunai</Label>
                      <Input
                        type="number"
                        value={totalCash}
                        onChange={(e) => setTotalCash(Number(e.target.value))}
                        placeholder="0"
                        className="text-right"
                      />
                    </div>
                    {totalCash > 0 && (
                      <div className={`p-2 rounded text-sm ${change >= 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                        }`}>
                        Kembalian: {formatCurrency(change)}
                      </div>
                    )}
                  </>
                )}

                <div className="space-y-2">
                  <Label>Diskon Total (Rp)</Label>
                  <Input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Catatan</Label>
                  <Input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tambahan informasi..."
                  />
                </div>

                <Button
                  onClick={completeTransaction}
                  disabled={isLoading || (paymentMethod === 'tunai' && totalCash < grandTotal)}
                  className="w-full gap-2 bg-primary hover:bg-primary/90"
                >
                  <Send className="h-4 w-4" />
                  {isLoading ? 'Memproses...' : 'Selesaikan Transaksi'}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

export default function TransaksiBaru() {
  return (
    <Suspense fallback={<Loading />}>
      <TransaksiBaruContent />
    </Suspense>
  )
}
