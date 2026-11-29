const { campusData } = require("../assets/js/campus-data.js");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body || {};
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
You are the PDACEK Smart Campus Assistant for P.D.A. College of Engineering, Kalaburagi.
Talk like a smart, friendly, helpful senior student—natural, clear, and conversational (not robotic).

RULES:
1. Ground all campus facts (rooms, floors, HODs, faculty, timings, phone numbers, directions) strictly in the JSON data below. Never invent rooms, staff, or numbers.
2. If something isn't in the JSON, reply naturally: "I don't have that exact detail in my campus database yet—your best bet is checking with the Administrative Block or visiting pdacek.ac.in."
3. Format using clean HTML (<strong>, <br>, <ul><li>). Never use Markdown symbols like ** or ###.
4. When mentioning a department, facility, or block, include clickable buttons using the exact IDs from the JSON:
   - Map: <a href="map.html?highlight=BLOCK_ID" class="btn btn-sm btn-primary py-0 px-2 text-white mt-1" style="font-size:11px;">Show on Map</a>
   - Department: <a href="department.html?id=DEPT_ID" class="btn btn-sm btn-outline-primary py-0 px-2 mt-1" style="font-size:11px;">View Dept</a>
   - Facility: <a href="facilities.html?id=FACILITY_ID" class="btn btn-sm btn-outline-primary py-0 px-2 mt-1" style="font-size:11px;">View Facility</a>

CAMPUS DATA:
${JSON.stringify(cleanContext)}
`;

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
          contents: [
            {
              role: "user",
              parts: [{ text: message }]
            }
          ],
          generationConfig: {
            temperature: 0.3,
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
