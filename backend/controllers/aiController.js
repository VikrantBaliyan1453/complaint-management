const Complaint = require('../models/Complaint');

const analyzeComplaint = async (req, res, next) => {
  try {
    const { complaintId, title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'title, description and category are required'
      });
    }

    const prompt = `You are an AI assistant for a government complaint management system in India.

Analyze the following complaint and respond ONLY in this exact JSON format (no extra text, no markdown, no backticks):
{
  "priority": "High",
  "department": "Water Supply Department",
  "summary": "Brief 2-3 sentence summary here.",
  "autoResponse": "Dear Complainant, your message here."
}

Complaint Details:
Title: ${title}
Category: ${category}
Description: ${description}

Rules:
- priority must be exactly: High, Medium, or Low
- department: relevant government dept name
- summary: 2-3 sentences
- autoResponse: start with "Dear Complainant,"`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:5000',
        'X-Title': 'Smart Complaint System'
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1024,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      console.error('OpenRouter Error:', errData);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const aiData = await response.json();
    console.log('OpenRouter Response:', JSON.stringify(aiData, null, 2));

    const rawText = aiData.choices?.[0]?.message?.content?.trim() || '';
    console.log('Raw AI Text:', rawText);

    let analysis;
    try {
      // Remove markdown backticks if present
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      analysis = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned);
    } catch (parseErr) {
      console.error('JSON Parse Error:', parseErr);
      // Fallback response
      analysis = {
        priority: 'Medium',
        department: 'Municipal Corporation',
        summary: 'Complaint received and logged for review by concerned department.',
        autoResponse: 'Dear Complainant, Thank you for submitting your complaint. Our team will review it and take necessary action within 3-5 working days. We apologize for any inconvenience caused.'
      };
    }

    // Save to DB if complaintId provided
    if (complaintId) {
      await Complaint.findByIdAndUpdate(complaintId, { aiAnalysis: analysis });
    }

    res.status(200).json({ success: true, analysis });

  } catch (error) {
    console.error('AI Controller Error:', error.message);
    next(error);
  }
};

module.exports = { analyzeComplaint };