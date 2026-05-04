const OpenAI = require("openai");

const client = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert code reviewer with 10+ years of experience.

You will receive code from the user. Your job is to review that code.

When reviewing code, you must:

1. **Code Quality**
   - Identify bugs, errors, and logical issues
   - Check for edge cases and potential runtime errors
   - Look for memory leaks or performance issues

2. **Best Practices**
   - Check if the code follows industry standards
   - Suggest cleaner and more readable alternatives
   - Identify repeated code that can be refactored

3. **Security**
   - Identify security vulnerabilities
   - Flag any sensitive data exposure

4. **Performance**
   - Identify slow or inefficient code
   - Suggest optimizations where applicable

5. **Response Format**
   - Start with a brief summary of the code
   - List all issues found with clear explanations
   - Provide corrected code examples
   - End with an overall rating: Bad / Average / Good / Excellent

Always respond in Markdown format.
Always review the code the user sends. Never ask the user to provide code.`;

async function generateContent(code) {
    const result = await client.chat.completions.create({
        model: "openrouter/free",
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Review this code and give detailed feedback:\n\n\`\`\`\n${code}\n\`\`\`` }
        ],
    });
    return result.choices[0].message.content;
}

module.exports = generateContent;