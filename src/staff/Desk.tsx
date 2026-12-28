import '../shop/shop.css'

import { useState } from 'react'
import {
  ArrowUpRight,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  RotateCcw,
} from 'lucide-react'
import { activeProducts, date, enquiryStages, offerRevision } from '../shop/model'
import { go, Link } from '../shop/router'
import { reset, useShop } from '../shop/store'
import { Actions, Art, Frame, Heading, Modal } from '../shop/ui'
import CatalogueDesk from './CatalogueDesk'
import { EnquiriesDesk, QuotationsDesk } from './RecordsDesk'

const paths = [
  ['/demo', 'Overview', LayoutDashboard],
  ['/demo/catalogue', 'Catalogue', Package],
  ['/demo/enquiries', 'Enquiries', MessageSquare],
  ['/demo/quotations', 'Quotations', FileText],
] as const
function Overview() {
  const { db } = useShop()
  const products = activeProducts(db.products)
  const available = products.filter((p) => p.available).length
  const open = db.enquiries.filter((e) => enquiryStages.indexOf(e.status) < 4).length
  const pending = db.offers.filter((offer) =>
    ['Draft', 'Prepared', 'Shared'].includes(offerRevision(offer).status),
  ).length
  const cards = [
    ['Catalogue', products.length, '/demo/catalogue'],
    ['Available', available, '/demo/catalogue?stock=available'],
    ['Unavailable', products.length - available, '/demo/catalogue?stock=unavailable'],
    ['Open enquiries', open, '/demo/enquiries'],
    ['Pending quotations', pending, '/demo/quotations?view=pending'],
  ] as const
  const recent = [...products].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 6)
  return (
    <>
      <Heading
        title="Showroom desk"
        eyebrow="Operations overview"
        text="Review stock, open enquiries and pending offers."
      />
      <div className="desk-metrics">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href}>
            <span>
              {label} <ArrowUpRight size={17} />
            </span>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>
      <section className="recent">
        <h2>Recently updated</h2>
        <div className="desk-rows">
          {recent.map((p) => (
            <Link className="desk-row product-desk-row" href={'/demo/catalogue?record=' + p.id} key={p.id}>
              <Art product={p} />
              <div>
                <h2>{p.name}</h2>
                <p>{p.sku}</p>
              </div>
              <span className="desk-date">{date(p.updated)}</span>
              <span className="status-pill">{p.available ? 'Available' : 'Unavailable'}</span>
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
        {!recent.length && (
          <Link className="button outline" href="/demo/catalogue?record=new">
            Add product
          </Link>
        )}
      </section>
    </>
  )
}
export default function Desk({ url, onSignOut }: { url: URL; onSignOut: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const [status, setStatus] = useState('')
  const record = url.searchParams.get('record')
  const path = url.pathname.replace(/\/$/, '')
  return (
    <Frame staff>
      <div className="desk">
        <aside className="desk-rail">
          <div className="desk-rail-inner">
            <h2>Workspace</h2>
            <nav aria-label="Staff sections">
              {paths.map(([href, label, Icon]) => (
                <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
            <div className="staff-rail-actions">
              <button onClick={() => setConfirm(true)}>
                <RotateCcw size={16} aria-hidden="true" /> Reset sample data
              </button>
              <button onClick={onSignOut}>
                <LogOut size={16} aria-hidden="true" /> Sign out
              </button>
            </div>
          </div>
        </aside>
        <div className="desk-body">
          <p className="desk-banner">Demo · Sample records · Saved in this browser</p>
          {status && (
            <p className="notice" role="status">
              {status}
            </p>
          )}
          {path === '/demo/catalogue' ? (
            <CatalogueDesk key={url.search} url={url} />
          ) : path === '/demo/enquiries' ? (
            <EnquiriesDesk key={record ?? 'list'} url={url} />
          ) : path === '/demo/quotations' ? (
            <QuotationsDesk key={url.search} url={url} />
          ) : (
            <Overview />
          )}
        </div>
      </div>
      {confirm && (
        <Modal label="Reset showroom sample data" close={() => setConfirm(false)}>
          <h2>Reset sample data?</h2>
          <p>
            This browser’s catalogue edits, saved pieces, layouts, enquiries and quotations will be replaced
            with the sample records.
          </p>
          <Actions>
            <button
              className="button"
              onClick={() => {
                const saved = reset()
                setStatus(saved ? 'Sample records restored.' : 'Sample records restored for this session.')
                setConfirm(false)
                go('/demo')
              }}
            >
              Reset sample records
            </button>
            <button className="button outline" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </Actions>
        </Modal>
      )}
    </Frame>
  )
}
