import './shop.css'

import { lazy, Suspense } from 'react'
import { Frame, Empty } from './ui'

const Collections = lazy(() => import('./Collections'))
const ProductPage = lazy(() => import('./ProductPage'))
const Planner = lazy(() => import('./Planner'))
const Selection = lazy(() => import('./RequestPages').then((m) => ({ default: m.SelectionPage })))
const Quote = lazy(() => import('./RequestPages').then((m) => ({ default: m.QuotePage })))
const About = lazy(() => import('./RequestPages').then((m) => ({ default: m.AboutPage })))
const Contact = lazy(() => import('./RequestPages').then((m) => ({ default: m.ContactPage })))
export default function Customer({ url }: { url: URL }) {
  const [, route, leaf, extra] = url.pathname.split('/')
  const screen =
    route === 'collections' && !extra ? (
      <Collections url={url} />
    ) : route === 'products' && leaf && !extra ? (
      <ProductPage slug={leaf} url={url} />
    ) : !leaf && route === 'studio' ? (
      <ProductPage studio url={url} />
    ) : !leaf && route === 'planner' ? (
      <Planner key={url.search} url={url} />
    ) : !leaf && route === 'selection' ? (
      <Selection />
    ) : !leaf && route === 'quote' ? (
      <Quote />
    ) : !leaf && route === 'about' ? (
      <About />
    ) : !leaf && route === 'contact' ? (
      <Contact key={url.search} url={url} />
    ) : (
      <div className="page">
        <Empty title="Page unavailable" text="Return to the collections to continue exploring." />
      </div>
    )
  return (
    <Frame>
      <Suspense
        fallback={
          <p className="loading-inline" role="status">
            Opening showroom…
          </p>
        }
      >
        {screen}
      </Suspense>
    </Frame>
  )
}
