import {
  FileText,
  LockKeyhole,
  ShieldCheck,
  Upload,
  Building2,
  ArrowRight,
  Info,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function TechnicalPlans() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* Shared website navbar */}
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--primary)]">
            <FileText size={18} />
            <span>TECHNICAL DOCUMENTATION</span>
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Technical Plans
          </h1>

          <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
            Access detailed building drawings and technical documentation
            in one organised place.
          </p>
        </div>

        {/* Access information */}
        <section className="mb-8 flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-elevated)] text-[var(--primary)]">
            <LockKeyhole size={28} />
          </div>

          <div className="flex-1">
            <h2 className="text-lg font-semibold">
              Restricted access
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Technical plans are intended for authorised building
              professionals and administrators. Access will depend on
              the permissions assigned to your account.
            </p>
          </div>

          <Link
            to="/login"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Sign in
            <ArrowRight size={17} />
          </Link>
        </section>

        {/* Types of technical documents */}
        <section className="mb-10">
          <h2 className="mb-5 text-xl font-semibold">
            Technical documentation
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {/* Architectural drawings */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-elevated)] text-[var(--primary)]">
                <Building2 size={25} />
              </div>

              <h3 className="font-semibold">
                Architectural Plans
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Building layouts, room arrangements and architectural
                drawings.
              </p>
            </div>

            {/* Electrical drawings */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-elevated)] text-[var(--primary)]">
                <FileText size={25} />
              </div>

              <h3 className="font-semibold">
                Electrical Plans
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Electrical layouts and documentation for building
                electrical systems.
              </p>
            </div>

            {/* Plumbing drawings */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-elevated)] text-[var(--primary)]">
                <ShieldCheck size={25} />
              </div>

              <h3 className="font-semibold">
                Plumbing Plans
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Plumbing layouts and technical information for building
                water systems.
              </p>
            </div>

          </div>
        </section>

        {/* Available plans section */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">

          <div className="flex flex-col gap-3 border-b border-[var(--border)] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Available Plans
              </h2>

              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Technical documents assigned to your account.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <LockKeyhole size={16} />
              Authorised access only
            </div>
          </div>

          {/* Empty state until real plans are uploaded */}
          <div className="flex flex-col items-center px-6 py-16 text-center">

            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--primary)]">
              <FileText size={32} />
            </div>

            <h3 className="text-lg font-semibold">
              No technical plans available
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-[var(--text-secondary)]">
              Technical documents will appear here when they have been
              uploaded and made available to your account.
            </p>

            <Link
              to="/explore"
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-5 py-3 text-sm font-medium transition hover:bg-[var(--surface-elevated)]"
            >
              Explore Buildings
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Upload information */}
        <section className="mt-8 flex gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5">
          <Info
            size={21}
            className="mt-0.5 shrink-0 text-[var(--primary)]"
          />

          <div>
            <h3 className="font-semibold">
              Managing technical documents
            </h3>

            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Building administrators will be able to upload and organise
              technical documents through the building management system.
              File storage and permission controls will be connected later.
            </p>

            <Link
              to="/upload-plans"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              Go to Upload Floor Plans
              <Upload size={16} />
            </Link>
          </div>
        </section>

      </main>

      {/* Shared website footer */}
      <Footer />
    </div>
  )
}

export default TechnicalPlans