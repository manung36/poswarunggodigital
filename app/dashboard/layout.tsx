import React from "react"
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/sidebar'
import { MobileNav } from '@/components/layout/mobile-nav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/auth/login')
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden border-r border-border bg-sidebar md:block md:w-64">
        <Sidebar user={user} />
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b border-border bg-card px-4 py-3 md:px-6 md:py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-foreground md:text-2xl">
              Warung Go Digital
            </h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Kasir: {user.email}</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto pb-20 md:pb-0">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <MobileNav user={user} />
      </div>
    </div>
  )
}
