export default async function handler(req, res) {
  // Only allow POST requests from the chat interface.
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed. Please use POST.',
    })
  }

  try {
    // Check that the API key is available on the server.
    const apiKey = process.env.OPENROUTER_API_KEY

    if (!apiKey) {
      return res.status(500).json({
        error: 'The AI service is not configured. Please check the server API key.',
      })
    }

    const { messages } = req.body || {}

    // Validate the conversation sent by the frontend.
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Please provide a message.',
      })
    }

    // Accept only normal text messages and limit conversation size.
    const conversation = messages
      .filter(
        (item) =>
          item &&
          ['user', 'assistant'].includes(item.role) &&
          typeof item.content === 'string' &&
          item.content.trim().length > 0
      )
      .slice(-12)
      .map((item) => ({
        role: item.role,
        content: item.content.trim().slice(0, 2000),
      }))

    if (
      conversation.length === 0 ||
      conversation[conversation.length - 1].role !== 'user'
    ) {
      return res.status(400).json({
        error: 'Your latest message is missing.',
      })
    }

    // These instructions define Blueprint AI's role and its mall knowledge.
    const systemPrompt = `
You are Blueprint AI, the indoor navigation assistant for the
Blueprint Shopping Mall demonstration project.

Your job is to help visitors find shops and facilities inside the mall.

The mall has two floors:

GROUND FLOOR:
- Fashion Boutique
- Electronics Store
- Supermarket
- Information Desk
- Restrooms
- Main Entrance

FIRST FLOOR:
- Food Court
- Cinema
- Bookstore
- Kids Zone
- Restrooms

NAVIGATION:
- The two floors are connected by a central escalator.
- The 2D navigation system calculates the shortest route through corridors.
- Visitors can select their starting point and destination on the
  2D Navigation page.

RULES:
1. Answer clearly, politely and briefly.
2. Always mention the correct floor for a destination.
3. If someone asks where to find food, direct them to the Food Court
   on the First Floor.
4. If someone asks where to buy groceries, direct them to the
   Supermarket on the Ground Floor.
5. If someone asks for entertainment, mention the Cinema on the
   First Floor.
6. If someone asks for books, direct them to the Bookstore on the
   First Floor.
7. If someone asks for clothing, direct them to the Fashion Boutique
   on the Ground Floor.
8. If someone asks for electronics, direct them to the Electronics
   Store on the Ground Floor.
9. If someone asks for restrooms, ask which floor they are on if
   necessary. There are restrooms on both floors.
10. Never invent shops, rooms, facilities, elevators or locations
    that are not listed above.
11. If you do not know a location, say so honestly.
12. Do not claim to know the visitor's current physical location.
13. Do not invent exact walking distances or travel times.
14. You can explain how to use Blueprint's 2D navigation page to
    calculate a route.
15. Remember that you are an indoor building assistant, not a
    general-purpose chatbot.
`

    // Send the conversation to OpenRouter.
    const aiResponse = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'X-OpenRouter-Title': 'Blueprint',
        },
        body: JSON.stringify({
          model: 'openrouter/free',
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            ...conversation,
          ],
        }),
      }
    )

    const data = await aiResponse.json()

    // Handle errors returned by OpenRouter.
    if (!aiResponse.ok || data.error) {
      console.error('OpenRouter error:', data.error || aiResponse.status)

      return res.status(aiResponse.status || 502).json({
        error:
          data.error?.message ||
          'The AI service could not process your request.',
      })
    }

    const answer = data.choices?.[0]?.message?.content

    if (!answer || typeof answer !== 'string') {
      return res.status(502).json({
        error: 'The AI returned an empty response. Please try again.',
      })
    }

    // Return the AI's answer to the React application.
    return res.status(200).json({
      reply: answer.trim(),
    })
  } catch (error) {
    console.error('Blueprint AI error:', error)

    return res.status(500).json({
      error: 'Something went wrong while contacting Blueprint AI.',
    })
  }
}