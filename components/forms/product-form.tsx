'use client'

import React from "react"

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'

interface ProductFormProps {
  product?: {
    id: string
    kode_produk: string
    nama: string
    deskripsi?: string
    kategori_id?: string
    harga_jual: number
    harga_grosir?: number
    harga_beli?: number
    stok: number
    satuan: string
    minimal_stok?: number
    barcode?: string
    status: string
  }
  categories: Array<{ id: string; nama_kategori: string }>
}

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter()
  const supabase = createClient()

  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    kode_produk: product?.kode_produk || '',
    nama: product?.nama || '',
    deskripsi: product?.deskripsi || '',
    kategori_id: product?.kategori_id || '',
    harga_jual: product?.harga_jual || 0,
    harga_grosir: product?.harga_grosir || 0,
    harga_beli: product?.harga_beli || 0,
    stok: product?.stok || 0,
    satuan: product?.satuan || 'pcs',
    minimal_stok: product?.minimal_stok || 10,
    barcode: product?.barcode || '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes('harga') || name.includes('stok') || name === 'minimal_stok' ? Number(value) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (product?.id) {
        // Update
        const { error } = await supabase
          .from('products')
          .update(formData)
          .eq('id', product.id)

        if (error) throw error
        alert('Produk berhasil diperbarui!')
      } else {
        // Create
        const { error } = await supabase
          .from('products')
          .insert({
            ...formData,
            status: 'aktif',
          })

        if (error) throw error
        alert('Produk berhasil ditambahkan!')
      }

      router.push('/dashboard/produk')
    } catch (error) {
      console.error('Form error:', error)
      alert('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{product ? 'Edit Produk' : 'Tambah Produk Baru'}</CardTitle>
        <CardDescription>
          {product ? 'Ubah informasi produk' : 'Isi form untuk menambahkan produk baru'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Informasi Dasar</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="kode_produk">Kode Produk *</Label>
                <Input
                  id="kode_produk"
                  name="kode_produk"
                  value={formData.kode_produk}
                  onChange={handleChange}
                  placeholder="PROD-001"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="barcode">Barcode</Label>
                <Input
                  id="barcode"
                  name="barcode"
                  value={formData.barcode}
                  onChange={handleChange}
                  placeholder="123456789"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nama">Nama Produk *</Label>
              <Input
                id="nama"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Mie Goreng Spesial"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deskripsi">Deskripsi</Label>
              <textarea
                id="deskripsi"
                name="deskripsi"
                value={formData.deskripsi}
                onChange={handleChange}
                placeholder="Deskripsi produk..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                rows={3}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="kategori_id">Kategori</Label>
                <select
                  id="kategori_id"
                  name="kategori_id"
                  value={formData.kategori_id}
                  onChange={handleChange}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nama_kategori}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="satuan">Satuan *</Label>
                <select
                  id="satuan"
                  name="satuan"
                  value={formData.satuan}
                  onChange={handleChange}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                >
                  <option value="pcs">Pcs</option>
                  <option value="box">Box</option>
                  <option value="kg">Kg</option>
                  <option value="liter">Liter</option>
                  <option value="meter">Meter</option>
                  <option value="dozin">Dozin</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-4 border-t border-border pt-6">
            <h3 className="font-semibold text-foreground">Harga</h3>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="harga_beli">Harga Beli (Rp)</Label>
                <Input
                  id="harga_beli"
                  name="harga_beli"
                  type="number"
                  value={formData.harga_beli}
                  onChange={handleChange}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="harga_jual">Harga Jual (Rp) *</Label>
                <Input
                  id="harga_jual"
                  name="harga_jual"
                  type="number"
                  value={formData.harga_jual}
                  onChange={handleChange}
                  placeholder="0"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="harga_grosir">Harga Grosir (Rp)</Label>
                <Input
                  id="harga_grosir"
                  name="harga_grosir"
                  type="number"
                  value={formData.harga_grosir}
                  onChange={handleChange}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Stock */}
          <div className="space-y-4 border-t border-border pt-6">
            <h3 className="font-semibold text-foreground">Stok</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="stok">Stok Saat Ini (qty) *</Label>
                <Input
                  id="stok"
                  name="stok"
                  type="number"
                  value={formData.stok}
                  onChange={handleChange}
                  placeholder="0"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minimal_stok">Minimal Stok (qty)</Label>
                <Input
                  id="minimal_stok"
                  name="minimal_stok"
                  type="number"
                  value={formData.minimal_stok}
                  onChange={handleChange}
                  placeholder="10"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 border-t border-border pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {isLoading ? 'Menyimpan...' : product ? 'Perbarui' : 'Simpan'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
