import { useState } from 'react'
import {
  Bot,
  Send,
  MessageSquare,
  MapPin,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function AskBlueprint() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])

  // Questions users can select to get started
  const suggestedQuestions = [
    'Where can I find the washrooms?',
    'How do I get to the reception?',
    'Where are the elevators?',
    'How can I find a specific room?',
  ]

  // Add the user's message to the chat
  function handleSendMessage(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage) return

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: Date.now(),
        text: trimmedMessage,
      },
    ])

    setMessage('')
  }

  // Put a suggested question into the message input
  function handleSuggestedQuestion(question) {
    setMessage(question)
  }

  // Clear the current conversation
  function handleClearChat() {
    setMessages([])
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* Shared website navbar */}
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--primary)]">
            <Sparkles size={17} />
            <span>BLUEPRINT ASSISTANT</span>
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Ask Blueprint AI
          </h1>

          <p className="mt-3 max-w-2xl text-[var(--text-secondary)]">
            Get help finding rooms, facilities and locations inside a building.
          </p>
        </div>

        {/* Main two-column layout */}
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.5fr]">

          {/* Left information panel */}
          <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--surface-elevated)] text-[var(--primary)]">
              <Bot size={30} />
            </div>

            <h2 className="text-xl font-semibold">
              Your building assistant
            </h2>

            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              Blueprint AI is designed to help visitors understand building
              layouts and find their destinations more easily.
            </p>

            <div className="mt-7 border-t border-[var(--border)] pt-6">
              <h3 className="mb-4 flex items-center gap-2 font-semibold">
                <MessageSquare size={18} className="text-[var(--primary)]" />
                Try asking
              </h3>

              <div className="space-y-3">
                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleSuggestedQuestion(question)}
                    className="w-full rounded-xl border border-[var(--border)] p-3 text-left text-sm transition hover:border-[var(--primary)] hover:bg-[var(--surface-elevated)]"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 rounded-xl bg-[var(--surface-elevated)] p-4">
              <div className="flex items-center gap-2 font-medium">
                <MapPin size={18} className="text-[var(--primary)]" />
                Building information
              </div>

              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Building information will become available here once the
                building database is connected.
              </p>
            </div>
          </aside>

          {/* Right chat panel */}
          <section className="flex min-h-[620px] flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">

            {/* Chat header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--primary)]">
                  <Bot size={24} />
                </div>

                <div>
                  <h2 className="font-semibold">Blueprint Assistant</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    AI assistance
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearChat}
                disabled={messages.length === 0}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={17} />
                <span className="hidden sm:inline">Clear chat</span>
              </button>
            </div>

            {/* Conversation area */}
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">

              {messages.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--primary)]">
                    <Bot size={34} />
                  </div>

                  <h3 className="text-lg font-semibold">
                    How can I help you?
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--text-secondary)]">
                    Ask a question about finding your way around a building.
                    Select one of the suggested questions or type your own.
                  </p>
                </div>
              ) : (
                messages.map((chatMessage) => (
                  <div
                    key={chatMessage.id}
                    className="flex justify-end gap-3"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[var(--primary)] px-4 py-3 text-sm text-white">
                      {chatMessage.text}
                    </div>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-elevated)]">
                      <User size={18} />
                    </div>
                  </div>
                ))
              )}

            </div>

            {/* AI connection notice */}
            <div className="mx-5 mb-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
              <p className="text-xs leading-5 text-[var(--text-secondary)]">
                The AI service is not connected yet. Your messages are
                currently displayed in this chat only; Blueprint cannot
                provide automated answers at this stage.
              </p>
            </div>

            {/* Message input */}
            <form
              onSubmit={handleSendMessage}
              className="flex items-end gap-3 border-t border-[var(--border)] p-4"
            >
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    handleSendMessage(event)
                  }
                }}
                rows={2}
                placeholder="Type your question here..."
                className="max-h-32 min-h-12 flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-[var(--primary)]"
              />

              <button
                type="submit"
                disabled={!message.trim()}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={19} />
              </button>
            </form>
          </section>
        </div>

        {/* Link to the navigation page */}
        <div className="mt-8 text-center">
          <Link
            to="/2d-navigation"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-5 py-3 text-sm font-medium transition hover:bg-[var(--surface-elevated)]"
          >
            Explore 2D Navigation
          </Link>
        </div>
      </main>

      {/* Shared website footer */}
      <Footer />
    </div>
  )
}

export default AskBlueprint