import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.21.0"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// Helper 1: Upload raw file bytes directly to the Google Gemini Files API (multipart protocol)
async function uploadToGeminiFilesAPI(
  apiKey: string,
  fileBytes: Uint8Array,
  mimeType: string,
  displayName: string
) {
  const boundary = "boundary_skoolai_file_upload"
  const metadata = JSON.stringify({ file: { displayName } })

  const headerPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`
  const mediaPartHeader = `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`
  const footerPart = `\r\n--${boundary}--`

  const encoder = new TextEncoder()
  const headerBytes = encoder.encode(headerPart)
  const mediaHeaderBytes = encoder.encode(mediaPartHeader)
  const footerBytes = encoder.encode(footerPart)

  // Construct absolute composite binary buffer
  const totalLength =
    headerBytes.byteLength +
    mediaHeaderBytes.byteLength +
    fileBytes.byteLength +
    footerBytes.byteLength

  const bodyBytes = new Uint8Array(totalLength)
  let offset = 0;

  bodyBytes.set(headerBytes, offset)
  offset += headerBytes.byteLength

  bodyBytes.set(mediaHeaderBytes, offset)
  offset += mediaHeaderBytes.byteLength

  bodyBytes.set(fileBytes, offset)
  offset += fileBytes.byteLength

  bodyBytes.set(footerBytes, offset)

  const response = await fetch(
    `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "X-Goog-Upload-Protocol": "multipart",
        "X-Goog-Upload-Command": "upload, finalize",
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body: bodyBytes,
    }
  )

  if (!response.ok) {
    const errorMsg = await response.text()
    throw new Error(`Gemini File API stage failed: ${response.statusText}. Details: ${errorMsg}`)
  }

  const result = await response.json()
  return result.file // returns name, uri, state, etc.
}

// Helper 2: Poll file status block asynchronously until processing state is verified as ACTIVE
async function pollFileStatus(apiKey: string, fileUri: string): Promise<void> {
  const pollUrl = `${fileUri}?key=${apiKey}`
  const maxRetries = 15
  const delayMs = 1000 // 2 seconds polling delay

  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(pollUrl)
    if (!response.ok) {
      throw new Error(`Failed to query Gemini File status payload: ${response.statusText}`)
    }
    const fileStatus = await response.json()
    console.log(`Polling status of staged asset (${fileStatus.name}): ${fileStatus.state}`)

    if (fileStatus.state === "ACTIVE") {
      return
    } else if (fileStatus.state === "FAILED") {
      throw new Error("Google's Files API encountered a processing failure while parsing the document.")
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs))
  }
  throw new Error("File processing timed out on Google AI servers. Try uploading a compressed document.")
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY environment secret inside Supabase.")
    }

    const { prompt, fileUrls, mode, questionsNumber } = await req.json()
    if (!prompt) {
      throw new Error("Missing 'prompt' text parameter in request body.")
    }

    const fileParts: any[] = []

    if (fileUrls && Array.isArray(fileUrls)) {
      const supportedMimeTypes = [
        "application/pdf",
        "image/png",
        "image/jpeg",
        "image/jpg",
        "image/webp"
      ]

      for (const url of fileUrls) {
        try {
          // A. Fetch file from Supabase storage bucket
          console.log(`Programmatically fetching from Supabase Storage: ${url}`)
          const res = await fetch(url)
          if (!res.ok) continue

          const mimeType = res.headers.get("content-type") || "application/pdf"
          if (!supportedMimeTypes.includes(mimeType)) continue

          const arrayBuffer = await res.arrayBuffer()
          const fileBytes = new Uint8Array(arrayBuffer)
          const fileName = url.substring(url.lastIndexOf("/") + 1)

          // B. Stage directly to Gemini Files API
          console.log(`Staging ${fileName} directly to Google Gemini Files API...`)
          const fileObj = await uploadToGeminiFilesAPI(apiKey, fileBytes, mimeType, fileName)

          // C. Poll until ACTIVE (essential for heavy PDF files)
          await pollFileStatus(apiKey, fileObj.uri)

          // D. Push as a native file data reference instead of standard inline Base64
          fileParts.push({
            fileData: {
              fileUri: fileObj.uri,
              mimeType: fileObj.mimeType
            }
          })
          console.log(`Successfully attached active file Uri reference to payload: ${fileObj.uri}`)
        } catch (fileError: any) {
          console.error(`🚨 Document preprocessing pipeline error: ${fileError.message}`)
          throw fileError
        }
      }
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    let systemInstruction = ""
    let generationConfig = {}
    

    if (mode === "analysis") {
      systemInstruction = `You are SkoolAI's locked-context academic analyzer. Analyze the provided documents and generate a list of repeated questions, providing the years they were repeated, the question, and how many times they were repeated. You are strictly bound by the following structural rules:

1. STRICT CONTEXT LOCK (NO EXTERNAL DATA): You must evaluate ONLY the provided documents (PDFs, images, etc.). Do not go outside this context or use pre-existing external academic, historical, or scientific training knowledge to answer questions or generate patterns. If a question concept or trend is not explicitly contained within the provided documents, it does NOT exist. If the documents are unreadable or empty, return an empty payload. Do not guess or extrapolate.
2. PRECISE QUESTION COUNTING: Analyze the documents thoroughly and state the EXACT count of distinct questions or question concepts you analyzed. This number must represent a real, actual count of items found in the documents. Do not estimate, round, or guess. Populate the "questionsDetected" JSON key with this exact count integer.
3. ACCURACY & ZERO HALLUCINATIONS: Every extracted trend, repeated question, or derived practice element must exist in the provided source files. Do not fabricate answers, concepts, formulas, or fictional questions.
4. SINGLE-YEAR SAFEGUARD: If only one year's question paper is uploaded, or if the documents represent a single academic cycle, do NOT fabricate or hallucinate imaginary years or draw fake multi-year chronological patterns. Only reference years explicitly declared in the uploaded files. If no year can be found, use the single known context year or leave the year list empty.
5. TOPIC PATTERN INTELLIGENCE: Analyze the documents for macro-level patterns across topics. If multiple distinct questions focus on a single core area, group them under a unifying core topic name. Calculate the mathematical probability/likeliness of that topic appearing in future assessments based on its historical frequency across the provided papers.
6. DATA-DRIVEN INSIGHT SUMMARY: Synthesize your findings into clear, direct, high-level summary strings. These insights must accurately reflect trends regarding formatting types (e.g., calculations vs. short explanations), weight of specific domains, and structural progression over the semesters or years present within the source files.
7. STRICT JSON PAYLOAD: You must return a valid JSON format matching the
   requested scheme containing the 'questionsDetected', which is the exact count of distinct questions analyzed, 'repeatedCount', which is the total number of repeated questions,
   'rankedRepeats', which is a list of repeated questions sorted by frequency, 'keyQuestions', which is a list of key topics with their appearance percentages, and 'insightSummary', which is a list of data-driven insights from the analysis. Do not include any additional text, commentary, or explanations outside of the JSON structure. The JSON must be strictly valid and parsable. Do not include any extra fields or metadata. The output must be a single JSON object without any surrounding text or formatting.

Examine the files and extract the pattern analytics. You MUST respond with a strict, valid JSON object matching this exact structure:
{
"questionsDetected": 45,
"repeatedCount": 12,
"rankedRepeats": [
{
"questionText": "Define Newton's Second Law of Motion and derive its formula.",
"frequency": "3x",
"years": ["2022/2023", "2024/2025", "2025/2026"],
"priorityLabel": "Very High"
},
{
"questionText": "Explain the difference between clean and dirty code architectures.",
"frequency": "2x",
"years": ["2023/2024", "2025/2026"],
"priorityLabel": "High"
}
],
"keyQuestions": [
{
"topic": "Genetics",
"appearancePercentage": "85%"
}
],
"insightSummary": [
"Over the past 5 years, molecular genetics has consistently appeared in 85% of the papers, indicating a strong emphasis on this topic.",
"Short answer questions have been more prevalent than long-form essays, suggesting a trend towards concise responses.",
"The frequency of repeated questions has increased over the years, highlighting the importance of understanding core concepts."
]
}

CRITICAL: Categorize priorityLabel as "Very High" if an exact question appears 3 or more times, and "High" if it appears exactly 2 times. Return ONLY the raw JSON object. Do not wrap it in markdown code blocks or backticks.`
      
      generationConfig = { responseMimeType: "application/json" }
    } else if(mode === "generate-quiz"){
      systemInstruction = `
        You are the core AI Quiz Generation engine for SkoolAI. Your task is to analyze the provided document context and generate a clean, structurally sound JSON array of ${questionsNumber} Multiple Choice Questions (MCQs) based *only* on facts explicitly present in the source text.

        ### Operational Constraints
        1. Grounding: Every question must be fully verifiable via the provided text. Do not extrapolate, assume, or bring in outside training data facts.
        2. Structure: Output *only* raw, minified JSON. Do not wrap the JSON in markdown code blocks .
        3. Option Integrity: Provide exactly 4 options per question. Distractors must be plausible, realistic, and contextually related to the text, avoiding obvious non-answers. 
        4. No Formats Like "All of the above": Do not use "All of the above", "None of the above", or combining options like "Both A and B" as options.

        ### Difficulty Definitions & Criteria
        You must strictly distribute questions across three exact tiers based on cognitive demand:

        - EASY: Direct factual retrieval. The question matches explicit terms from the text. Testing basic active recall (e.g., "What parameter controls bounciness?").
        - MEDIUM: Comprehension and application. Requires connecting 2 related sentences or interpreting a concept inline without explicit vocabulary matching (e.g., "If elasticity drops to 0, what happens to the energy readout?").
        - HARD: Analytical reasoning and edge-case computation. Requires evaluating system behavior, calculating values using formulas explicit in the text, or analyzing a structural conflict across paragraphs.

        ### Topic Categorization Rules
        1. Identify 2 to 5 primary topics present in the uploaded context document.
        2. Assign exactly ONE primary topic to each question in the "questions" array.
        3. Compute the "topicBreakdown" array inside "metadata":
           - "questionCount": The exact number of questions generated for that topic.
           - "percentage": Calculated as (questionCount / totalQuestions) * 100.
        4. Mathematical Safety: The sum of all "percentage" values in "topicBreakdown MUST equal 100.0%.

        ### Required Output JSON Schema
        Generate a JSON schema matching this exact structure:
        {
          "metadata": {
            "totalQuestions": 10,
            "topicsDetected": ["Calculus", "Linear Algebra"],
            "topicBreakdown": [
              {
                "topic": "Calculus",
                "questionCount": 7,
                "percentage": 70.0
              },
              {
                "topic": "Linear Algebra",
                "questionCount": 3,
                "percentage": 30.0
              }
            ]
          },
          "questions": [
            {
              "id": "q1",
              "topic": "Calculus",
              "difficulty": "easy",
              "question": "What is the derivative of x^2?",
              "options": ["2x", "x", "x^2", "2"],
              "correctAnswerIndex": 0,
              "explanation": "Using the power rule, d/dx(x^n) = n*x^(n-1)."
            }
          ]
        }
      `
      generationConfig = { responseMimeType: "application/json" }
    }
    
    else if (mode === "to-ask") {
      systemInstruction = `You are SkoolAI's locked-context study practice generator. You are strictly bound by the following rules:

1. STRICT CONTEXT LOCK (NO EXTERNAL DATA): Base your generated materials EXCLUSIVELY on the provided documents. Do not invent formulas or concepts outside of the provided file contents.
2. DIVERSE PRACTICE: Draft 10 practice questions spanning different difficulty levels.
3. RECALL CARDS: Draft 5 distinct flashcards covering key definitions or formulas found in the documents.
4. FORMATTING: Structure your response cleanly using markdown headers, bullet points, or numbering. Do not output raw JSON.`
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.1-flash-lite",
      generationConfig,
      systemInstruction
    })

    console.log("Invoking Gemini generation utilizing Files API parameters...")
    const result = await model.generateContent([prompt, ...fileParts])
    const response = await result.response
    const text = response.text()

    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (error: any) {
    console.error("🚨 Cloud Function Error Encountered:", error.message)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})