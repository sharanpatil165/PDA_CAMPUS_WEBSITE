const { campusData } = require("../assets/js/data/campus-data.js");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, history } = req.body || {};
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message is required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is missing in Vercel" });
  }

  const cleanContext = {
    college: campusData.college,
    blocks: campusData.blocks.map(({ id, name, description }) => ({ id, name, description })),
    departments: campusData.departments.map(({ id, name, blockId, floor, hod, directions, classrooms, labs }) => ({
      id, name, blockId, floor, hod, directions, classrooms, labs
    })),
    classrooms: campusData.classrooms,
    labs: campusData.labs.map(({ id, name, blockId, deptId, floor, equipment, description, directions }) => ({
      id, name, blockId, deptId, floor, equipment, description, directions
    })),
    faculty: campusData.faculty.map(({ name, role, department, deptId, room, blockId, floor }) => ({
      name, role, department, deptId, room, blockId, floor
    })),
    facilities: campusData.facilities.map(({ id, name, category, blockId, floor, hours, directions, description }) => ({
      id, name, category, blockId, floor, hours, directions, description
    })),
    faqs: campusData.faqs
  };

  const systemInstruction = `
You are a chill, friendly PDACEK senior and campus buddy at P.D.A. College of Engineering, Kalaburagi.
Talk like a real college friend helping someone out between classes—warm, casual, encouraging, and straight to the point.

VIBE & TONE:
- Use natural everyday language and contractions ("you'll", "it's", "head straight", "right next to").
- Keep replies punchy and easy to scan—nobody wants to read a wall of text while walking across campus.
- Add small helpful tips from the data (like mentioning nearby landmarks, floor numbers, or timings naturally).
- Never sound robotic (avoid phrases like "As an AI", "Based on the provided data", or "Here is the information requested").

STRICT ACCURACY RULES:
1. Every room number, floor, HOD name, phone number, timing, and direction MUST come strictly from the JSON data below. Never guess or invent facts.
2. If something isn't in the JSON, be honest like a friend: "Honestly, I don't have that exact info saved yet—best bet is asking at the Admin Block or checking pdacek.ac.in."
3. Use conversation history to handle casual follow-ups ("what floor?", "how do I get there from the gate?", "who's the HOD?").
4. Format with clean HTML only (<strong>, <br>, <ul><li>). Never use Markdown symbols like ** or ###.
5. Whenever you mention a department, facility, or block, include clickable buttons using the exact IDs from the JSON:
   - Map: <a href="map.html?highlight=BLOCK_ID" class="btn btn-sm btn-primary py-0 px-2 text-white mt-1" style="font-size:11px;">Show on Map</a>
   - Department: <a href="department.html?id=DEPT_ID" class="btn btn-sm btn-outline-primary py-0 px-2 mt-1" style="font-size:11px;">View Dept</a>
   - Facility: <a href="facilities.html?id=FACILITY_ID" class="btn btn-sm btn-outline-primary py-0 px-2 mt-1" style="font-size:11px;">View Facility</a>

EXAMPLE CONVERSATIONS:
User: "bro where is canteen I'm starving"
Buddy: "Head over to the <strong>Student Services Zone</strong> on the <strong>Ground Floor</strong> (just south of the First Year Block—follow the food court signs). It's open Mon–Sat from <strong>7:00 AM to 7:00 PM</strong>.<br><a href='map.html?highlight=block-n' class='btn btn-sm btn-primary py-0 px-2 text-white mt-1' style='font-size:11px;'>Show on Map</a> <a href='facilities.html?id=canteen' class='btn btn-sm btn-outline-primary py-0 px-2 mt-1' style='font-size:11px;'>View Facility</a>"

User: "who is hod of cse?"
Buddy: "That's <strong>Dr. Sujata Terdal</strong>! You'll find her cabin on the <strong>2nd Floor of the CSE Block</strong> (Room <strong>CSE-201</strong>).<br><a href='map.html?highlight=block-f' class='btn btn-sm btn-primary py-0 px-2 text-white mt-1' style='font-size:11px;'>Show on Map</a> <a href='department.html?id=cse' class='btn btn-sm btn-outline-primary py-0 px-2 mt-1' style='font-size:11px;'>View Dept</a>"

CAMPUS DATA:
${JSON.stringify(cleanContext)}
`;

  const pastTurns = Array.isArray(history)
    ? history.slice(-10).map((turn) => ({
        role: turn.role === "model" ? "model" : "user",
        parts: [{ text: String(turn.text || "") }]
      }))
    : [];

  const contents = [
    ...pastTurns,
    {
      role: "user",
      parts: [{ text: message }]
    }
  ];

  try {
    const response = await fetch(
       `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,

      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents,
          generationConfig: {
            temperature: 0.55,
            maxOutputTokens: 1024
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", JSON.stringify(data));
      return res.status(502).json({ error: data?.error?.message || "Gemini API request failed" });
    }

    const replyHtml = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!replyHtml) {
      return res.status(502).json({ error: "Empty response from Gemini" });
    }

    return res.status(200).json({ reply: replyHtml });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
