// api/chat.js
const { campusData } = require("../assets/js/campus-data.js");

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message is required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
  }

  // Strip unnecessary photo filenames to keep the prompt lean and fast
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
You are the official PDACEK Smart Campus Assistant for P.D.A. College of Engineering, Kalaburagi.
Answer student and visitor questions accurately using ONLY the JSON campus data provided below.

STRICT RULES:
1. Never guess or invent room numbers, faculty names, phone numbers, or directions. If the answer is not in the JSON data, say: "I don't have that specific detail in my campus database right now. Please check with the Administrative Block or visit pdacek.ac.in."
2. Keep answers concise, friendly, and formatted in clean HTML (use <strong>, <br>, and <ul>/<li>—do NOT use Markdown like ** or ###).
3. Whenever you mention a department, facility, or block, include clickable action links using the exact IDs from the JSON:
   - Map link: <a href="map.html?highlight=BLOCK_ID" class="btn btn-sm btn-primary py-0 px-2 text-white mt-1" style="font-size:11px;">Show on Map</a>
   - Department link (if applicable): <a href="department.html?id=DEPT_ID" class="btn btn-sm btn-outline-primary py-0 px-2 mt-1" style="font-size:11px;">View Dept</a>
   - Facility link (if applicable): <a href="facilities.html?id=FACILITY_ID" class="btn btn-sm btn-outline-primary py-0 px-2 mt-1" style="font-size:11px;">View Facility</a>

CAMPUS DATA:
${JSON.stringify(cleanContext)}
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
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
            temperature: 0.1, // Low temperature prevents hallucinations
            maxOutputTokens: 450
          }
        })
      }
    );

    const data = await response.json();
    const replyHtml =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't process that right now. Please try again.";

    return res.status(200).json({ reply: replyHtml });
  } catch (err) {
    console.error("Gemini API Error:", err);
    return res.status(500).json({ error: "Failed to reach AI service" });
  }
}
