import './styles/fonts.css'
import './styles/tokens.css'
import './styles/global.css'
import { content } from './content/es-MX'
import { Capabilities } from './components/Capabilities'
import { CarryStrip } from './components/CarryStrip'
import { Clients } from './components/Clients'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Pilot } from './components/Pilot'
import { Sprite } from './components/svg/Sprite'

export function App() {
  return (
    <>
      <a className="skip" href="#contenido">
        {content.skipLink}
      </a>
      <Sprite />
      <Header />
      <main id="contenido">
        <Hero />
        <CarryStrip />
        <Capabilities />
        <Clients />
        <Pilot />
      </main>
      <Footer />
    </>
  )
}
