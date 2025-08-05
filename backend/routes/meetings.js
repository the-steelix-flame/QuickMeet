const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// OpenRouter API call
async function callOpenRouter(meetingText) {
  const prompt = `Act as a smart meeting assistant. Given the following meeting notes:

${meetingText}

Please:
1. Summarize the meeting in 1 clear paragraph
2. Extract action items with owners and deadlines (if mentioned)

Output your response in valid JSON format:
{
  "summary": "One paragraph summary of the meeting",
  "action_items": ["Action item 1: Owner - Deadline", "Action item 2: Owner - Deadline"]
}

If no specific owners or deadlines are mentioned, still extract the action items but note them as "TBD" for owner/deadline.`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://quickmeet.app',
        'X-Title': 'QuickMeet'
      },
      body: JSON.stringify({
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Try to parse JSON response
    try {
      return JSON.parse(content);
    } catch (parseError) {
      // If JSON parsing fails, create a structured response
      return {
        summary: content.substring(0, 500) + '...',
        action_items: ['Please review the meeting notes manually for action items']
      };
    }
  } catch (error) {
    console.error('OpenRouter API error:', error);
    throw new Error('Failed to process meeting with AI');
  }
}

// Summarize meeting
router.post('/summarize', authenticateToken, async (req, res) => {
  try {
    const { meetingText, title } = req.body;

    if (!meetingText || meetingText.trim().length === 0) {
      return res.status(400).json({ error: 'Meeting text is required' });
    }

    if (meetingText.length > 10000) {
      return res.status(400).json({ error: 'Meeting text too long (max 10,000 characters)' });
    }

    // Call OpenRouter API
    const aiResult = await callOpenRouter(meetingText);

    // Save to database
    const result = await pool.query(
      `INSERT INTO meetings (user_id, title, meeting_text, summary, action_items, created_at) 
       VALUES ($1, $2, $3, $4, $5, NOW()) 
       RETURNING id, title, summary, action_items, created_at`,
      [req.user.id, title || 'Untitled Meeting', meetingText, aiResult.summary, JSON.stringify(aiResult.action_items)]
    );

    const meeting = result.rows[0];

    res.json({
      id: meeting.id,
      title: meeting.title,
      summary: meeting.summary,
      action_items: JSON.parse(meeting.action_items),
      created_at: meeting.created_at
    });
  } catch (error) {
    console.error('Summarize error:', error);
    res.status(500).json({ error: error.message || 'Failed to summarize meeting' });
  }
});

// Get meeting history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, summary, action_items, created_at 
       FROM meetings 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [req.user.id]
    );

    const meetings = result.rows.map(meeting => ({
      ...meeting,
      action_items: JSON.parse(meeting.action_items)
    }));

    res.json(meetings);
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to fetch meeting history' });
  }
});

// Get single meeting
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, meeting_text, summary, action_items, created_at 
       FROM meetings 
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    const meeting = result.rows[0];
    meeting.action_items = JSON.parse(meeting.action_items);

    res.json(meeting);
  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({ error: 'Failed to fetch meeting' });
  }
});

module.exports = router;