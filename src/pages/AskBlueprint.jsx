import { useState } from 'react'
import {
  Bot,
  Send,
  MessageSquare,
  MapPin,
  Sparkles,
  Trash2,
} from 'lucide-react'

function AskBlueprint() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])

  // Questions visitors can use to get started
  const suggestedQuestions = [
    'Where can I find a washroom?',
    'Where is a particular room located?',
    'Which floor has the reception?',
    'Where can I find the nearest elevator?',
  ]

  // Put a suggested question into the message box
  function handleSuggestion(question) {
    setMessage(question)
  }

  // Handle sending a message
  function handleSend(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()

    // Do not send an empty message
    if (!trimmedMessage) return

    // Save the visitor's message in the chat
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: Date.now(),
        text: trimmedMessage,
      },
    ])

    setMessage('')
  }

  // Clear the current conversation
  function handleClearChat() {
    setMessages([])
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Page heading */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-[var(--primary)] mb-2">
            <Sparkles size={18} />
            <span className="text-sm font-semibold">BLUEPRINT ASSISTANT</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold mb-3">
            Ask Blueprint
          </h1>

          <p className="text-[var(--text-secondary)] max-w-2xl">
            Need help finding your way around a building?
            Ask questions about rooms, departments, facilities and floors.
          </p>
        </div>

        {/* Main two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left column */}
          <aside className="lg:col-span-4 space-y-6">

            {/* Assistant information */}
            <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-[var(--surface-elevated)] text-[var(--primary)] flex items-center justify-center">
                  <Bot size={26} />
                </div>

                <div>
                  <h2 className="font-bold text-lg">Blueprint AI</h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Building assistant
                  </p>
                </div>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-6">
                Find useful information about a building without having
                to search through every floor manually.
              </p>
            </section>

            {/* Suggested questions */}
            <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
              <h2 className="font-semibold text-lg mb-4">
                Suggested Questions
              </h2>

              <div className="space-y-3">
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSuggestion(question)}
                    className="w-full flex items-center gap-3 text-left p-3 rounded-lg border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--surface-elevated)] transition-colors"
                  >
                    <MessageSquare
                      size={17}
                      className="text-[var(--primary)] shrink-0"
                    />

                    <span className="text-sm">{question}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Building information notice */}
            <section className="bg-[var(--surface-elevated)] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={18} className="text-[var(--primary)]" />
                <h2 className="font-semibold">Building Information</h2>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-6">
                Building information will appear here when a visitor
                selects a building from the Explore page.
              </p>
            </section>
          </aside>

          {/* Right column: Chat interface */}
          <section className="lg:col-span-8 bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col min-h-[600px]">

            {/* Chat header */}
            <div className="p-5 border-b border-[var(--border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--primary)]">
                  <Bot size={22} />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Blueprint Assistant
                  </h2>

                  <p className="text-xs text-[var(--text-secondary)]">
                    AI connection pending
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearChat}
                disabled={messages.length === 0}
                className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] disabled:opacity-40"
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {/* Conversation area */}
            <div className="flex-1 p-5 overflow-y-auto space-y-5">

              {messages.length === 0 ? (
                // Show this when the visitor has not sent a message
                <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-center px-4">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--surface-elevated)] text-[var(--primary)] flex items-center justify-center mb-5">
                    <Bot size={34} />
                  </div>

                  <h3 className="text-xl font-semibold mb-2">
                    How can I help you?
                  </h3>

                  <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-6">
                    Ask a question about a building or choose one of
                    the suggested questions to get started.
                  </p>
                </div>
              ) : (
                messages.map((item) => (
                  <div key={item.id} className="space-y-4">
                    {/* Visitor's message */}
                    <div className="flex justify-end">
                      <div className="max-w-[85%] bg-[var(--primary)] text-white rounded-xl rounded-br-sm px-4 py-3">
                        <p className="text-sm">{item.text}</p>
                      </div>
                    </div>

                    {/* Honest notice while the AI service is not connected */}
                    <div className="flex gap-3 items-start">
                      <div className="w-9 h-9 shrink-0 rounded-full bg-[var(--surface-elevated)] text-[var(--primary)] flex items-center justify-center">
                        <Bot size={20} />
                      </div>

                      <div className="max-w-[85%] bg-[var(--surface-elevated)] rounded-xl rounded-tl-sm px-4 py-3">
                        <p className="text-sm font-medium mb-1">
                          Blueprint Assistant
                        </p>

                        <p className="text-sm text-[var(--text-secondary)] leading-6">
                          Your message has been added. The AI service
                          will be connected later, so I cannot provide
                          building-specific answers yet.
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Message input */}
            <form
              onSubmit={handleSend}
              className="p-4 border-t border-[var(--border)] bg-[var(--surface-elevated)]"
            >
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Ask about a room, floor or facility..."
                  className="flex-1 min-w-0 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-4 py-3 text-sm outline-none focus:border-[var(--primary)]"
                />

                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[var(--primary)] text-white hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  <Send size={17} />
                  <span className="hidden sm:inline text-sm font-semibold">
                    Send
                  </span>
                </button>
              </div>

              <p className="text-xs text-[var(--text-secondary)] mt-3">
                AI-powered building assistance will be available
                after the AI service is connected.
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  )
}

export default AskBlueprint