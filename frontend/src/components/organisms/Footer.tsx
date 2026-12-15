import { Brand } from '../atoms/Brand'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-body-sm text-on-surface-muted sm:flex-row">
        <div className="flex items-center gap-2">
          <Brand size="sm" />
          <span>© {new Date().getFullYear()} ViewPlus Mexico</span>
        </div>
        <span>Prices in Mexican pesos (MXN).</span>
      </div>
    </footer>
  )
}
