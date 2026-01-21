import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LogOut } from 'lucide-react'

export default async function SettingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Fetch settings
  const { data: settings = [] } = await supabase
    .from('settings')
    .select('*')

  const settingsMap = settings.reduce(
    (acc, s) => {
      acc[s.nama_setting] = s.value
      return acc
    },
    {} as Record<string, string>
  )

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">Pengaturan</h1>
        <p className="mt-1 text-muted-foreground">Kelola pengaturan warung dan akun Anda</p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Profil Anda</CardTitle>
          <CardDescription>Informasi akun login Anda</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={user.email || ''} disabled className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>User ID</Label>
              <Input value={user.id} disabled className="bg-muted text-xs font-mono" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Member Sejak</Label>
            <Input
              value={new Date(user.created_at || '').toLocaleDateString('id-ID')}
              disabled
              className="bg-muted"
            />
          </div>
        </CardContent>
      </Card>

      {/* Store Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informasi Warung</CardTitle>
          <CardDescription>Detail toko Anda</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nama Warung</Label>
            <Input value={settingsMap['nama_warung'] || 'Warung Go Digital'} disabled className="bg-muted" />
          </div>
          <div className="space-y-2">
            <Label>Alamat</Label>
            <Input value={settingsMap['alamat_warung'] || ''} disabled className="bg-muted" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>No. Telepon</Label>
              <Input value={settingsMap['telp_warung'] || ''} disabled className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>Mata Uang</Label>
              <Input value={settingsMap['mata_uang'] || 'Rp'} disabled className="bg-muted" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Hubungi admin untuk mengubah informasi warung Anda
          </p>
        </CardContent>
      </Card>

      {/* System Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pengaturan Sistem</CardTitle>
          <CardDescription>Konfigurasi aplikasi POS</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Format Tanggal</Label>
              <Input value={settingsMap['format_tanggal'] || 'dd/MM/yyyy'} disabled className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>Format Jam</Label>
              <Input value={settingsMap['format_jam'] || 'HH:mm:ss'} disabled className="bg-muted" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>PPN</Label>
            <div className="flex gap-2">
              <Input
                value={settingsMap['ppn_aktif'] === 'true' ? 'Aktif' : 'Tidak Aktif'}
                disabled
                className="bg-muted flex-1"
              />
              <Input
                value={settingsMap['ppn_persentase'] || '10'}
                disabled
                className="bg-muted w-24"
              />
              <span className="flex items-center text-muted-foreground">%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Keamanan</CardTitle>
          <CardDescription>Kelola keamanan akun Anda</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full bg-transparent">
            Ubah Password
          </Button>
          <Button variant="outline" className="w-full bg-transparent">
            Sesi Aktif
          </Button>
        </CardContent>
      </Card>

      {/* About Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tentang Aplikasi</CardTitle>
          <CardDescription>Informasi aplikasi Warung Go Digital</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Versi Aplikasi</p>
              <p className="text-lg font-semibold text-foreground">1.0.0</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Status</p>
              <p className="text-lg font-semibold text-green-600">Online</p>
            </div>
          </div>
          <div className="pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground mb-4">
              Warung Go Digital adalah sistem POS modern yang dirancang untuk memudahkan pengelolaan transaksi, 
              inventory, dan laporan penjualan warung Anda.
            </p>
            <Button variant="outline" className="w-full bg-transparent">
              Cek Update
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
