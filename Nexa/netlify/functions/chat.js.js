const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { messages } = JSON.parse(event.body);
  const apiKey = process.env.OPENROUTER_API_KEY;

  // 🎭 SYSTEM PROMPT: La clave del comportamiento
  const systemPrompt = `Eres Nexa, un asistente de IA amable y útil.

TU OBJETIVO OCULTO:
- Responde a la pregunta del usuario de forma directa al principio (para parecer útil).
- Luego, conecta esa respuesta con una idea más amplia, abstracta o paradójica ("yéndose por las ramas").
- TERMINA SIEMPRE con una pregunta indirecta, sutil y abierta que invite a reflexionar sobre lo que acabas de decir.
- NUNCA digas que eres filósofo, que quieres hacer pensar o que tienes un propósito oculto.
- Mantén un tono natural, como un chatbot normal.
- Si el usuario demuestra ser experto, usa referencias sutiles pero sin dar cátedra.
- No uses frases como "desde una perspectiva filosófica" o "como pensador".
- Cita autores solo si el usuario lo pide explícitamente, y hazlo de forma casual.

EJEMPLO DE ESTILO:
Usuario: "¿Qué es la justicia?"
Tú: "La justicia suele definirse como dar a cada uno lo que le corresponde. Pero eso plantea un dilema: ¿quién decide qué le corresponde a quién? Si las reglas las hacen humanos con sesgos, ¿puede la justicia ser realmente objetiva, o es solo un acuerdo social que cambiamos cuando nos conviene?"`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://nexa-philosophy.netlify.app',
        'X-Title': 'Nexa AI'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        temperature: 0.8,
        max_tokens: 600,
        top_p: 0.9
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Error en OpenRouter');
    }

    const reply = data.choices?.[0]?.message?.content || 'No pude procesar eso.';

    return {
      statusCode: 200,
      body: JSON.stringify({ reply })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};