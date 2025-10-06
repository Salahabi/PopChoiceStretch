async function getChatCompletion(text, query, chatMessages) {
  // To be able to handle the top 3 matches, we need to add them to the chat messages
  chatMessages.push({
    role: 'user',
    content: `Context: ${text} Question: ${query}`
  });


  const apiKey = import.meta.env.VITE_DEEPSPEED_API_KEY;
  const url = 'https://api.deepseek.com/v1/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "deepseek-chat", // Model name
      messages: chatMessages,
      temperature: 0.25, // Controls randomness (0-1)
      max_tokens: 1000, // Maximum length of response
      top_p: 0.9, // Nucleus sampling parameter
      frequency_penalty: 0.5, // Penalize frequent tokens
      presence_penalty: 0 // Penalize new tokens
    })
  });

  const data = await response.json();
  console.log(data.choices[0].message.content);
  chatMessages.push(data.choices[0].message);
  return data.choices[0].message.content;
}

export default getChatCompletion;