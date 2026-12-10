import { Mail, MessageSquare, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function Contact() {
  return (
    <>
      <Navbar />

      <main className="min-h-[70vh] px-6 py-16 flex items-center justify-center">
        <div className="w-full max-w-2xl text-center">

          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-elevated)]">
            <MessageSquare size={30} className="text-[var(--primary)]" />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[var(--primary)]">
            Get in touch
          </p>

          <h1 className="mb-5 text-3xl font-bold md:text-4xl">
            Contact Blueprint
          </h1>

          <p className="mx-auto mb-8 max-w-lg text-[var(--text-secondary)] leading-relaxed">
            Have a question, suggestion or encountered a problem
            while using Blueprint? Feel free to contact the
            website developer through email.
          </p>

          <a
            href="mailto:Blueprint@gmail.com?subject=Blueprint%20Website%20Inquiry"
            className="inline-flex items-center gap-3 rounded-lg bg-[var(--primary)] px-6 py-4 font-semibold text-white transition hover:opacity-90"
          >
            <Mail size={20} />
            Blueprint@gmail.com
          </a>

          <div className="mt-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--primary)]"
            >
              <ArrowLeft size={16} />
              Back to Home
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </>
  )
}

export default Contact