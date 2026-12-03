import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Compass,
  Map,
  Box,
  Bot,
  Building2,
  Route,
  Search,
  Navigation
} from 'lucide-react'

function HomePage() {
  return (
    <div className="w-full">

      {/*  HERO SECTION  */}
      <section className="bg-[var(--surface)] border-b border-[var(--border)]">

        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Hero text and buttons */}
          <div className="flex flex-col gap-6">

            {/* Small introduction badge */}
            <div className="inline-flex items-center gap-2 self-start px-3 py-2 rounded-full bg-[var(--surface-elevated)] border border-[var(--border)]">
              <Compass size={16} className="text-[var(--primary)]" />

              <span className="text-xs font-medium tracking-wide">
                INDOOR NAVIGATION PLATFORM
              </span>
            </div>

            {/* Main heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Explore Buildings with{' '}
              <span className="text-[var(--primary)]">
                Confidence
              </span>
            </h1>

            {/* Description */}
            <p className="text-base md:text-lg text-[var(--text-secondary)] leading-8 max-w-xl">
              Blueprint brings building exploration, interactive 2D floor
              plans, indoor navigation and 3D building visualization together
              in one platform.
            </p>

            {/* Main action buttons */}
            <div className="flex flex-wrap gap-4">

              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--primary)] text-white font-semibold hover:opacity-90 transition"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-elevated)] font-semibold transition"
              >
                <Building2 size={18} />
                Explore Buildings
              </Link>

            </div>

            {/* Short platform highlights */}
            <div className="grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-6 mt-4">

              <div>
                <Map size={21} className="text-[var(--primary)] mb-2" />
                <p className="font-semibold text-sm">2D Floor Plans</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Clear building layouts
                </p>
              </div>

              <div>
                <Route size={21} className="text-[var(--primary)] mb-2" />
                <p className="font-semibold text-sm">Indoor Routes</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Find your destination
                </p>
              </div>

              <div>
                <Box size={21} className="text-[var(--primary)] mb-2" />
                <p className="font-semibold text-sm">3D Explorer</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Explore in 3D
                </p>
              </div>

            </div>
          </div>

          {/* Hero image */}
          <div className="relative">

            <div className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-elevated)] shadow-lg">

              <img
                src="https://lh3.googleusercontent.com/aida/ALJJyrB_57jB-5S2lERX58szzWKthIsIzVcSDGyutzDwUALYXZ4DcuOG3nh6_7kYVVqtaBIWBTgA0aYjmkqhPAG6mvr_alTeRIXm6yLrHAYP58Tj3k9k7Ri5X4rdSGDORc545d0j4R13ENLfu-uLzQClHvkQ1d_yJMFrxEniskvS5t6pc0UNRZQkATTQTY52Z6_QQ2Dw9tB3qjWgoRLHR6oXQ6BOEkizxrp67nyzU1PVrPR4CUtFzCv9Ob-IKAsf6KK-RQ"
                alt="Modern building architectural visualization"
                className="w-full h-72 md:h-96 object-cover"
              />

            </div>

            {/* Small image caption */}
            <div className="absolute bottom-4 left-4 bg-black/75 text-white px-4 py-3 rounded-lg">
              <p className="text-xs text-white/70">
                BLUEPRINT PLATFORM
              </p>
              <p className="font-semibold text-sm">
                Building exploration made easier
              </p>
            </div>

          </div>

        </div>
      </section>


      {/*  CORE CAPABILITIES */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="max-w-2xl mb-12">

          <p className="text-sm font-semibold text-[var(--primary)] mb-3">
            WHAT BLUEPRINT OFFERS
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Built for Every Role Inside the Building
          </h2>

          <p className="text-[var(--text-secondary)] leading-7">
            Whether you are a visitor looking for a room or a building
            administrator managing floor plans, Blueprint makes building
            information easier to access.
          </p>

        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Indoor navigation card */}
          <article className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 hover:-translate-y-1 transition-transform">

            <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] mb-5">
              <Navigation size={25} />
            </div>

            <h3 className="font-semibold text-lg mb-3">
              Indoor Navigation
            </h3>

            <p className="text-sm text-[var(--text-secondary)] leading-6">
              Find rooms, entrances, elevators and other facilities using
              guided indoor routes.
            </p>

          </article>

          {/* 2D floor plans card */}
          <article className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 hover:-translate-y-1 transition-transform">

            <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] mb-5">
              <Map size={25} />
            </div>

            <h3 className="font-semibold text-lg mb-3">
              2D Floor Plans
            </h3>

            <p className="text-sm text-[var(--text-secondary)] leading-6">
              View building layouts with searchable rooms, corridors
              and facility locations.
            </p>

          </article>

          {/* 3D exploration card */}
          <article className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 hover:-translate-y-1 transition-transform">

            <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] mb-5">
              <Box size={25} />
            </div>

            <h3 className="font-semibold text-lg mb-3">
              3D Exploration
            </h3>

            <p className="text-sm text-[var(--text-secondary)] leading-6">
              Explore interactive building models and understand
              how different floors are arranged.
            </p>

          </article>

          {/* AI assistant card */}
          <article className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 hover:-translate-y-1 transition-transform">

            <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] mb-5">
              <Bot size={25} />
            </div>

            <h3 className="font-semibold text-lg mb-3">
              Ask Blueprint AI
            </h3>

            <p className="text-sm text-[var(--text-secondary)] leading-6">
              Ask questions about building locations and get helpful
              information about finding your destination.
            </p>

          </article>

        </div>
      </section>


      {/* HOW BLUEPRINT WORKS */}
      <section className="bg-[var(--surface-elevated)] border-y border-[var(--border)]">

        <div className="max-w-7xl mx-auto px-6 py-20">

          <div className="mb-12">

            <p className="text-sm font-semibold text-[var(--primary)] mb-3">
              SIMPLE TO USE
            </p>

            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How Blueprint Works
            </h2>

            <p className="text-[var(--text-secondary)] leading-7 max-w-2xl">
              Finding your way around a building is simple.
              Follow these three steps to reach your destination.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Step one */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-7">

              <p className="text-sm font-semibold text-[var(--primary)] mb-4">
                STEP 01
              </p>

              <h3 className="font-semibold text-xl mb-3">
                Select a Building and Floor
              </h3>

              <p className="text-sm text-[var(--text-secondary)] leading-6">
                Browse available buildings and select the floor you
                want to explore.
              </p>

            </div>

            {/* Step two */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-7">

              <p className="text-sm font-semibold text-[var(--primary)] mb-4">
                STEP 02
              </p>

              <h3 className="font-semibold text-xl mb-3">
                Search for a Room or Facility
              </h3>

              <p className="text-sm text-[var(--text-secondary)] leading-6">
                Search for a room number, department, elevator,
                washroom or other destination.
              </p>

            </div>

            {/* Step three */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-7">

              <p className="text-sm font-semibold text-[var(--primary)] mb-4">
                STEP 03
              </p>

              <h3 className="font-semibold text-xl mb-3">
                Follow Your Route
              </h3>

              <p className="text-sm text-[var(--text-secondary)] leading-6">
                View your suggested route on the floor plan and
                follow it to your destination.
              </p>

            </div>

          </div>
        </div>
      </section>


      {/*  FINAL CALL TO ACTION  */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">

          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Ready to Explore?
            </h2>

            <p className="text-[var(--text-secondary)] leading-7">
              Get started with Blueprint and discover a simpler
              way to explore indoor spaces.
            </p>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--primary)] text-white font-semibold hover:opacity-90 transition shrink-0"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>

        </div>
      </section>

    </div>
  )
}

export default HomePage