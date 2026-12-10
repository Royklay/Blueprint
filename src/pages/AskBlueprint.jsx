import { useEffect, useRef, useState } from 'react'
import {
  Bot,
  Send,
  MessageSquare,
  MapPin,
  Sparkles,
  Trash2,
  User,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function AskBlueprint() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const conversationRef = useRef(null)

  // Questions users can select to get started.
  const suggestedQuestions = [
    'Where can I find the washrooms?',
    'Where can I get something to eat?',
    'Where is the cinema?',
    'Where can I buy electronics?',
  ]

  // Automatically scroll to the latest conversation message.
  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop =
        conversationRef.current.scrollHeight
    }
  }, [messages, loading, error])

  // Send the conversation to the secure backend.
  async function handleSendMessage(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage || loading) return

    const updatedMessages = [
      ...messages,
      {
        id: Date.now(),
        role: 'user',
        text: trimmedMessage,
      },
    ]

    // Display the user's message immediately.
    setMessages(updatedMessages)
    setMessage('')
    setLoading(true)
    setError('')

    try {
      // Only send the conversation text and roles to the backend.
      const conversation = updatedMessages.map((chatMessage) => ({
        role: chatMessage.role,
        content: chatMessage.text,
      }))

      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: conversation,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to get an AI response.')
      }

      if (!data.reply) {
        throw new Error('Blueprint returned an empty response.')
      }

      // Add the AI's answer to the conversation.
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: data.reply,
        },
      ])
    } catch (err) {
      console.error('Blueprint AI error:', err)

      setError(
        err.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Put a suggested question into the message input.
  function handleSuggestedQuestion(question) {
    setMessage(question)
  }

  // Clear the current conversation.
  function handleClearChat() {
    if (loading) return

    setMessages([])
    setError('')
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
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
            Get intelligent help finding shops, facilities and
            destinations inside Blueprint Shopping Mall.
          </p>
        </div>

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
              Ask Blueprint AI about the shopping mall. It can help
              you discover shops, facilities and their floor locations.
            </p>

            {/* Suggested questions */}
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
                    disabled={loading}
                    className="w-full rounded-xl border border-[var(--border)] p-3 text-left text-sm transition hover:border-[var(--primary)] hover:bg-[var(--surface-elevated)] disabled:opacity-50"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            {/* Building information */}
            <div className="mt-7 rounded-xl bg-[var(--surface-elevated)] p-4">
              <div className="flex items-center gap-2 font-medium">
                <MapPin size={18} className="text-[var(--primary)]" />
                Building information
              </div>

              <div className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-secondary)]">
                <p>Blueprint Shopping Mall</p>
                <p>Ground Floor: 5 destinations</p>
                <p>First Floor: 5 destinations</p>
                <p>Central escalator connects both floors.</p>
              </div>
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
                  <h2 className="font-semibold">
                    Blueprint Assistant
                  </h2>

                  <p className="text-xs text-[var(--text-secondary)]">
                    Powered by OpenRouter
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearChat}
                disabled={messages.length === 0 || loading}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={17} />
                <span className="hidden sm:inline">Clear chat</span>
              </button>
            </div>

            {/* Conversation area */}
            <div
              ref={conversationRef}
              className="flex flex-1 flex-col gap-5 overflow-y-auto p-5"
            >
              {messages.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--primary)]">
                    <Bot size={34} />
                  </div>

                  <h3 className="text-lg font-semibold">
                    How can I help you?
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--text-secondary)]">
                    Ask me about shops, food, entertainment and
                    facilities inside Blueprint Shopping Mall.
                  </p>
                </div>
              ) : (
                messages.map((chatMessage) => (
                  <div
                    key={chatMessage.id}
                    className={`flex gap-3 ${
                      chatMessage.role === 'user'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    {chatMessage.role === 'assistant' && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--primary)]">
                        <Bot size={18} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                        chatMessage.role === 'user'
                          ? 'rounded-br-sm bg-[var(--primary)] text-white'
                          : 'rounded-bl-sm bg-[var(--surface-elevated)] text-[var(--text)]'
                      }`}
                    >
                      {chatMessage.text}
                    </div>

                    {chatMessage.role === 'user' && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-elevated)]">
                        <User size={18} />
                      </div>
                    )}
                  </div>
                ))
              )}

              {/* AI loading indicator */}
              {loading && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--primary)]">
                    <Bot size={18} />
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl bg-[var(--surface-elevated)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                    <LoaderCircle size={16} className="animate-spin" />
                    Blueprint is thinking...
                  </div>
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Unable to get a response</p>
                    <p className="mt-1">{error}</p>
                  </div>
                </div>
              )}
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
                disabled={loading}
                rows={2}
                placeholder="Ask Blueprint about the mall..."
                className="max-h-32 min-h-12 flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-[var(--primary)] disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={!message.trim() || loading}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                {loading ? (
                  <LoaderCircle size={19} className="animate-spin" />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </form>
          </section>
        </div>

        {/* Navigation link */}
        <div className="mt-8 text-center">
          <Link
            to="/2d-navigation"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-5 py-3 text-sm font-medium transition hover:bg-[var(--surface-elevated)]"
          >
            Explore 2D Navigation
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default AskBlueprint